-- ============================================================================
-- Migración 0004: RSVP con restricciones alimentarias, honeypot y upsert por token
--
-- Cambios:
--  1) Añade dietary_restrictions y updated_at a public.rsvps.
--  2) Añade índice único parcial (invitation_id, guest_id) WHERE guest_id IS NOT NULL
--     para que reenviar con el mismo token actualice el registro en lugar de duplicar.
--  3) Actualiza public.submit_rsvp con p_dietary_restrictions y p_honeypot.
-- ============================================================================

ALTER TABLE public.rsvps
  ADD COLUMN IF NOT EXISTS dietary_restrictions text
    CHECK (dietary_restrictions IS NULL OR char_length(dietary_restrictions) <= 240),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DROP TRIGGER IF EXISTS trg_rsvps_updated_at ON public.rsvps;
CREATE TRIGGER trg_rsvps_updated_at
  BEFORE UPDATE ON public.rsvps
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Si existieran duplicados previos con el mismo (invitation_id, guest_id), conservar solo el más reciente
DELETE FROM public.rsvps a
USING public.rsvps b
WHERE a.guest_id IS NOT NULL
  AND a.invitation_id = b.invitation_id
  AND a.guest_id = b.guest_id
  AND (a.created_at < b.created_at OR (a.created_at = b.created_at AND a.id < b.id));

CREATE UNIQUE INDEX IF NOT EXISTS rsvps_invitation_guest_unique
  ON public.rsvps (invitation_id, guest_id)
  WHERE guest_id IS NOT NULL;

DROP FUNCTION IF EXISTS public.submit_rsvp(text, boolean, integer, text, text, text);

CREATE OR REPLACE FUNCTION public.submit_rsvp(
  p_slug text,
  p_attending boolean,
  p_party_size integer DEFAULT 1,
  p_guest_token text DEFAULT NULL,
  p_guest_name text DEFAULT NULL,
  p_dietary_restrictions text DEFAULT NULL,
  p_message text DEFAULT NULL,
  p_honeypot text DEFAULT NULL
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
  v_dietary text;
  v_message text;
  v_rate_key text;
  v_headers jsonb;
  v_client_ip text;
  v_recent_caller_count integer;
  v_recent_inv_count integer;
  v_rsvp_id uuid;
  v_created_at timestamptz;
  v_updated_at timestamptz;
  v_was_updated boolean := false;
BEGIN
  -- 0) Honeypot anti-bots: cualquier contenido en este campo oculto se rechaza
  IF p_honeypot IS NOT NULL AND char_length(trim(p_honeypot)) > 0 THEN
    RAISE EXCEPTION 'spam_detected' USING ERRCODE = 'P0001';
  END IF;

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

  -- 2) Límite de frecuencia (máx. 5 envíos / 10 min por token o IP, máx. 60 / 10 min por invitación)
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
    IF char_length(v_guest_name) < 2 OR char_length(v_guest_name) > 120 THEN
      RAISE EXCEPTION 'invalid_guest_name' USING ERRCODE = 'P0001';
    END IF;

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

  -- 4) Validar restricciones alimentarias y mensaje
  v_dietary := nullif(trim(coalesce(p_dietary_restrictions, '')), '');
  IF v_dietary IS NOT NULL AND char_length(v_dietary) > 240 THEN
    RAISE EXCEPTION 'dietary_too_long' USING ERRCODE = 'P0001';
  END IF;

  v_message := nullif(trim(coalesce(p_message, '')), '');
  IF v_message IS NOT NULL AND char_length(v_message) > 500 THEN
    RAISE EXCEPTION 'message_too_long' USING ERRCODE = 'P0001';
  END IF;

  -- 5) Insertar o actualizar (upsert sin duplicar cuando existe guest_id por token)
  IF v_guest_id IS NOT NULL THEN
    INSERT INTO public.rsvps (
      invitation_id,
      guest_id,
      guest_name,
      attending,
      party_size,
      dietary_restrictions,
      message
    )
    VALUES (
      v_invitation.id,
      v_guest_id,
      v_guest_name,
      p_attending,
      v_party_size,
      v_dietary,
      v_message
    )
    ON CONFLICT (invitation_id, guest_id) WHERE guest_id IS NOT NULL
    DO UPDATE SET
      guest_name = EXCLUDED.guest_name,
      attending = EXCLUDED.attending,
      party_size = EXCLUDED.party_size,
      dietary_restrictions = EXCLUDED.dietary_restrictions,
      message = EXCLUDED.message,
      updated_at = now()
    RETURNING id, created_at, updated_at, (xmax <> 0)
    INTO v_rsvp_id, v_created_at, v_updated_at, v_was_updated;
  ELSE
    INSERT INTO public.rsvps (
      invitation_id,
      guest_id,
      guest_name,
      attending,
      party_size,
      dietary_restrictions,
      message
    )
    VALUES (
      v_invitation.id,
      NULL,
      v_guest_name,
      p_attending,
      v_party_size,
      v_dietary,
      v_message
    )
    RETURNING id, created_at, updated_at
    INTO v_rsvp_id, v_created_at, v_updated_at;
  END IF;

  RETURN jsonb_build_object(
    'rsvp_id', v_rsvp_id,
    'attending', p_attending,
    'party_size', v_party_size,
    'dietary_restrictions', v_dietary,
    'updated', v_was_updated,
    'created_at', v_created_at,
    'updated_at', v_updated_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_rsvp(text, boolean, integer, text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_rsvp(text, boolean, integer, text, text, text, text, text) TO anon, authenticated;
