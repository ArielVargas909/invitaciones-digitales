/**
 * Verificación Fase 3 — Redes de seguridad del plan gratis:
 *  1) anon puede llamar public.ping() -> HTTP 200 con timestamp
 *  2) un usuario NO administrador NO puede ejecutar public.admin_usage()
 *  3) un administrador SÍ puede ejecutar public.admin_usage() y obtiene BD + buckets + activas
 *  4) compresión/rechazo de imágenes de 5 MB (<= 200 KB WebP para fotos, <= 1 MB comprobantes, topes 6/8 fotos)
 */
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
import {
  compressImageInBrowser,
  compressReceiptInBrowser,
  getMaxPhotosLimit,
  MAX_IMAGE_BYTES,
  MAX_RECEIPT_BYTES,
} from '../src/lib/mediaUpload.js';

const LOCAL_URL = process.env.SUPABASE_LOCAL_URL || 'http://127.0.0.1:54321';
const LOCAL_ANON =
  process.env.SUPABASE_LOCAL_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

function getPgContainer() {
  const out = execSync('docker ps --format {{.Names}}', { encoding: 'utf8' });
  const match = out
    .split(/\r?\n/)
    .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
    .find((n) => n.includes('supabase_db_'));
  if (!match) throw new Error('Contenedor local supabase_db_* no encontrado.');
  return match;
}

function runPsql(sql) {
  const container = getPgContainer();
  return execSync(`docker exec -i ${container} psql -U postgres -d postgres -tAc "${sql.replace(/"/g, '\\"')}"`, {
    encoding: 'utf8',
  }).trim();
}

async function main() {
  // 1) anon puede ejecutar public.ping() por REST
  const pingRes = await fetch(`${LOCAL_URL}/rest/v1/rpc/ping`, {
    method: 'POST',
    headers: {
      apikey: LOCAL_ANON,
      Authorization: `Bearer ${LOCAL_ANON}`,
      'Content-Type': 'application/json',
    },
    body: '{}',
  });
  assert.equal(pingRes.status, 200, `ping debe responder 200, recibió ${pingRes.status}`);
  const pingBody = await pingRes.json();
  assert.ok(!Number.isNaN(Date.parse(pingBody)), `ping debe devolver timestamp válido, recibió ${pingBody}`);
  console.log(`OK [1/5] anon ejecuta public.ping() -> HTTP 200 (${pingBody})`);

  // 2) Usuario normal NO puede ejecutar admin_usage()
  const normalClient = createClient(LOCAL_URL, LOCAL_ANON, { auth: { persistSession: false } });
  const normalEmail = `user-normal-${Date.now()}@example.com`;
  const { error: normalSignUpErr } = await normalClient.auth.signUp({
    email: normalEmail,
    password: 'TestPassword123!',
  });
  if (normalSignUpErr) throw normalSignUpErr;

  const { error: deniedErr } = await normalClient.rpc('admin_usage');
  assert.ok(deniedErr, 'Un usuario no administrador debe ser rechazado en admin_usage');
  assert.ok(
    deniedErr.message.includes('admin_only') || deniedErr.code === '42501',
    `Error esperado admin_only/42501, recibido: ${deniedErr.message}`
  );
  console.log('OK [2/5] Usuario no administrador bloqueado en public.admin_usage()');

  // 3) Promover a admin vía psql (BD) y confirmar que admin_usage() devuelve métricas reales
  const adminClient = createClient(LOCAL_URL, LOCAL_ANON, { auth: { persistSession: false } });
  const adminEmail = `admin-usage-${Date.now()}@example.com`;
  const { data: adminSignUp, error: adminSignUpErr } = await adminClient.auth.signUp({
    email: adminEmail,
    password: 'TestPassword123!',
  });
  if (adminSignUpErr) throw adminSignUpErr;

  runPsql(`UPDATE public.organizers SET is_admin = true WHERE id = '${adminSignUp.user.id}';`);

  const { data: usage, error: usageErr } = await adminClient.rpc('admin_usage');
  if (usageErr) throw usageErr;
  assert.ok(Number(usage.db_bytes) > 0, 'db_bytes debe ser > 0');
  assert.equal(Number(usage.db_limit_bytes), 524288000);
  assert.equal(Number(usage.storage_limit_bytes), 1073741824);
  assert.ok(Array.isArray(usage.buckets), 'buckets debe ser un arreglo');
  const bucketIds = usage.buckets.map((b) => b.bucket_id);
  assert.ok(bucketIds.includes('invitation-media'), 'Debe incluir bucket invitation-media');
  assert.ok(bucketIds.includes('payment-receipts'), 'Debe incluir bucket payment-receipts');
  console.log(`OK [3/5] Admin ejecuta admin_usage() -> BD ${(usage.db_bytes / 1048576).toFixed(1)} MB, buckets: ${bucketIds.join(', ')}`);

  // 4) Verificar límites de buckets en Storage (<= 1 MB y solo jpeg/png/webp)
  const bucketCheck = runPsql(
    "SELECT id || ':' || file_size_limit || ':' || array_to_string(allowed_mime_types, ',') FROM storage.buckets WHERE id IN ('invitation-media', 'payment-receipts') ORDER BY id;"
  );
  for (const line of bucketCheck.split(/\r?\n/).filter(Boolean)) {
    const [id, limitStr, mimes] = line.split(':');
    assert.ok(Number(limitStr) <= 1048576, `Bucket ${id} debe tener límite <= 1 MB`);
    assert.equal(mimes, 'image/jpeg,image/png,image/webp', `Bucket ${id} solo debe permitir jpeg/png/webp`);
  }
  console.log('OK [4/5] Buckets Storage endurecidos a <= 1 MB y solo image/jpeg,png,webp');

  // 5) Subida de 5 MB se comprime a <= 200 KB WebP o se rechaza con mensaje claro
  const fake5MbFile = { name: 'foto-5mb.jpg', type: 'image/jpeg', size: 5 * 1024 * 1024 };

  const compressedOk = await compressImageInBrowser(fake5MbFile, {
    encoder: async (_file, { quality, mime }) => ({
      type: mime,
      size: Math.round(240 * 1024 * quality),
    }),
  });
  assert.equal(compressedOk.type, 'image/webp');
  assert.ok(compressedOk.size <= MAX_IMAGE_BYTES, `Foto comprimida debe ser <= ${MAX_IMAGE_BYTES} bytes`);

  await assert.rejects(
    () =>
      compressImageInBrowser(fake5MbFile, {
        encoder: async () => ({ type: 'image/webp', size: 450 * 1024 }),
      }),
    /200 KB/
  );

  await assert.rejects(
    () =>
      compressReceiptInBrowser(fake5MbFile, {
        encoder: async () => ({ type: 'image/webp', size: MAX_RECEIPT_BYTES + 1024 }),
      }),
    /1 MB/
  );

  assert.equal(getMaxPhotosLimit({ packageId: 'interactiva' }), 6);
  assert.equal(getMaxPhotosLimit({ packageId: 'premium' }), 8);
  assert.equal(getMaxPhotosLimit({ maxGuests: 100 }), 6);
  assert.equal(getMaxPhotosLimit({ maxGuests: 250 }), 8);
  console.log('OK [5/5] Compresión WebP <= 200 KB, rechazo de 5 MB y topes 6/8 fotos verificados');
}

main().catch((err) => {
  console.error('FALLO Fase 3:', err);
  process.exit(1);
});
