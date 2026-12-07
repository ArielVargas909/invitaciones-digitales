-- ============================================================================
-- Migración 0010: Pago manual por administrador (QR / WhatsApp / efectivo)
-- con auditoría de quién y cuándo aprobó y activación automática de la invitación.
-- ============================================================================

-- 1) Ampliar métodos de pago permitidos en public.orders (incluye 'whatsapp')
ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_payment_method_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_payment_method_check
    CHECK (payment_method IN ('qr', 'whatsapp', 'efectivo', 'transferencia'));

-- 2) Columnas explícitas de auditoría de pago manual
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS marked_paid_by uuid REFERENCES public.organizers(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS marked_paid_at timestamptz;

-- 3) RPC exclusiva de administradores: marcar pedido pending/review como pagado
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

  v_expires_at := v_now + make_interval(days => v_days);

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

REVOKE ALL ON FUNCTION public.admin_mark_order_paid(uuid, text, text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_mark_order_paid(uuid, text, text, integer, integer) TO authenticated;

-- 4) Actualizar admin_list_orders para incluir auditoría de pago manual
DROP FUNCTION IF EXISTS public.admin_list_orders(text);

CREATE OR REPLACE FUNCTION public.admin_list_orders(p_status text DEFAULT NULL)
RETURNS TABLE (
  id uuid,
  organizer_id uuid,
  organizer_email text,
  organizer_name text,
  invitation_id uuid,
  invitation_slug text,
  invitation_title text,
  package_id text,
  price_bs numeric,
  amount_bs numeric,
  currency text,
  payment_method text,
  status text,
  payment_reference text,
  receipt_path text,
  receipt_uploaded_at timestamptz,
  review_notes text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  marked_paid_by uuid,
  marked_paid_at timestamptz,
  marked_paid_by_email text,
  granted_days integer,
  granted_max_guests integer,
  paid_at timestamptz,
  created_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'admin_only' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    o.id,
    o.organizer_id,
    org.email,
    org.full_name,
    o.invitation_id,
    i.slug,
    coalesce(i.content ->> 'name', i.slug),
    o.package_id,
    coalesce(o.price_bs, o.amount_bs) AS price_bs,
    o.amount_bs,
    o.currency,
    o.payment_method,
    o.status,
    o.payment_reference,
    o.receipt_path,
    o.receipt_uploaded_at,
    o.review_notes,
    o.reviewed_by,
    o.reviewed_at,
    o.marked_paid_by,
    o.marked_paid_at,
    adm.email AS marked_paid_by_email,
    o.granted_days,
    o.granted_max_guests,
    o.paid_at,
    o.created_at
  FROM public.orders o
  JOIN public.organizers org ON org.id = o.organizer_id
  LEFT JOIN public.invitations i ON i.id = o.invitation_id
  LEFT JOIN public.organizers adm ON adm.id = coalesce(o.marked_paid_by, o.reviewed_by)
  WHERE p_status IS NULL OR o.status = p_status
  ORDER BY
    CASE o.status WHEN 'review' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END,
    o.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_list_orders(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_list_orders(text) TO authenticated;
