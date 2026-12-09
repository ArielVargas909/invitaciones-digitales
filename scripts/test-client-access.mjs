/**
 * Prueba simulada de functions/api/client-access.js (sin red ni Supabase real).
 * Uso: node scripts/test-client-access.mjs
 */
import assert from 'node:assert/strict';
import { onRequestPost, onRequest } from '../functions/api/client-access.js';

const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'eyJservice.jwt.legacy' };
let calls = [];
let admin = true;
let userOk = true;

globalThis.fetch = async (url, init = {}) => {
  calls.push({ url: String(url), init });
  const u = String(url);
  const res = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
  if (u.endsWith('/auth/v1/user')) return userOk ? res({ id: 'u1' }) : res({}, 401);
  if (u.includes('/rest/v1/organizers')) return res(admin ? [{ is_admin: true }] : [{ is_admin: false }]);
  if (u.endsWith('/auth/v1/admin/generate_link')) return res({ hashed_token: 'HASH123' });
  return res({}, 404);
};

const req = (body, headers = {}) =>
  new Request('https://eventosypapel.com/api/client-access', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer tok', origin: 'https://eventosypapel.com', ...headers },
    body: JSON.stringify(body),
  });

const run = async (name, fn) => { await fn(); console.log(`OK  ${name}`); };

await run('admin genera enlace con correo interno derivado del WhatsApp', async () => {
  calls = [];
  const r = await onRequestPost({ request: req({ name: 'Ana', whatsapp: '+591 7000-0001' }), env });
  const b = await r.json();
  assert.equal(r.status, 200);
  assert.equal(b.email, '59170000001@wa.eventosypapel.com');
  assert.equal(b.link, 'https://eventosypapel.com/panel?acceso=HASH123');
  const gen = calls.find((c) => c.url.endsWith('/admin/generate_link'));
  assert.equal(gen.init.headers.authorization, 'Bearer eyJservice.jwt.legacy');
  assert.equal(JSON.parse(gen.init.body).type, 'magiclink');
  assert.ok(!JSON.stringify(b).includes('eyJservice'), 'no filtra la clave de servicio');
});
await run('clave nueva sb_secret_: va solo en apikey (no es JWT)', async () => {
  calls = [];
  await onRequestPost({ request: req({ whatsapp: '59170000001' }), env: { ...env, SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_abc' } });
  const gen = calls.find((c) => c.url.endsWith('/admin/generate_link'));
  assert.equal(gen.init.headers.apikey, 'sb_secret_abc');
  assert.equal(gen.init.headers.authorization, undefined);
});
await run('usa el correo real si se entrega', async () => {
  const r = await onRequestPost({ request: req({ email: 'Cli@Ejemplo.com' }), env });
  assert.equal((await r.json()).email, 'cli@ejemplo.com');
});
await run('no administrador: 403 y NO genera enlace', async () => {
  admin = false; calls = [];
  const r = await onRequestPost({ request: req({ whatsapp: '59170000001' }), env });
  assert.equal(r.status, 403);
  assert.ok(!calls.some((c) => c.url.endsWith('/admin/generate_link')));
  admin = true;
});
await run('sin token: 401', async () => {
  const r = await onRequestPost({ request: req({ whatsapp: '59170000001' }, { authorization: '' }), env });
  assert.equal(r.status, 401);
});
await run('token inválido: 401', async () => {
  userOk = false;
  const r = await onRequestPost({ request: req({ whatsapp: '59170000001' }), env });
  assert.equal(r.status, 401);
  userOk = true;
});
await run('origen distinto: 403', async () => {
  const r = await onRequestPost({ request: req({ whatsapp: '59170000001' }, { origin: 'https://malo.com' }), env });
  assert.equal(r.status, 403);
});
await run('validaciones de datos', async () => {
  assert.equal((await onRequestPost({ request: req({}), env })).status, 400);
  assert.equal((await onRequestPost({ request: req({ whatsapp: '123' }), env })).status, 400);
  assert.equal((await onRequestPost({ request: req({ email: 'no-es-correo' }), env })).status, 400);
});
await run('sin configuración del servidor: 500', async () => {
  const r = await onRequestPost({ request: req({ whatsapp: '59170000001' }), env: {} });
  assert.equal(r.status, 500);
});
await run('otros métodos: 405', async () => {
  assert.equal((await onRequest()).status, 405);
});
console.log('Todas las pruebas pasaron.');
