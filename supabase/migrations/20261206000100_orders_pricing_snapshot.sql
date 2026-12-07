-- ============================================================================
-- Migración 0008: Nuevos paquetes comerciales y snapshot de precio (`price_bs`)
-- en public.orders.
-- ============================================================================

-- 1) Ampliar package_id para soportar los 4 paquetes públicos manteniendo compatibilidad
ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_package_id_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_package_id_check
    CHECK (package_id IN (
      'basica',
      'interactiva',
      'premium',
      'a-medida',
      'esencial',
      'completo',
      'personalizado'
    ));

-- 2) Guardar snapshot explícito del precio vigente (`price_bs`) al momento del pedido
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS price_bs numeric(10, 2)
    CHECK (price_bs IS NULL OR price_bs >= 0);

UPDATE public.orders
SET price_bs = amount_bs
WHERE price_bs IS NULL
  AND amount_bs IS NOT NULL;

-- Mantener sincronizados price_bs y amount_bs cuando solo se envíe uno de los dos
CREATE OR REPLACE FUNCTION public.sync_order_price_snapshot()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.price_bs IS NULL AND NEW.amount_bs IS NOT NULL THEN
    NEW.price_bs := NEW.amount_bs;
  ELSIF NEW.amount_bs IS NULL AND NEW.price_bs IS NOT NULL THEN
    NEW.amount_bs := NEW.price_bs;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_sync_price_snapshot ON public.orders;
CREATE TRIGGER trg_orders_sync_price_snapshot
  BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.sync_order_price_snapshot();

-- 3) Actualizar admin_list_orders para exponer también price_bs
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

REVOKE ALL ON FUNCTION public.admin_list_orders(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_list_orders(text) TO authenticated;
