-- ============================================================================
-- Migración 0006: Cobro por QR bancario (Bolivia), estados de pedido,
-- comprobantes privados en Storage, aprobación de administrador y guarda de pago.
--
-- Flujo de estados en public.orders:
--   pending  (pedido creado por el organizador)
--     -> review  (organizador sube comprobante vía submit_order_receipt)
--       -> paid      (administrador aprueba vía approve_order -> activa invitación,
--                     fija expires_at y max_guests)
--       -> rejected  (administrador rechaza con motivo; el cliente puede reenviar)
--
-- Regla de negocio en BD:
--   * Sin pago (is_paid = false), la invitación permanece en 'draft' y no puede
--     publicarse directamente desde el cliente.
--   * Cero almacenamiento de datos de tarjetas.
-- ============================================================================

-- 1) Rol de administrador en organizers (bloqueado contra auto-escalación)
ALTER TABLE public.organizers
  ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organizers
    WHERE id = auth.uid()
      AND is_admin = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_current_user_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_current_user_admin() TO authenticated;

-- Evitar que un usuario autenticado se asigne is_admin = true
CREATE OR REPLACE FUNCTION public.prevent_organizer_admin_escalation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' AND NEW.is_admin = true THEN
      RAISE EXCEPTION 'admin_escalation_forbidden' USING ERRCODE = '42501';
    END IF;
    IF TG_OP = 'UPDATE' AND NEW.is_admin IS DISTINCT FROM OLD.is_admin THEN
      RAISE EXCEPTION 'admin_escalation_forbidden' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_organizers_no_escalation ON public.organizers;
CREATE TRIGGER trg_organizers_no_escalation
  BEFORE INSERT OR UPDATE ON public.organizers
  FOR EACH ROW EXECUTE FUNCTION public.prevent_organizer_admin_escalation();

-- 2) Estado de pago y límite de invitados en invitations
ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS is_paid boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS max_guests integer NOT NULL DEFAULT 25
    CHECK (max_guests BETWEEN 1 AND 2000);

-- Guarda de negocio en BD: sin pago la invitación queda en borrador (draft)
-- y un organizador no puede falsificar is_paid, max_guests ni expires_at
CREATE OR REPLACE FUNCTION public.enforce_invitation_payment_guard()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- Las funciones SECURITY DEFINER (approve_order) y superusuarios pueden actualizar sin esta restricción
  IF current_user IN ('authenticated', 'anon') AND NOT public.is_current_user_admin() THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.is_paid = true THEN
        RAISE EXCEPTION 'payment_fields_restricted' USING ERRCODE = '42501';
      END IF;
      IF NEW.status = 'published' THEN
        RAISE EXCEPTION 'payment_required_to_publish' USING ERRCODE = 'P0001';
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.is_paid IS DISTINCT FROM OLD.is_paid
         OR NEW.max_guests IS DISTINCT FROM OLD.max_guests
         OR NEW.expires_at IS DISTINCT FROM OLD.expires_at THEN
        RAISE EXCEPTION 'payment_fields_restricted' USING ERRCODE = '42501';
      END IF;
      IF NEW.status = 'published' AND OLD.is_paid = false THEN
        RAISE EXCEPTION 'payment_required_to_publish' USING ERRCODE = 'P0001';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_invitations_payment_guard ON public.invitations;
CREATE TRIGGER trg_invitations_payment_guard
  BEFORE INSERT OR UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.enforce_invitation_payment_guard();

-- Guarda de límite máximo de invitados según max_guests de la invitación
CREATE OR REPLACE FUNCTION public.enforce_guest_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_max integer;
  v_current integer;
BEGIN
  SELECT max_guests INTO v_max FROM public.invitations WHERE id = NEW.invitation_id;
  SELECT count(*) INTO v_current FROM public.guests WHERE invitation_id = NEW.invitation_id;
  IF v_max IS NOT NULL AND v_current >= v_max THEN
    RAISE EXCEPTION 'guest_limit_exceeded' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guests_enforce_limit ON public.guests;
CREATE TRIGGER trg_guests_enforce_limit
  BEFORE INSERT ON public.guests
  FOR EACH ROW EXECUTE FUNCTION public.enforce_guest_limit();

-- 3) Ampliar tabla public.orders para flujo QR manual: pending -> review -> paid / rejected
ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
    CHECK (status IN ('pending', 'review', 'paid', 'rejected', 'cancelled', 'refunded'));

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS receipt_path text,
  ADD COLUMN IF NOT EXISTS receipt_uploaded_at timestamptz,
  ADD COLUMN IF NOT EXISTS review_notes text
    CHECK (review_notes IS NULL OR char_length(review_notes) <= 500),
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES public.organizers(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS granted_days integer NOT NULL DEFAULT 90
    CHECK (granted_days BETWEEN 1 AND 730),
  ADD COLUMN IF NOT EXISTS granted_max_guests integer NOT NULL DEFAULT 150
    CHECK (granted_max_guests BETWEEN 1 AND 2000);

CREATE INDEX IF NOT EXISTS orders_status_created_idx
  ON public.orders (status, created_at DESC);

-- Permitir que el administrador también pueda leer todas las órdenes vía RLS
DROP POLICY IF EXISTS "orders_select_admin" ON public.orders;
CREATE POLICY "orders_select_admin"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (public.is_current_user_admin());

-- 4) Bucket privado en Storage para comprobantes de pago QR
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'payment-receipts',
  'payment-receipts',
  false, -- PRIVADO: solo dueño y administrador con URL firmada
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "payment_receipts_owner_or_admin_read" ON storage.objects;
CREATE POLICY "payment_receipts_owner_or_admin_read"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'payment-receipts'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_current_user_admin()
    )
  );

DROP POLICY IF EXISTS "payment_receipts_owner_insert" ON storage.objects;
CREATE POLICY "payment_receipts_owner_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'payment-receipts'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 5) RPC: Organizador sube comprobante (transición pending/rejected -> review)
CREATE OR REPLACE FUNCTION public.submit_order_receipt(
  p_order_id uuid,
  p_receipt_path text,
  p_payment_reference text DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_uid uuid := auth.uid();
  v_clean_path text := trim(coalesce(p_receipt_path, ''));
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;

  IF v_clean_path = '' OR left(v_clean_path, char_length(v_uid::text) + 1) <> (v_uid::text || '/') THEN
    RAISE EXCEPTION 'invalid_receipt_path' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id AND organizer_id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found' USING ERRCODE = 'P0001';
  END IF;

  IF v_order.status NOT IN ('pending', 'rejected') THEN
    RAISE EXCEPTION 'invalid_status_transition' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.orders
  SET
    status = 'review',
    receipt_path = v_clean_path,
    receipt_uploaded_at = now(),
    payment_reference = nullif(trim(coalesce(p_payment_reference, '')), ''),
    review_notes = NULL
  WHERE id = v_order.id
  RETURNING * INTO v_order;

  RETURN v_order;
END;
$$;

-- 6) RPC: Administrador aprueba pedido (review/pending -> paid) y activa la invitación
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

  v_expires_at := now() + make_interval(days => v_days);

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

-- 7) RPC: Administrador rechaza comprobante (review -> rejected) con motivo
CREATE OR REPLACE FUNCTION public.reject_order(
  p_order_id uuid,
  p_review_notes text
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_order public.orders%ROWTYPE;
  v_notes text := trim(coalesce(p_review_notes, ''));
BEGIN
  IF NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'admin_only' USING ERRCODE = '42501';
  END IF;

  IF char_length(v_notes) < 3 OR char_length(v_notes) > 500 THEN
    RAISE EXCEPTION 'review_notes_required' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found' USING ERRCODE = 'P0001';
  END IF;

  IF v_order.status <> 'review' THEN
    RAISE EXCEPTION 'invalid_status_transition' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.orders
  SET
    status = 'rejected',
    review_notes = v_notes,
    reviewed_by = v_uid,
    reviewed_at = now()
  WHERE id = v_order.id
  RETURNING * INTO v_order;

  RETURN v_order;
END;
$$;

-- 8) RPC: Listado de pedidos para la vista de administración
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
  amount_bs numeric,
  currency text,
  payment_method text,
  status text,
  payment_reference text,
  receipt_path text,
  receipt_uploaded_at timestamptz,
  review_notes text,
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
    o.amount_bs,
    o.currency,
    o.payment_method,
    o.status,
    o.payment_reference,
    o.receipt_path,
    o.receipt_uploaded_at,
    o.review_notes,
    o.granted_days,
    o.granted_max_guests,
    o.paid_at,
    o.created_at
  FROM public.orders o
  JOIN public.organizers org ON org.id = o.organizer_id
  LEFT JOIN public.invitations i ON i.id = o.invitation_id
  WHERE p_status IS NULL OR o.status = p_status
  ORDER BY
    CASE o.status WHEN 'review' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END,
    o.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_order_receipt(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.approve_order(uuid, integer, integer, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reject_order(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_orders(text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.submit_order_receipt(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.approve_order(uuid, integer, integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_order(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_orders(text) TO authenticated;
