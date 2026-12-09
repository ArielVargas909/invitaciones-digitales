/**
 * Prueba simulada de functions/api/admin-clients.js (sin red ni Supabase real).
 * Uso: node scripts/test-admin-clients.mjs
 */
import assert from 'node:assert/strict';
import { onRequestGet, onRequestPost } from '../functions/api/admin-clients.js';

const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'service' };
const ADMIN = '11111111-1111-4111-8111-111111111111';
const CLIENT = '22222222-2222-4222-8222-222222222222';
const OTHER_ADMIN = '33333333-3333-4333-8333-333333333333';
let calls = [];
let callerIsAdmin = true;
let storageFails = false;

globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  calls.push({ url: u, method: init.method || 'GET' });
  const res = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
  if (u.endsWith('/auth/v1/user')) return res({ id: ADMIN });
  if (u.includes('/rest/v1/organizers?id=eq.' + ADMIN)) return res([{ is_admin: callerIsAdmin }]);
  if (u.includes(`/rest/v1/organizers?id=eq.${CLIENT}`)) return res([{ id: CLIENT, is_admin: false }]);
  if (u.includes(`/rest/v1/organizers?id=eq.${OTHER_ADMIN}`)) return res([{ id: OTHER_ADMIN, is_admin: true }]);
  if (u.includes('/rest/v1/organizers?select')) return res([{ id: CLIENT, full_name: 'Ana', email: 'a@x.com', whatsapp: null, is_admin: false, created_at: '2026-12-01' }, { id: ADMIN, email: 'adm@x.com', is_admin: true }]);
  if (u.includes('/rest/v1/invitations')) return res([{ organizer_id: CLIENT }, { organizer_id: CLIENT }]);
  if (u.includes('/rest/v1/orders')) return res([{ organizer_id: CLIENT, status: 'paid', price_bs: 199 }, { organizer_id: CLIENT, status: 'pending', price_bs: 99 }]);
  if (u.includes('/storage/v1/object/list/')) {
    if (storageFails) return res({}, 500);
    if (u.includes('invitation-media') && init.body.includes(`"prefix":"${CLIENT}"`)) return res([{ name: 'inv1', id: null }]);
    if (init.body.includes(`"prefix":"${CLIENT}/inv1"`)) return res([{ name: 'foto.webp', id: 'f1' }]);
    return res([]);
  }
  if (u.includes('/storage/v1/object/') && init.method === 'DELETE') return res({});
  if (u.includes('/auth/v1/admin/users/') && init.method === 'DELETE') return res({});
  return res({}, 404);
};

const req = (method, body, headers = {}) =>
  new Request('https://eventosypapel.com/api/admin-clients', {
    method,
    headers: { 'content-type': 'application/json', authorization: 'Bearer tok', origin: 'https://eventosypapel.com', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
const run = async (name, fn) => { await fn(); console.log(`OK  ${name}`); };

await run('lista clientes con conteos y marca de admin/propia', async () => {
  const r = await onRequestGet({ request: req('GET'), env });
  const { clients } = await r.json();
  const ana = clients.find((c) => c.id === CLIENT);
  assert.equal(r.status, 200);
  assert.deepEqual([ana.invitations, ana.orders, ana.paid_bs], [2, 2, 199]);
  assert.equal(clients.find((c) => c.id === ADMIN).is_self, true);
});
await run('eliminar: borra archivos y luego la cuenta', async () => {
  calls = [];
  const r = await onRequestPost({ request: req('POST', { action: 'delete', id: CLIENT, confirm: 'ELIMINAR' }), env });
  assert.equal(r.status, 200);
  const del = calls.findIndex((c) => c.method === 'DELETE' && c.url.includes('/storage/v1/object/invitation-media'));
  const usr = calls.findIndex((c) => c.method === 'DELETE' && c.url.includes(`/auth/v1/admin/users/${CLIENT}`));
  assert.ok(del >= 0 && usr > del, 'archivos antes que la cuenta');
});
await run('sin confirmación escrita: 400 y no borra', async () => {
  calls = [];
  const r = await onRequestPost({ request: req('POST', { action: 'delete', id: CLIENT, confirm: 'eliminar' }), env });
  assert.equal(r.status, 400);
  assert.ok(!calls.some((c) => c.method === 'DELETE'));
});
await run('no se elimina a sí mismo', async () => {
  const r = await onRequestPost({ request: req('POST', { action: 'delete', id: ADMIN, confirm: 'ELIMINAR' }), env });
  assert.equal(r.status, 400);
});
await run('no se elimina a otro administrador', async () => {
  calls = [];
  const r = await onRequestPost({ request: req('POST', { action: 'delete', id: OTHER_ADMIN, confirm: 'ELIMINAR' }), env });
  assert.equal(r.status, 400);
  assert.ok(!calls.some((c) => c.method === 'DELETE'));
});
await run('no administrador: 403 en lista y borrado', async () => {
  callerIsAdmin = false; calls = [];
  assert.equal((await onRequestGet({ request: req('GET'), env })).status, 403);
  assert.equal((await onRequestPost({ request: req('POST', { action: 'delete', id: CLIENT, confirm: 'ELIMINAR' }), env })).status, 403);
  assert.ok(!calls.some((c) => c.method === 'DELETE'));
  callerIsAdmin = true;
});
await run('si falla el borrado de archivos, NO se borra la cuenta', async () => {
  storageFails = true; calls = [];
  const r = await onRequestPost({ request: req('POST', { action: 'delete', id: CLIENT, confirm: 'ELIMINAR' }), env });
  assert.equal(r.status, 502);
  assert.ok(!calls.some((c) => c.url.includes('/auth/v1/admin/users/')));
  storageFails = false;
});
await run('id inválido: 400', async () => {
  assert.equal((await onRequestPost({ request: req('POST', { action: 'delete', id: 'abc', confirm: 'ELIMINAR' }), env })).status, 400);
});
console.log('Todas las pruebas pasaron.');
