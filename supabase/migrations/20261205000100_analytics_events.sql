-- ============================================================================
-- Migración 0007: Analítica propia sin cookies de terceros ni PII
-- Tabla `public.events` + RPC pública `record_event` + RPCs de métricas agregadas
-- ============================================================================

CREATE TABLE public.events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
    CHECK (name IN (
      'ver_plantilla',
      'abrir_demo',
      'clic_whatsapp',
      'clic_paquete',
      'abrir_invitacion',
      'rsvp_enviado'
    )),
  template_slug text
    CHECK (template_slug IS NULL OR char_length(template_slug) <= 100),
  invitation_slug text
    CHECK (invitation_slug IS NULL OR char_length(invitation_slug) <= 100),
  path text
    CHECK (path IS NULL OR char_length(path) <= 200),
  props jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(props) = 'object' AND pg_column_size(props) <= 2048),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX events_name_created_idx
  ON public.events (name, created_at DESC);

CREATE INDEX events_template_slug_idx
  ON public.events (template_slug, created_at DESC)
  WHERE template_slug IS NOT NULL;

CREATE INDEX events_invitation_slug_idx
  ON public.events (invitation_slug, created_at DESC)
  WHERE invitation_slug IS NOT NULL;

-- RLS estricto: ningún rol accede directamente a public.events; todo pasa por RPCs
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.events FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- RPC pública para registrar un evento anónimo sin datos personales
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_event(
  p_name text,
  p_template_slug text DEFAULT NULL,
  p_invitation_slug text DEFAULT NULL,
  p_path text DEFAULT NULL,
  p_props jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := lower(trim(coalesce(p_name, '')));
  v_template text := nullif(left(trim(coalesce(p_template_slug, '')), 100), '');
  v_invitation text := nullif(left(trim(coalesce(p_invitation_slug, '')), 100), '');
  v_path text := nullif(left(trim(coalesce(p_path, '')), 200), '');
  v_clean_props jsonb := '{}'::jsonb;
BEGIN
  IF v_name NOT IN (
    'ver_plantilla',
    'abrir_demo',
    'clic_whatsapp',
    'clic_paquete',
    'abrir_invitacion',
    'rsvp_enviado'
  ) THEN
    RAISE EXCEPTION 'invalid_event_name' USING ERRCODE = 'P0001';
  END IF;

  -- Eliminar cualquier clave potencialmente sensible (PII) por defensa en profundidad
  IF p_props IS NOT NULL AND jsonb_typeof(p_props) = 'object' THEN
    v_clean_props := p_props
      - 'email'
      - 'phone'
      - 'whatsapp'
      - 'guestName'
      - 'guest_name'
      - 'name'
      - 'token'
      - 'guest_token'
      - 'ip'
      - 'message';
  END IF;

  IF pg_column_size(v_clean_props) > 2048 THEN
    v_clean_props := '{}'::jsonb;
  END IF;

  INSERT INTO public.events (name, template_slug, invitation_slug, path, props)
  VALUES (v_name, v_template, v_invitation, v_path, v_clean_props);
END;
$$;

-- ----------------------------------------------------------------------------
-- RPC autenticada: métricas del embudo, por plantilla y por invitación propia
-- (el administrador ve todas las invitaciones; cada organizador solo ve las suyas)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_analytics_summary(p_days integer DEFAULT 30)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_is_admin boolean;
  v_days integer := greatest(1, least(coalesce(p_days, 30), 365));
  v_since timestamptz := now() - make_interval(days => v_days);
  v_funnel jsonb;
  v_by_template jsonb;
  v_by_invitation jsonb;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501';
  END IF;

  v_is_admin := public.is_current_user_admin();

  -- 1) Embudo general (solo conteos agregados anónimos; invitaciones filtradas si no es admin)
  SELECT jsonb_build_object(
    'ver_plantilla', count(*) FILTER (WHERE e.name = 'ver_plantilla'),
    'abrir_demo', count(*) FILTER (WHERE e.name = 'abrir_demo'),
    'clic_whatsapp', count(*) FILTER (WHERE e.name = 'clic_whatsapp'),
    'clic_paquete', count(*) FILTER (WHERE e.name = 'clic_paquete'),
    'abrir_invitacion', count(*) FILTER (
      WHERE e.name = 'abrir_invitacion'
        AND (v_is_admin OR EXISTS (
          SELECT 1 FROM public.invitations i
          WHERE i.slug = e.invitation_slug AND i.organizer_id = v_uid
        ))
    ),
    'rsvp_enviado', count(*) FILTER (
      WHERE e.name = 'rsvp_enviado'
        AND (v_is_admin OR EXISTS (
          SELECT 1 FROM public.invitations i
          WHERE i.slug = e.invitation_slug AND i.organizer_id = v_uid
        ))
    )
  )
  INTO v_funnel
  FROM public.events e
  WHERE e.created_at >= v_since;

  -- 2) Métricas agregadas por plantilla
  SELECT coalesce(jsonb_agg(row_to_json(t) ORDER BY t.abrir_demo DESC, t.ver_plantilla DESC), '[]'::jsonb)
  INTO v_by_template
  FROM (
    SELECT
      e.template_slug,
      count(*) FILTER (WHERE e.name = 'ver_plantilla')::integer AS ver_plantilla,
      count(*) FILTER (WHERE e.name = 'abrir_demo')::integer AS abrir_demo,
      count(*) FILTER (WHERE e.name = 'clic_whatsapp')::integer AS clic_whatsapp
    FROM public.events e
    WHERE e.created_at >= v_since
      AND e.template_slug IS NOT NULL
    GROUP BY e.template_slug
    LIMIT 50
  ) t;

  -- 3) Métricas por invitación (solo invitaciones del organizador, o todas si es admin)
  SELECT coalesce(jsonb_agg(row_to_json(inv) ORDER BY inv.abrir_invitacion DESC, inv.rsvp_enviado DESC), '[]'::jsonb)
  INTO v_by_invitation
  FROM (
    SELECT
      i.id AS invitation_id,
      i.slug AS invitation_slug,
      coalesce(i.content ->> 'name', i.slug) AS title,
      i.theme_slug,
      i.status,
      count(e.id) FILTER (WHERE e.name = 'abrir_invitacion')::integer AS abrir_invitacion,
      count(e.id) FILTER (WHERE e.name = 'rsvp_enviado')::integer AS rsvp_enviado
    FROM public.invitations i
    LEFT JOIN public.events e
      ON e.invitation_slug = i.slug
      AND e.created_at >= v_since
      AND e.name IN ('abrir_invitacion', 'rsvp_enviado')
    WHERE v_is_admin OR i.organizer_id = v_uid
    GROUP BY i.id, i.slug, i.theme_slug, i.status
  ) inv;

  RETURN jsonb_build_object(
    'days', v_days,
    'funnel', coalesce(v_funnel, '{}'::jsonb),
    'by_template', v_by_template,
    'by_invitation', v_by_invitation
  );
END;
$$;

REVOKE ALL ON FUNCTION public.record_event(text, text, text, text, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_analytics_summary(integer) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.record_event(text, text, text, text, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_analytics_summary(integer) TO authenticated;
