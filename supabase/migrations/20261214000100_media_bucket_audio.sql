-- ============================================================================
-- Migración: fotos y música de las invitaciones (bucket `invitation-media`)
--
-- Problema: la migración 20261206000200 dejó este bucket en 1 MB y SOLO imágenes,
-- por eso la música (MP3/M4A/OGG/WAV) siempre era rechazada por el servidor.
--
-- Esta migración es idempotente (se puede ejecutar varias veces):
--   * crea el bucket si no existe y lo deja público para lectura;
--   * acepta imágenes (jpeg/png/webp) y audio (mp3/m4a/ogg/wav);
--   * sube el límite por archivo a 5 MB (las fotos igual se comprimen a <= 200 KB en el navegador);
--   * vuelve a crear las políticas por carpeta (<uid>/...).
-- Los comprobantes de pago (payment-receipts / order-receipts) siguen en 1 MB y solo imágenes.
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'invitation-media',
  'invitation-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/wav', 'audio/x-wav']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "invitation_media_public_read" ON storage.objects;
CREATE POLICY "invitation_media_public_read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'invitation-media');

DROP POLICY IF EXISTS "invitation_media_auth_insert_own_folder" ON storage.objects;
CREATE POLICY "invitation_media_auth_insert_own_folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'invitation-media' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "invitation_media_auth_update_own_folder" ON storage.objects;
CREATE POLICY "invitation_media_auth_update_own_folder"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'invitation-media' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'invitation-media' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "invitation_media_auth_delete_own_folder" ON storage.objects;
CREATE POLICY "invitation_media_auth_delete_own_folder"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'invitation-media' AND (storage.foldername(name))[1] = auth.uid()::text);
