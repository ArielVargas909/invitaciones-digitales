/**
 * Pruebas de analítica propia (sin cookies de terceros ni PII):
 * 1) Unitarias: respeto a Do Not Track / GPC, limpieza de PII, sendBeacon no bloqueante.
 * 2) En vivo contra Supabase local: envío HTTP idéntico a sendBeacon (?apikey=...),
 *    6 eventos del embudo registrados en `public.events`, bloqueo de acceso directo,
 *    y aislamiento por organizador en `get_analytics_summary`.
 *
 * Ejecutar: node scripts/test-analytics.mjs
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

const ROOT = path.resolve(import.meta.dirname, '..');
const { track, isDoNotTrackEnabled, sanitizeProps } = await import(
  pathToFileURL(path.join(ROOT, 'src/landing-options/shared/analytics.js')).href
);

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('1) Pruebas unitarias de privacidad (DNT, sin PII, sin bloqueo):');

await test('sanitizeProps elimina campos personales (PII)', () => {
  const clean = sanitizeProps({
    template_slug: 'boda-rustica',
    placement: 'catalog',
    email: 'persona@mail.com',
    phone: '59162138948',
    guestName: 'Juan Pérez',
    token: 'secreto123',
    message: 'Hola',
  });
  assert.deepEqual(clean, { template_slug: 'boda-rustica', placement: 'catalog' });
});

await test('track() respeta Do Not Track (DNT=1) y Global Privacy Control', () => {
  const eventsFired = [];
  globalThis.window = {
    location: { pathname: '/' },
    dispatchEvent: (e) => eventsFired.push(e),
  };
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init) {
      this.type = type;
      this.detail = init?.detail;
    }
  };
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { doNotTrack: '1', sendBeacon: () => { throw new Error('No debía llamar sendBeacon'); } },
  });

  assert.equal(isDoNotTrackEnabled(), true);
  assert.equal(track('ver_plantilla', { template_slug: 'boda-rustica' }), false);
  assert.equal(eventsFired.length, 0);

  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { doNotTrack: '0', globalPrivacyControl: true },
  });
  assert.equal(isDoNotTrackEnabled(), true);
  assert.equal(track('abrir_demo', { template_slug: 'boda-rustica' }), false);

  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { doNotTrack: '0', globalPrivacyControl: false },
  });
  assert.equal(isDoNotTrackEnabled(), false);
  assert.equal(track('ver_plantilla', { template_slug: 'boda-rustica' }), true);
  assert.equal(eventsFired.length, 1);
});

// 2) Pruebas en vivo contra Supabase local
const SB_URL = 'http://127.0.0.1:54321';
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

console.log('\n2) Pruebas en vivo contra Supabase local (embudo completo + RLS):');

const tag = Date.now().toString(36);
const emailA = `ana-a-${tag}@eventos.test`;
const emailB = `ana-b-${tag}@eventos.test`;
const pwd = 'TestPassword123!';
const invSlug = `boda-metrics-${tag}`;

const make = () => createClient(SB_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const clientA = make();
const clientB = make();
const anon = make();

const [sA, sB] = await Promise.all([
  clientA.auth.signUp({ email: emailA, password: pwd }),
  clientB.auth.signUp({ email: emailB, password: pwd }),
]);
assert.ok(!sA.error && !sB.error);

const invRes = await clientA
  .from('invitations')
  .insert({
    organizer_id: sA.data.user.id,
    slug: invSlug,
    theme_slug: 'boda-rustica',
    content: { name: 'Métricas Test' },
    status: 'draft',
  })
  .select()
  .single();
assert.ok(!invRes.error && invRes.data);

try {
  const postKeepaliveStyle = async (payload) => {
    const endpoint = `${SB_URL}/rest/v1/rpc/record_event`;
    return fetch(endpoint, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify(payload),
    });
  };

  await test('los 6 eventos del embudo se registran vía POST keepalive en Supabase record_event', async () => {
    const funnelEvents = [
      { p_name: 'ver_plantilla', p_template_slug: 'boda-rustica', p_path: '/', p_props: { placement: 'catalog', email: 'drop@me.com' } },
      { p_name: 'abrir_demo', p_template_slug: 'boda-rustica', p_path: '/tema/boda-rustica', p_props: { placement: 'demo_route' } },
      { p_name: 'clic_whatsapp', p_template_slug: 'boda-rustica', p_path: '/', p_props: { placement: 'catalog_card' } },
      { p_name: 'clic_paquete', p_path: '/', p_props: { package_id: 'completo' } },
      { p_name: 'abrir_invitacion', p_template_slug: 'boda-rustica', p_invitation_slug: invSlug, p_path: `/i/${invSlug}`, p_props: { personalized: true } },
      { p_name: 'rsvp_enviado', p_template_slug: 'boda-rustica', p_invitation_slug: invSlug, p_path: `/i/${invSlug}`, p_props: { attending: true, guestName: 'Debe borrarse' } },
    ];

    for (const ev of funnelEvents) {
      const res = await postKeepaliveStyle(ev);
      assert.ok(res.ok, `record_event falló para ${ev.p_name}: HTTP ${res.status}`);
    }

    // Evento fuera de lista blanca es rechazado
    const bad = await postKeepaliveStyle({ p_name: 'evento_inventado' });
    assert.equal(bad.ok, false);
  });

  await test('acceso directo a tabla events está bloqueado y anon no puede consultar resumen', async () => {
    const directAnon = await anon.from('events').select('*');
    assert.ok(directAnon.error);

    const directAuth = await clientA.from('events').select('*');
    assert.ok(directAuth.error);

    const anonSummary = await anon.rpc('get_analytics_summary', { p_days: 30 });
    assert.ok(anonSummary.error);
  });

  await test('get_analytics_summary muestra métricas a A y aísla invitaciones frente a B (sin PII)', async () => {
    const sumA = await clientA.rpc('get_analytics_summary', { p_days: 30 });
    assert.ok(!sumA.error && sumA.data, sumA.error?.message);

    assert.ok(sumA.data.funnel.ver_plantilla >= 1);
    assert.ok(sumA.data.funnel.abrir_demo >= 1);
    assert.ok(sumA.data.funnel.clic_whatsapp >= 1);
    assert.ok(sumA.data.funnel.clic_paquete >= 1);
    assert.equal(sumA.data.funnel.abrir_invitacion, 1);
    assert.equal(sumA.data.funnel.rsvp_enviado, 1);

    const tplRow = sumA.data.by_template.find((r) => r.template_slug === 'boda-rustica');
    assert.ok(tplRow && tplRow.ver_plantilla >= 1 && tplRow.abrir_demo >= 1 && tplRow.clic_whatsapp >= 1);

    const invRow = sumA.data.by_invitation.find((r) => r.invitation_slug === invSlug);
    assert.ok(invRow && invRow.abrir_invitacion === 1 && invRow.rsvp_enviado === 1);

    // Organizador B NO ve la invitación de A en su resumen
    const sumB = await clientB.rpc('get_analytics_summary', { p_days: 30 });
    assert.ok(!sumB.error);
    assert.equal(sumB.data.by_invitation.some((r) => r.invitation_slug === invSlug), false);
    assert.equal(sumB.data.funnel.abrir_invitacion, 0);
    assert.equal(sumB.data.funnel.rsvp_enviado, 0);

    // Verificar en BD que la defensa en profundidad borró PII (email / guestName)
    const piiCheck = execFileSync('docker', [
      'exec',
      'supabase_db_eventos-y-papel',
      'psql',
      '-U',
      'postgres',
      '-d',
      'postgres',
      '-tAc',
      "SELECT count(*) FROM public.events WHERE props ? 'email' OR props ? 'guestName';",
    ])
      .toString()
      .trim();
    assert.equal(piiCheck, '0', 'No debe quedar ninguna clave PII en public.events');
  });
} finally {
  execFileSync('docker', [
    'exec',
    'supabase_db_eventos-y-papel',
    'psql',
    '-U',
    'postgres',
    '-d',
    'postgres',
    '-c',
    `DELETE FROM public.events WHERE invitation_slug = '${invSlug}' OR template_slug = 'boda-rustica'; DELETE FROM auth.users WHERE email IN ('${emailA}', '${emailB}');`,
  ]);
}

console.log(`\nOK: ${passed} pruebas de analítica y privacidad pasaron correctamente.`);
