-- ============================================================================
-- Migración 0002: Políticas RLS y funciones RPC públicas con validación y rate limit
--
-- Modelo de seguridad:
--  * Organizador (authenticated): solo lee y edita registros propios.
--  * Público (anon): NO puede listar tablas ni leer invitados/RSVPs directamente.
--    - Lee invitaciones publicadas únicamente por slug exacto vía get_published_invitation(p_slug).
--    - Consulta su pase personal únicamente por (slug, token) vía get_guest_pass(p_slug, p_token).
--    - Inserta confirmaciones únicamente vía submit_rsvp(...) con validación y límite de frecuencia.
-- ============================================================================

-- Activar RLS en todas las tablas (sin excepciones)
ALTER TABLE public.organizers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvp_rate_limits ENABLE ROW LEVEL SECURITY;

-- Principio de mínimo privilegio: revocar acceso directo de anon/PUBLIC a las tablas
REVOKE ALL ON public.organizers FROM PUBLIC, anon;
REVOKE ALL ON public.invitations FROM PUBLIC, anon;
REVOKE ALL ON public.guests FROM PUBLIC, anon;
REVOKE ALL ON public.rsvps FROM PUBLIC, anon;
REVOKE ALL ON public.orders FROM PUBLIC, anon;
REVOKE ALL ON public.rsvp_rate_limits FROM PUBLIC, anon, authenticated;

-- Permisos controlados para usuarios autenticados (siempre filtrados por RLS)
GRANT SELECT, INSERT, UPDATE ON public.organizers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.invitations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guests TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.rsvps TO authenticated;
GRANT SELECT, INSERT ON public.orders TO authenticated;

-- ----------------------------------------------------------------------------
-- Políticas RLS: organizers
-- ----------------------------------------------------------------------------
CREATE POLICY "organizers_select_own"
  ON public.organizers
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "organizers_insert_own"
  ON public.organizers
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "organizers_update_own"
  ON public.organizers
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ----------------------------------------------------------------------------
-- Políticas RLS: invitations
-- ----------------------------------------------------------------------------
CREATE POLICY "invitations_select_own"
  ON public.invitations
  FOR SELECT
  TO authenticated
  USING (organizer_id = auth.uid());

CREATE POLICY "invitations_insert_own"
  ON public.invitations
  FOR INSERT
  TO authenticated
  WITH CHECK (organizer_id = auth.uid());

CREATE POLICY "invitations_update_own"
  ON public.invitations
  FOR UPDATE
  TO authenticated
  USING (organizer_id = auth.uid())
  WITH CHECK (organizer_id = auth.uid());

CREATE POLICY "invitations_delete_own"
  ON public.invitations
  FOR DELETE
  TO authenticated
  USING (organizer_id = auth.uid());

-- ----------------------------------------------------------------------------
-- Políticas RLS: guests (solo del organizador dueño de la invitación)
-- ----------------------------------------------------------------------------
CREATE POLICY "guests_select_own"
  ON public.guests
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = guests.invitation_id
        AND i.organizer_id = auth.uid()
    )
  );

CREATE POLICY "guests_insert_own"
  ON public.guests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = guests.invitation_id
        AND i.organizer_id = auth.uid()
    )
  );

CREATE POLICY "guests_update_own"
  ON public.guests
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = guests.invitation_id
        AND i.organizer_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = guests.invitation_id
        AND i.organizer_id = auth.uid()
    )
  );

CREATE POLICY "guests_delete_own"
  ON public.guests
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = guests.invitation_id
        AND i.organizer_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- Políticas RLS: rsvps (solo lectura/gestión del organizador; inserción vía RPC)
-- ----------------------------------------------------------------------------
CREATE POLICY "rsvps_select_own"
  ON public.rsvps
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = rsvps.invitation_id
        AND i.organizer_id = auth.uid()
    )
  );

CREATE POLICY "rsvps_update_own"
  ON public.rsvps
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = rsvps.invitation_id
        AND i.organizer_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = rsvps.invitation_id
        AND i.organizer_id = auth.uid()
    )
  );

CREATE POLICY "rsvps_delete_own"
  ON public.rsvps
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = rsvps.invitation_id
        AND i.organizer_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- Políticas RLS: orders (solo lectura e inserción pending del propio organizador)
-- ----------------------------------------------------------------------------
CREATE POLICY "orders_select_own"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (organizer_id = auth.uid());

CREATE POLICY "orders_insert_own_pending"
  ON public.orders
  FOR INSERT
  TO authenticated
  WITH CHECK (
    organizer_id = auth.uid()
    AND status = 'pending'
    AND paid_at IS NULL
    AND (
      invitation_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.invitations i
        WHERE i.id = orders.invitation_id
          AND i.organizer_id = auth.uid()
      )
    )
  );

-- ============================================================================
-- Funciones RPC públicas (SECURITY DEFINER con search_path fijo)
-- ============================================================================

-- 1) Lectura pública de UNA invitación publicada por slug exacto (sin exponer organizer_id)
CREATE OR REPLACE FUNCTION public.get_published_invitation(p_slug text)
RETURNS TABLE (
  id uuid,
  slug text,
  theme_slug text,
  content jsonb,
  expires_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT i.id, i.slug, i.theme_slug, i.content, i.expires_at
  FROM public.invitations i
  WHERE i.slug = lower(trim(p_slug))
    AND i.status = 'published'
    AND (i.expires_at IS NULL OR i.expires_at > now())
  LIMIT 1;
$$;

-- 2) Lectura pública de UN solo invitado cuando presenta su token secreto personal
CREATE OR REPLACE FUNCTION public.get_guest_pass(p_slug text, p_token text)
RETURNS TABLE (
  guest_id uuid,
  name text,
  party_size integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT g.id, g.name, g.party_size
  FROM public.guests g
  JOIN public.invitations i ON i.id = g.invitation_id
  WHERE i.slug = lower(trim(p_slug))
    AND i.status = 'published'
    AND (i.expires_at IS NULL OR i.expires_at > now())
    AND g.token = trim(p_token)
  LIMIT 1;
$$;

-- 3) Inserción pública de RSVP con validación estricta y límite de frecuencia
CREATE OR REPLACE FUNCTION public.submit_rsvp(
  p_slug text,
  p_attending boolean,
  p_party_size integer DEFAULT 1,
  p_guest_token text DEFAULT NULL,
  p_guest_name text DEFAULT NULL,
  p_message text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invitation public.invitations%ROWTYPE;
  v_guest public.guests%ROWTYPE;
  v_guest_id uuid := NULL;
  v_guest_name text;
  v_party_size integer;
  v_message text;
  v_rate_key text;
  v_headers jsonb;
  v_client_ip text;
  v_recent_caller_count integer;
  v_recent_inv_count integer;
  v_rsvp_id uuid;
  v_created_at timestamptz;
BEGIN
  IF p_slug IS NULL OR char_length(trim(p_slug)) < 3 THEN
    RAISE EXCEPTION 'invitation_not_found' USING ERRCODE = 'P0001';
  END IF;

  IF p_attending IS NULL THEN
    RAISE EXCEPTION 'invalid_attending' USING ERRCODE = 'P0001';
  END IF;

  -- 1) Verificar que la invitación existe, está publicada y no ha expirado
  SELECT *
  INTO v_invitation
  FROM public.invitations
  WHERE slug = lower(trim(p_slug))
    AND status = 'published'
    AND (expires_at IS NULL OR expires_at > now())
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'invitation_not_found' USING ERRCODE = 'P0001';
  END IF;

  -- 2) Límite de frecuencia (máx. 5 envíos / 10 min por cliente o token, máx. 60 / 10 min por invitación)
  BEGIN
    v_headers := nullif(current_setting('request.headers', true), '')::jsonb;
  EXCEPTION WHEN others THEN
    v_headers := NULL;
  END;

  v_client_ip := coalesce(
    nullif(trim(split_part(coalesce(v_headers ->> 'x-forwarded-for', ''), ',', 1)), ''),
    nullif(trim(coalesce(v_headers ->> 'x-real-ip', '')), ''),
    host(inet_client_addr()),
    'local'
  );

  v_rate_key := coalesce(
    nullif(trim(p_guest_token), ''),
    v_client_ip
  );

  -- Limpiar registros antiguos (> 1 hora)
  DELETE FROM public.rsvp_rate_limits
  WHERE created_at < now() - interval '1 hour';

  SELECT count(*)
  INTO v_recent_caller_count
  FROM public.rsvp_rate_limits
  WHERE invitation_id = v_invitation.id
    AND rate_key = v_rate_key
    AND created_at > now() - interval '10 minutes';

  IF v_recent_caller_count >= 5 THEN
    RAISE EXCEPTION 'rate_limit_exceeded' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*)
  INTO v_recent_inv_count
  FROM public.rsvp_rate_limits
  WHERE invitation_id = v_invitation.id
    AND created_at > now() - interval '10 minutes';

  IF v_recent_inv_count >= 60 THEN
    RAISE EXCEPTION 'rate_limit_exceeded' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.rsvp_rate_limits (invitation_id, rate_key)
  VALUES (v_invitation.id, v_rate_key);

  -- 3) Validar invitado (por token o nombre libre) y cupo
  IF p_guest_token IS NOT NULL AND char_length(trim(p_guest_token)) > 0 THEN
    SELECT *
    INTO v_guest
    FROM public.guests
    WHERE invitation_id = v_invitation.id
      AND token = trim(p_guest_token)
    LIMIT 1;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'invalid_guest_token' USING ERRCODE = 'P0001';
    END IF;

    v_guest_id := v_guest.id;
    v_guest_name := coalesce(nullif(trim(p_guest_name), ''), v_guest.name);

    IF p_attending THEN
      IF p_party_size IS NULL OR p_party_size < 1 THEN
        RAISE EXCEPTION 'invalid_party_size' USING ERRCODE = 'P0001';
      END IF;
      IF p_party_size > v_guest.party_size THEN
        RAISE EXCEPTION 'party_size_exceeds_limit' USING ERRCODE = 'P0001';
      END IF;
      v_party_size := p_party_size;
    ELSE
      v_party_size := 0;
    END IF;
  ELSE
    v_guest_name := trim(coalesce(p_guest_name, ''));
    IF char_length(v_guest_name) < 2 OR char_length(v_guest_name) > 120 THEN
      RAISE EXCEPTION 'invalid_guest_name' USING ERRCODE = 'P0001';
    END IF;

    IF p_attending THEN
      IF p_party_size IS NULL OR p_party_size < 1 OR p_party_size > 10 THEN
        RAISE EXCEPTION 'invalid_party_size' USING ERRCODE = 'P0001';
      END IF;
      v_party_size := p_party_size;
    ELSE
      v_party_size := 0;
    END IF;
  END IF;

  -- 4) Validar mensaje opcional
  v_message := nullif(trim(coalesce(p_message, '')), '');
  IF v_message IS NOT NULL AND char_length(v_message) > 500 THEN
    RAISE EXCEPTION 'message_too_long' USING ERRCODE = 'P0001';
  END IF;

  -- 5) Insertar confirmación
  INSERT INTO public.rsvps (
    invitation_id,
    guest_id,
    guest_name,
    attending,
    party_size,
    message
  )
  VALUES (
    v_invitation.id,
    v_guest_id,
    v_guest_name,
    p_attending,
    v_party_size,
    v_message
  )
  RETURNING id, created_at
  INTO v_rsvp_id, v_created_at;

  RETURN jsonb_build_object(
    'rsvp_id', v_rsvp_id,
    'attending', p_attending,
    'party_size', v_party_size,
    'created_at', v_created_at
  );
END;
$$;

-- Revocar ejecución por defecto a PUBLIC y conceder solo a anon y authenticated
REVOKE ALL ON FUNCTION public.get_published_invitation(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_guest_pass(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_rsvp(text, boolean, integer, text, text, text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_published_invitation(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_guest_pass(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_rsvp(text, boolean, integer, text, text, text) TO anon, authenticated;
