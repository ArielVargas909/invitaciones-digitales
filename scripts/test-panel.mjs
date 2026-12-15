/**
 * Pruebas del Panel Organizador:
 * 1) Unitarias: CSV (import/export + anti-CSV-injection), stats RSVP, mensaje WhatsApp,
 *    y compresión/rechazo de imágenes > 2 MB.
 * 2) Flujo E2E real contra Supabase local (si está encendido en 127.0.0.1:54321):
 *    crear → subir Storage → publicar → invitar (CSV) → confirmar (RPC) → ver en tablero
 *    + verificación de aislamiento RLS (incluyendo carpetas de Storage) entre 2 usuarios.
 *
 * Ejecutar: node scripts/test-panel.mjs
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !path.extname(specifier)) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
});

const ROOT = path.resolve(import.meta.dirname, '..');
const {
  slugify,
  parseGuestsCsv,
  computeRsvpStats,
  buildRsvpsCsv,
  buildGuestWhatsappMessage,
} = await import(pathToFileURL(path.join(ROOT, 'src/lib/panelCsv.js')).href);
const {
  compressImageInBrowser,
  computeFitDimensions,
  validateAudioFile,
  MAX_IMAGE_BYTES,
} = await import(pathToFileURL(path.join(ROOT, 'src/lib/mediaUpload.js')).href);

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('1) Pruebas unitarias de CSV, tablero RSVP y compresión de imágenes > 2 MB:');

await test('slugify normaliza acentos, símbolos y espacios', () => {
  assert.equal(slugify('Boda Sofía & Mateo 2027!'), 'boda-sofia-mateo-2027');
});

await test('parseGuestsCsv importa CSV con cabecera, coma o punto y coma y reporta errores', () => {
  const csv = 'Nombre,Personas,Notas\nFamilia Morales,3,Mesa 1\nCarlos Méndez,2\nA,2\nPedro,25\n';
  const res = parseGuestsCsv(csv);
  assert.equal(res.valid.length, 2);
  assert.equal(res.valid[0].name, 'Familia Morales');
  assert.equal(res.valid[0].party_size, 3);
  assert.equal(res.errors.length, 2);

  const semi = parseGuestsCsv('Ana Torres;4;VIP');
  assert.equal(semi.valid.length, 1);
  assert.equal(semi.valid[0].party_size, 4);
});

await test('buildRsvpsCsv genera BOM UTF-8, incluye pendientes y mitiga CSV injection', () => {
  const guests = [
    { id: 'g1', name: 'Familia Morales', party_size: 3, notes: '' },
    { id: 'g2', name: 'Pendiente Uno', party_size: 2, notes: 'Mesa 2' },
  ];
  const rsvps = [
    {
      id: 'r1',
      guest_id: 'g1',
      guest_name: '=HYPERLINK("evil")',
      attending: true,
      party_size: 3,
      dietary_restrictions: 'Sin gluten',
      message: '¡Nos vemos!',
      updated_at: '2026-12-04T22:00:00Z',
    },
  ];
  const csv = buildRsvpsCsv(rsvps, guests);
  assert.ok(csv.startsWith('\uFEFFNombre,Estado,Personas'));
  assert.ok(csv.includes(`"'=HYPERLINK(""evil"")"`), 'Debe neutralizar fórmulas al inicio de celda');
  assert.ok(csv.includes('Pendiente Uno,Pendiente,2'));
});

await test('buildGuestWhatsappMessage incluye nombre, cupo y enlace personalizado ?g=token', () => {
  const msg = buildGuestWhatsappMessage({
    eventTitle: 'Sofía & Mateo',
    guestName: 'Familia Morales',
    partySize: 3,
    inviteUrl: 'https://eventosypapel.com/i/boda-sofia-mateo?g=abc123token456789',
  });
  assert.ok(msg.includes('Familia Morales'));
  assert.ok(msg.includes('3 lugares'));
  assert.ok(msg.includes('?g=abc123token456789'));
});

await test('foto pesada (3.5 MB) se comprime a WebP por debajo de 200 KB antes de subir', async () => {
  const bigFile = { type: 'image/jpeg', size: 3.5 * 1024 * 1024 };
  const compressed = await compressImageInBrowser(bigFile, {
    encoder: async (_file, { quality }) => ({
      type: 'image/webp',
      size: Math.round(quality * 240 * 1024), // con calidad 0.7 baja de 180 KB
    }),
  });
  assert.ok(compressed.size < MAX_IMAGE_BYTES);
  assert.equal(compressed.type, 'image/webp');
  assert.deepEqual(computeFitDimensions(4000, 3000, 1600), { width: 1600, height: 1200 });
});

await test('foto que no logra bajar de 200 KB (o > 15 MB / MIME inválido) se rechaza', async () => {
  const uncompressible = { type: 'image/png', size: 4 * 1024 * 1024 };
  await assert.rejects(
    () =>
      compressImageInBrowser(uncompressible, {
        encoder: async () => ({ type: 'image/webp', size: 2.5 * 1024 * 1024 }),
      }),
    /200 KB/
  );

  await assert.rejects(
    () => compressImageInBrowser({ type: 'image/jpeg', size: 16 * 1024 * 1024 }),
    /15 MB/
  );

  await assert.rejects(
    () => compressImageInBrowser({ type: 'image/svg+xml', size: 1024 }),
    /Formato no permitido/
  );

  assert.throws(() => validateAudioFile({ type: 'audio/mpeg', size: 6 * 1024 * 1024 }), /5 MB/);
});

// 2) Flujo E2E real contra Supabase local
const SB_URL = 'http://127.0.0.1:54321';
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

let supabaseUp = false;
try {
  const ping = await fetch(`${SB_URL}/rest/v1/`, { headers: { apikey: ANON_KEY } });
  supabaseUp = ping.ok || ping.status === 200 || ping.status === 401;
} catch {
  supabaseUp = false;
}

if (supabaseUp) {
  console.log('\n2) Flujo E2E completo contra Supabase local (crear → Storage → publicar → invitar → confirmar → tablero + RLS):');
  const tag = Date.now().toString(36);
  const emailA = `panel-a-${tag}@eventos.test`;
  const emailB = `panel-b-${tag}@eventos.test`;
  const pwd = 'TestPassword123!';

  const clientA = createClient(SB_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const clientB = createClient(SB_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const anon = createClient(SB_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

  const sA = await clientA.auth.signUp({ email: emailA, password: pwd });
  assert.ok(!sA.error && sA.data.user, `Auth A: ${sA.error?.message}`);
  const userA = sA.data.user;

  const sB = await clientB.auth.signUp({ email: emailB, password: pwd });
  assert.ok(!sB.error && sB.data.user, `Auth B: ${sB.error?.message}`);

  const slug = `panel-e2e-${tag}`;
  let invId;
  const storagePath = `${userA.id}/e2e/photos/test.webp`;

  try {
    await test('Organizador A sube foto optimizada a su carpeta en Storage (y B no puede subir ahí)', async () => {
      const tinyWebp = new Blob([new Uint8Array([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80])], { type: 'image/webp' });
      const upA = await clientA.storage.from('invitation-media').upload(storagePath, tinyWebp, { contentType: 'image/webp' });
      assert.ok(!upA.error, `Upload A failed: ${upA.error?.message}`);

      const upB = await clientB.storage.from('invitation-media').upload(`${userA.id}/e2e/photos/hack.webp`, tinyWebp, {
        contentType: 'image/webp',
      });
      assert.ok(upB.error, 'Organizador B NO debe poder subir a la carpeta de A');
    });

    await test('Crear borrador → Pago aprobado → Publicar / Despublicar / Republicar', async () => {
      const { data: pubUrl } = clientA.storage.from('invitation-media').getPublicUrl(storagePath);
      const created = await clientA
        .from('invitations')
        .insert({
          organizer_id: userA.id,
          slug,
          theme_slug: 'boda-rustica',
          content: { name: 'Lucía & Andrés', gallery: [pubUrl.publicUrl] },
          status: 'draft',
        })
        .select()
        .single();
      assert.ok(!created.error && created.data, created.error?.message);
      invId = created.data.id;

      // Borrador sin pago: invisible al público y no se puede publicar directamente
      const draftCheck = await anon.rpc('get_published_invitation', { p_slug: slug });
      assert.equal(draftCheck.data?.length, 0);
      const pubWithoutPay = await clientA.from('invitations').update({ status: 'published' }).eq('id', invId);
      assert.equal(pubWithoutPay.error?.message, 'payment_required_to_publish');

      // Simular aprobación administrativa del pago para continuar el flujo del panel
      execFileSync('docker', [
        'exec',
        'supabase_db_eventos-y-papel',
        'psql',
        '-U',
        'postgres',
        '-d',
        'postgres',
        '-c',
        `UPDATE public.invitations SET is_paid = true, status = 'published', max_guests = 100 WHERE id = '${invId}';`,
      ]);

      const liveCheck = await anon.rpc('get_published_invitation', { p_slug: slug });
      assert.equal(liveCheck.data?.length, 1);

      // Ya pagada: el organizador puede despublicar y volver a publicar libremente
      await clientA.from('invitations').update({ status: 'draft' }).eq('id', invId);
      const unpubCheck = await anon.rpc('get_published_invitation', { p_slug: slug });
      assert.equal(unpubCheck.data?.length, 0);

      await clientA.from('invitations').update({ status: 'published' }).eq('id', invId);
    });

    let importedGuests = [];
    await test('Importar 3 invitados por CSV en guests', async () => {
      const parsed = parseGuestsCsv('Nombre,Personas\nFamilia Gómez,3\nValeria Cruz,2\nDiego Paz,1');
      assert.equal(parsed.valid.length, 3);
      const ins = await clientA
        .from('guests')
        .insert(parsed.valid.map((g) => ({ invitation_id: invId, ...g })))
        .select();
      assert.ok(!ins.error && ins.data.length === 3, ins.error?.message);
      importedGuests = ins.data;
    });

    await test('Invitados confirman por RPC (con actualización sin duplicar) y el tablero calcula totales', async () => {
      const g1 = importedGuests.find((g) => g.name === 'Familia Gómez');
      const g2 = importedGuests.find((g) => g.name === 'Valeria Cruz');

      // g1 confirma 2 personas y luego actualiza a 3 con el mismo token
      const r1 = await anon.rpc('submit_rsvp', {
        p_slug: slug,
        p_attending: true,
        p_party_size: 2,
        p_guest_token: g1.token,
        p_dietary_restrictions: 'Sin nueces',
        p_message: 'Nos vemos',
      });
      assert.ok(!r1.error, r1.error?.message);

      const r1Upd = await anon.rpc('submit_rsvp', {
        p_slug: slug,
        p_attending: true,
        p_party_size: 3,
        p_guest_token: g1.token,
        p_dietary_restrictions: 'Vegetariano',
        p_message: 'Al final vamos los 3',
      });
      assert.ok(!r1Upd.error && r1Upd.data?.updated === true, r1Upd.error?.message);

      // g2 declina
      const r2 = await anon.rpc('submit_rsvp', {
        p_slug: slug,
        p_attending: false,
        p_party_size: 0,
        p_guest_token: g2.token,
        p_message: 'No podré ir',
      });
      assert.ok(!r2.error, r2.error?.message);

      // Tablero de Organizador A
      const [{ data: rsvps }, { data: guests }] = await Promise.all([
        clientA.from('rsvps').select('*').eq('invitation_id', invId),
        clientA.from('guests').select('*').eq('invitation_id', invId),
      ]);
      const stats = computeRsvpStats(rsvps, guests);
      assert.equal(stats.confirmedCount, 1);
      assert.equal(stats.declinedCount, 1);
      assert.equal(stats.pendingCount, 1);
      assert.equal(stats.totalPeople, 3);
    });

    await test('Aislamiento RLS: Organizador B NO ve invitaciones, invitados ni RSVPs de A', async () => {
      const [bInv, bGuests, bRsvps] = await Promise.all([
        clientB.from('invitations').select('*'),
        clientB.from('guests').select('*'),
        clientB.from('rsvps').select('*'),
      ]);
      assert.equal(bInv.data?.length, 0);
      assert.equal(bGuests.data?.length, 0);
      assert.equal(bRsvps.data?.length, 0);
    });
  } finally {
    // Limpieza de datos temporales
    await clientA.storage.from('invitation-media').remove([storagePath]).catch(() => {});
    try {
      execFileSync('docker', [
        'exec',
        'supabase_db_eventos-y-papel',
        'psql',
        '-U',
        'postgres',
        '-d',
        'postgres',
        '-c',
        `DELETE FROM auth.users WHERE email IN ('${emailA}', '${emailB}');`,
      ]);
    } catch {
      // Ignorar si docker no está disponible en CI
    }
  }
}

console.log(`\nOK: ${passed} pruebas del panel pasaron correctamente.`);
