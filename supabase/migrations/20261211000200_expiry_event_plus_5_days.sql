-- Vigencia automática de la invitación: fecha del evento + 5 días (mínimo 7 días desde el pago).
-- Si el administrador escribe días a mano, se respeta ese valor. Sin fecha válida se usa el plazo del paquete.

CREATE OR REPLACE FUNCTION public.compute_invitation_expiry(
  p_invitation_id uuid,
  p_days integer,
  p_explicit boolean
)
RETURNS timestamptz
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_event timestamptz;
  v_fallback timestamptz := now() + make_interval(days => p_days);
BEGIN
  IF p_explicit OR p_invitation_id IS NULL THEN
    RETURN v_fallback;
  END IF;
  BEGIN
    SELECT (content ->> 'date')::timestamptz INTO v_event
    FROM public.invitations WHERE id = p_invitation_id;
  EXCEPTION WHEN others THEN
    v_event := NULL;
  END;
  IF v_event IS NULL THEN
    RETURN v_fallback;
  END IF;
  RETURN least(greatest(v_event + interval '5 days', now() + interval '7 days'), now() + interval '730 days');
END;
$$;

REVOKE ALL ON FUNCTION public.compute_invitation_expiry(uuid, integer, boolean) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.approve_order(
  p_order_id uuid,
  p_expires_days integer DEFAULT NULL,
  p_max_guests integer DEFAULT NULL,
  p_review_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_order public.orders%ROWTYPE;
  v_days integer;
  v_max_guests integer;
  v_expires_at timestamptz;
BEGIN
  IF NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'admin_only' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found' USING ERRCODE = 'P0001';
  END IF;

  IF v_order.status NOT IN ('review', 'pending') THEN
    RAISE EXCEPTION 'invalid_status_transition' USING ERRCODE = 'P0001';
  END IF;

  v_days := coalesce(p_expires_days, v_order.granted_days, 90);
  v_max_guests := coalesce(p_max_guests, v_order.granted_max_guests, 150);

  IF v_days < 1 OR v_days > 730 THEN
    RAISE EXCEPTION 'invalid_expires_days' USING ERRCODE = 'P0001';
  END IF;
  IF v_max_guests < 1 OR v_max_guests > 2000 THEN
    RAISE EXCEPTION 'invalid_max_guests' USING ERRCODE = 'P0001';
  END IF;

  -- Sin días explícitos: vigencia automática = fecha del evento + 5 días
  v_expires_at := public.compute_invitation_expiry(v_order.invitation_id, v_days, p_expires_days IS NOT NULL);
  v_days := greatest(1, least(730, ceil(extract(epoch FROM (v_expires_at - now())) / 86400)::integer));

  UPDATE public.orders
  SET
    status = 'paid',
    paid_at = now(),
    reviewed_by = v_uid,
    reviewed_at = now(),
    review_notes = nullif(trim(coalesce(p_review_notes, '')), ''),
    granted_days = v_days,
    granted_max_guests = v_max_guests
  WHERE id = v_order.id
  RETURNING * INTO v_order;

  IF v_order.invitation_id IS NOT NULL THEN
    UPDATE public.invitations
    SET
      is_paid = true,
      status = 'published',
      expires_at = v_expires_at,
      max_guests = v_max_guests
    WHERE id = v_order.invitation_id;
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'status', v_order.status,
    'invitation_id', v_order.invitation_id,
    'expires_at', v_expires_at,
    'max_guests', v_max_guests
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_mark_order_paid(
  p_order_id uuid,
  p_payment_method text DEFAULT 'qr',
  p_review_notes text DEFAULT NULL,
  p_expires_days integer DEFAULT NULL,
  p_max_guests integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_order public.orders%ROWTYPE;
  v_method text := lower(trim(coalesce(p_payment_method, 'qr')));
  v_notes text := nullif(trim(coalesce(p_review_notes, '')), '');
  v_pkg_days integer;
  v_pkg_guests integer;
  v_days integer;
  v_max_guests integer;
  v_now timestamptz := now();
  v_expires_at timestamptz;
BEGIN
  IF v_uid IS NULL OR NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'admin_only' USING ERRCODE = '42501';
  END IF;

  IF v_method NOT IN ('qr', 'whatsapp', 'efectivo', 'transferencia') THEN
    RAISE EXCEPTION 'invalid_payment_method' USING ERRCODE = 'P0001';
  END IF;

  IF v_notes IS NOT NULL AND char_length(v_notes) > 500 THEN
    RAISE EXCEPTION 'review_notes_too_long' USING ERRCODE = 'P0001';
  END IF;

  SELECT *
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found' USING ERRCODE = 'P0001';
  END IF;

  IF v_order.status NOT IN ('pending', 'review') THEN
    RAISE EXCEPTION 'invalid_status_transition' USING ERRCODE = 'P0001';
  END IF;

  -- Vigencia y cupo por defecto según el paquete del pedido
  CASE v_order.package_id
    WHEN 'basica', 'esencial' THEN
      v_pkg_days := 60;
      v_pkg_guests := 50;
    WHEN 'interactiva', 'completo' THEN
      v_pkg_days := 120;
      v_pkg_guests := 100;
    WHEN 'premium' THEN
      v_pkg_days := 180;
      v_pkg_guests := 250;
    WHEN 'a-medida', 'personalizado' THEN
      v_pkg_days := 180;
      v_pkg_guests := 500;
    ELSE
      v_pkg_days := 90;
      v_pkg_guests := 100;
  END CASE;

  v_days := coalesce(p_expires_days, v_order.granted_days, v_pkg_days);
  v_max_guests := coalesce(p_max_guests, v_order.granted_max_guests, v_pkg_guests);

  IF v_days < 1 OR v_days > 730 THEN
    RAISE EXCEPTION 'invalid_expires_days' USING ERRCODE = 'P0001';
  END IF;
  IF v_max_guests < 1 OR v_max_guests > 2000 THEN
    RAISE EXCEPTION 'invalid_max_guests' USING ERRCODE = 'P0001';
  END IF;

  -- Sin días explícitos: vigencia automática = fecha del evento + 5 días
  v_expires_at := public.compute_invitation_expiry(v_order.invitation_id, v_days, p_expires_days IS NOT NULL);
  v_days := greatest(1, least(730, ceil(extract(epoch FROM (v_expires_at - v_now)) / 86400)::integer));

  UPDATE public.orders
  SET
    status = 'paid',
    payment_method = v_method,
    paid_at = v_now,
    reviewed_by = v_uid,
    reviewed_at = v_now,
    marked_paid_by = v_uid,
    marked_paid_at = v_now,
    review_notes = coalesce(v_notes, review_notes),
    granted_days = v_days,
    granted_max_guests = v_max_guests
  WHERE id = v_order.id
  RETURNING * INTO v_order;

  IF v_order.invitation_id IS NOT NULL THEN
    UPDATE public.invitations
    SET
      is_paid = true,
      status = 'published',
      expires_at = v_expires_at,
      max_guests = v_max_guests
    WHERE id = v_order.invitation_id;
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'status', v_order.status,
    'payment_method', v_order.payment_method,
    'marked_paid_by', v_order.marked_paid_by,
    'marked_paid_at', v_order.marked_paid_at,
    'paid_at', v_order.paid_at,
    'review_notes', v_order.review_notes,
    'invitation_id', v_order.invitation_id,
    'expires_at', v_expires_at,
    'max_guests', v_max_guests
  );
END;
$$;

-- Corrige invitaciones ya pagadas cuya vigencia vencía antes del evento (solo extiende, nunca acorta)
UPDATE public.invitations i
SET expires_at = least(
  (i.content ->> 'date')::timestamptz + interval '5 days',
  now() + interval '730 days'
)
WHERE i.is_paid = true
  AND i.content ? 'date'
  AND i.content ->> 'date' ~ '^\d{4}-\d{2}-\d{2}'
  AND i.expires_at IS NOT NULL
  AND i.expires_at < (i.content ->> 'date')::timestamptz + interval '5 days';

NOTIFY pgrst, 'reload schema';
