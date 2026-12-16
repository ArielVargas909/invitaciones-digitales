-- ============================================================================
-- El cliente arma su propia invitación (flujo del diagrama de actividades)
-- ----------------------------------------------------------------------------
-- 1) organizers.plan_id: plan que el cliente eligió al pedir (basica | interactiva | premium).
--    Lo fija el administrador al crear el acceso. El cliente NO lo puede cambiar.
-- 2) organizers.access_code: código del enlace personal REUTILIZABLE (/panel?codigo=...).
--    Lo genera el servidor (función /api/client-access) y el cliente NO lo puede cambiar.
-- 3) El cliente puede crear su invitación (solo como borrador y sin pagar) y editarla.
-- 4) Ediciones después de publicar: invitations.edits_used / invitations.free_edits (4 gratis).
--    Cada vez que el cliente guarda cambios en una invitación ya publicada se usa 1 edición.
--    Al llegar al límite, el servidor rechaza el cambio ('edit_limit_reached'); el administrador
--    habilita más ediciones (subiendo free_edits) cuando el cliente paga la edición extra.
--    El cliente tampoco puede cambiar el enlace (slug) de una invitación ya publicada.
-- Reemplaza la función de protección de invitaciones manteniendo todas las reglas de pago
-- (is_paid, max_guests, expires_at, publicar sin pago) y el permiso del administrador.
-- No borra datos. Se puede ejecutar más de una vez.
-- ============================================================================

-- 1) y 2) Columnas nuevas en organizers ----------------------------------------
ALTER TABLE public.organizers
  ADD COLUMN IF NOT EXISTS plan_id text NOT NULL DEFAULT 'basica';

ALTER TABLE public.organizers
  DROP CONSTRAINT IF EXISTS organizers_plan_id_check;
ALTER TABLE public.organizers
  ADD CONSTRAINT organizers_plan_id_check CHECK (plan_id IN ('basica', 'interactiva', 'premium'));

ALTER TABLE public.organizers
  ADD COLUMN IF NOT EXISTS access_code text;

CREATE UNIQUE INDEX IF NOT EXISTS organizers_access_code_key
  ON public.organizers (access_code)
  WHERE access_code IS NOT NULL;

-- El cliente no puede cambiarse el plan ni el código de acceso (ni hacerse administrador)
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
    IF NOT public.is_current_user_admin() THEN
      IF TG_OP = 'INSERT' THEN
        NEW.plan_id := 'basica';
        NEW.access_code := NULL;
      ELSIF NEW.plan_id IS DISTINCT FROM OLD.plan_id OR NEW.access_code IS DISTINCT FROM OLD.access_code THEN
        RAISE EXCEPTION 'plan_fields_restricted' USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- 4) Columnas de ediciones en invitations --------------------------------------
-- (client_can_customize viene de 20261216000100; se asegura aquí por si ese archivo no se ejecutó)
ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS client_can_customize boolean NOT NULL DEFAULT false;
ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS edits_used integer NOT NULL DEFAULT 0;
ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS free_edits integer NOT NULL DEFAULT 4;

ALTER TABLE public.invitations
  DROP CONSTRAINT IF EXISTS invitations_edits_check;
ALTER TABLE public.invitations
  ADD CONSTRAINT invitations_edits_check CHECK (edits_used >= 0 AND free_edits BETWEEN 0 AND 100);

-- 3) El cliente crea su invitación: solo para sí mismo, en borrador y sin pagar --
DROP POLICY IF EXISTS "invitations_insert_own" ON public.invitations;
DROP POLICY IF EXISTS "invitations_insert_own_draft" ON public.invitations;
CREATE POLICY "invitations_insert_own_draft"
  ON public.invitations FOR INSERT TO authenticated
  WITH CHECK (
    organizer_id = auth.uid()
    AND status = 'draft'
    AND is_paid = false
  );

-- Protección de invitaciones (pago + ediciones) --------------------------------
CREATE OR REPLACE FUNCTION public.enforce_invitation_payment_guard()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- Las funciones SECURITY DEFINER (aprobar pago) y el administrador no tienen esta restricción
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
      NEW.edits_used := 0;
      NEW.free_edits := 4;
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
      IF NEW.free_edits IS DISTINCT FROM OLD.free_edits THEN
        RAISE EXCEPTION 'edit_fields_restricted' USING ERRCODE = '42501';
      END IF;
      -- El contador lo maneja solo el servidor
      NEW.edits_used := OLD.edits_used;

      -- Invitación ya publicada: el enlace no cambia y cada guardado con cambios usa 1 edición
      IF OLD.status = 'published' THEN
        IF NEW.slug IS DISTINCT FROM OLD.slug THEN
          RAISE EXCEPTION 'slug_locked_after_publish' USING ERRCODE = '42501';
        END IF;
        IF NEW.content IS DISTINCT FROM OLD.content OR NEW.theme_slug IS DISTINCT FROM OLD.theme_slug THEN
          IF OLD.edits_used >= OLD.free_edits THEN
            RAISE EXCEPTION 'edit_limit_reached' USING ERRCODE = 'P0001';
          END IF;
          NEW.edits_used := OLD.edits_used + 1;
        END IF;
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

-- Al publicarse por primera vez (pago aprobado) el contador de ediciones empieza en 0
CREATE OR REPLACE FUNCTION public.reset_edits_on_first_publish()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.status = 'published' AND OLD.status <> 'published' AND OLD.is_paid = false THEN
    NEW.edits_used := 0;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_invitations_reset_edits ON public.invitations;
CREATE TRIGGER trg_invitations_reset_edits
  BEFORE UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.reset_edits_on_first_publish();

-- 5) El servidor (/api/client-access, /api/client-login, /api/admin-clients) guarda el plan y el
--    código de acceso del cliente con la clave de servicio: necesita poder actualizar organizers.
GRANT SELECT, UPDATE ON public.organizers TO service_role;

NOTIFY pgrst, 'reload schema';
