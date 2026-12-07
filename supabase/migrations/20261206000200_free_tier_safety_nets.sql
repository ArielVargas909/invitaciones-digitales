-- ============================================================================
-- Migración 0009: Redes de seguridad para Supabase Free
--  1) public.ping() -> now(), SECURITY DEFINER, search_path fijo, ejecutable por anon
--  2) public.admin_usage() -> tamaño BD, bytes/archivos por bucket e invitaciones activas (solo is_admin)
--  3) Endurecer buckets Storage: file_size_limit <= 1 MB y solo jpeg/png/webp
-- ============================================================================

-- 1) Keepalive seguro y liviano ejecutable por anon
CREATE OR REPLACE FUNCTION public.ping()
RETURNS timestamptz
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT now();
$$;

REVOKE ALL ON FUNCTION public.ping() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ping() TO anon, authenticated;

-- 2) Consumo de BD, Storage e invitaciones activas (exclusivo administradores)
CREATE OR REPLACE FUNCTION public.admin_usage()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, storage
AS $$
DECLARE
  v_db_bytes bigint;
  v_storage_bytes bigint;
  v_storage_files bigint;
  v_buckets jsonb;
  v_active_invitations integer;
  v_total_invitations integer;
BEGIN
  IF NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'admin_only' USING ERRCODE = '42501';
  END IF;

  SELECT pg_database_size(current_database()) INTO v_db_bytes;

  SELECT
    coalesce(sum(CASE WHEN (o.metadata ->> 'size') ~ '^[0-9]+$' THEN (o.metadata ->> 'size')::bigint ELSE 0 END), 0),
    count(*)
  INTO v_storage_bytes, v_storage_files
  FROM storage.objects o;

  SELECT coalesce(
    jsonb_agg(
      jsonb_build_object(
        'bucket_id', b.id,
        'files', coalesce(s.files, 0),
        'bytes', coalesce(s.bytes, 0)
      )
      ORDER BY b.id
    ),
    '[]'::jsonb
  )
  INTO v_buckets
  FROM storage.buckets b
  LEFT JOIN (
    SELECT
      o.bucket_id,
      count(*)::bigint AS files,
      coalesce(
        sum(CASE WHEN (o.metadata ->> 'size') ~ '^[0-9]+$' THEN (o.metadata ->> 'size')::bigint ELSE 0 END),
        0
      )::bigint AS bytes
    FROM storage.objects o
    GROUP BY o.bucket_id
  ) s ON s.bucket_id = b.id;

  SELECT
    count(*) FILTER (
      WHERE status = 'published'
        AND (expires_at IS NULL OR expires_at > now())
    ),
    count(*)
  INTO v_active_invitations, v_total_invitations
  FROM public.invitations;

  RETURN jsonb_build_object(
    'measured_at', now(),
    'db_bytes', v_db_bytes,
    'db_limit_bytes', 524288000,
    'storage_bytes', v_storage_bytes,
    'storage_files', v_storage_files,
    'storage_limit_bytes', 1073741824,
    'buckets', v_buckets,
    'active_invitations', v_active_invitations,
    'total_invitations', v_total_invitations
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_usage() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_usage() TO authenticated;

-- 3) Limitar buckets de Storage a <= 1 MB e imágenes jpeg/png/webp
-- (En este repo el bucket de comprobantes se llama `payment-receipts`; también cubre `order-receipts` si existe)
UPDATE storage.buckets
SET
  file_size_limit = 1048576,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id IN ('invitation-media', 'payment-receipts', 'order-receipts');
