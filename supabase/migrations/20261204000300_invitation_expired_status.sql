-- ============================================================================
-- Migración 0003: Distinguir invitaciones expiradas en get_published_invitation
-- sin exponer contenido privado cuando ya venció expires_at.
-- ============================================================================

DROP FUNCTION IF EXISTS public.get_published_invitation(text);

CREATE FUNCTION public.get_published_invitation(p_slug text)
RETURNS TABLE (
  id uuid,
  slug text,
  theme_slug text,
  content jsonb,
  expires_at timestamptz,
  is_expired boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    i.id,
    i.slug,
    i.theme_slug,
    CASE
      WHEN i.expires_at IS NOT NULL AND i.expires_at <= now() THEN '{}'::jsonb
      ELSE i.content
    END AS content,
    i.expires_at,
    (i.expires_at IS NOT NULL AND i.expires_at <= now()) AS is_expired
  FROM public.invitations i
  WHERE i.slug = lower(trim(p_slug))
    AND i.status = 'published'
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_published_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_published_invitation(text) TO anon, authenticated;
