-- ============================================================================
-- Migración 0005: Bucket de Storage `invitation-media` y políticas RLS por carpeta
--
-- Estructura de rutas:
--   <organizer_uid>/<invitation_id>/photos/<archivo>.webp
--   <organizer_uid>/<invitation_id>/music/<archivo>.mp3
--
-- Seguridad:
--   * Lectura pública (para que los invitados carguen fotos/música de la invitación).
--   * Escritura, actualización y borrado restringidos a usuarios autenticados
--     únicamente dentro de su propia carpeta (<auth.uid()>/...).
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'invitation-media',
  'invitation-media',
  true,
  5242880, -- 5 MB máx. por archivo (las imágenes se comprimen < 2 MB en el navegador)
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'audio/mpeg',
    'audio/mp4',
    'audio/ogg',
    'audio/wav'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "invitation_media_public_read" ON storage.objects;
CREATE POLICY "invitation_media_public_read"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'invitation-media');

DROP POLICY IF EXISTS "invitation_media_auth_insert_own_folder" ON storage.objects;
CREATE POLICY "invitation_media_auth_insert_own_folder"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'invitation-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "invitation_media_auth_update_own_folder" ON storage.objects;
CREATE POLICY "invitation_media_auth_update_own_folder"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'invitation-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'invitation-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "invitation_media_auth_delete_own_folder" ON storage.objects;
CREATE POLICY "invitation_media_auth_delete_own_folder"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'invitation-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
