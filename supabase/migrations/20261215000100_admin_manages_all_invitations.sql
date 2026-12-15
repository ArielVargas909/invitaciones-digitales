-- ============================================================================
-- El administrador gestiona las invitaciones de todos sus clientes
-- ----------------------------------------------------------------------------
-- Antes: cada cuenta (también la del administrador) solo veía SUS invitaciones,
-- y los clientes creaban la suya con el asistente.
-- Ahora:
--   1) El administrador (organizers.is_admin) puede ver, crear, editar y borrar
--      cualquier invitación, con sus invitados y confirmaciones. Al crearla elige
--      el cliente: la invitación queda en la cuenta del cliente (organizer_id).
--   2) Los clientes ya NO pueden crear invitaciones. Siguen viendo, editando
--      (personalización que el admin habilite), compartiendo y pagando las suyas,
--      y gestionando sus invitados.
-- No borra datos ni columnas. Se puede ejecutar más de una vez.
-- ============================================================================

-- 1) Invitaciones: permisos de administrador -------------------------------
DROP POLICY IF EXISTS "invitations_select_admin" ON public.invitations;
CREATE POLICY "invitations_select_admin"
  ON public.invitations FOR SELECT TO authenticated
  USING (public.is_current_user_admin());

DROP POLICY IF EXISTS "invitations_update_admin" ON public.invitations;
CREATE POLICY "invitations_update_admin"
  ON public.invitations FOR UPDATE TO authenticated
  USING (public.is_current_user_admin())
  WITH CHECK (public.is_current_user_admin());

DROP POLICY IF EXISTS "invitations_delete_admin" ON public.invitations;
CREATE POLICY "invitations_delete_admin"
  ON public.invitations FOR DELETE TO authenticated
  USING (public.is_current_user_admin());

-- Crear invitaciones: solo el administrador (para cualquier cliente existente)
DROP POLICY IF EXISTS "invitations_insert_own" ON public.invitations;
DROP POLICY IF EXISTS "invitations_insert_admin" ON public.invitations;
CREATE POLICY "invitations_insert_admin"
  ON public.invitations FOR INSERT TO authenticated
  WITH CHECK (public.is_current_user_admin());

-- 2) Invitados: permisos de administrador ----------------------------------
DROP POLICY IF EXISTS "guests_all_admin" ON public.guests;
CREATE POLICY "guests_all_admin"
  ON public.guests FOR ALL TO authenticated
  USING (public.is_current_user_admin())
  WITH CHECK (public.is_current_user_admin());

-- 3) Confirmaciones de asistencia: lectura y gestión del administrador ------
DROP POLICY IF EXISTS "rsvps_select_admin" ON public.rsvps;
CREATE POLICY "rsvps_select_admin"
  ON public.rsvps FOR SELECT TO authenticated
  USING (public.is_current_user_admin());

DROP POLICY IF EXISTS "rsvps_update_admin" ON public.rsvps;
CREATE POLICY "rsvps_update_admin"
  ON public.rsvps FOR UPDATE TO authenticated
  USING (public.is_current_user_admin())
  WITH CHECK (public.is_current_user_admin());

DROP POLICY IF EXISTS "rsvps_delete_admin" ON public.rsvps;
CREATE POLICY "rsvps_delete_admin"
  ON public.rsvps FOR DELETE TO authenticated
  USING (public.is_current_user_admin());

-- 4) Clientes: el administrador puede leer la lista (para elegir el cliente) --
DROP POLICY IF EXISTS "organizers_select_admin" ON public.organizers;
CREATE POLICY "organizers_select_admin"
  ON public.organizers FOR SELECT TO authenticated
  USING (public.is_current_user_admin());
