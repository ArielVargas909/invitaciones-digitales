-- ============================================================================
-- Permiso "Permitir que el cliente personalice" por invitación
-- ----------------------------------------------------------------------------
-- 1) Columna invitations.client_can_customize (apagada por defecto).
-- 2) Solo el administrador puede cambiarla.
-- 3) Un cliente solo puede cambiar el contenido (content) de su invitación
--    si el administrador le activó ese permiso.
-- Reemplaza la función de protección existente agregando estas reglas; las
-- reglas de pago (is_paid, max_guests, expires_at, publicar sin pago) quedan iguales.
-- No borra datos. Se puede ejecutar más de una vez.
-- ============================================================================

ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS client_can_customize boolean NOT NULL DEFAULT false;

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
      IF NEW.client_can_customize = true THEN
        RAISE EXCEPTION 'customize_permission_restricted' USING ERRCODE = '42501';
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
      IF NEW.client_can_customize IS DISTINCT FROM OLD.client_can_customize THEN
        RAISE EXCEPTION 'customize_permission_restricted' USING ERRCODE = '42501';
      END IF;
      IF NEW.content IS DISTINCT FROM OLD.content AND NOT OLD.client_can_customize THEN
        RAISE EXCEPTION 'customize_not_allowed' USING ERRCODE = '42501';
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
