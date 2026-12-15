/**
 * Prueba simulada de solicitudes de invitación y avisos push (sin red ni Supabase real).
 * Uso: node scripts/test-requests.mjs
 */
import assert from 'node:assert/strict';
import { generateKeyPairSync, verify } from 'node:crypto';
import { onRequestPost as requestInvitation } from '../functions/api/request-invitation.js';
import { onRequestGet as listRequests, onRequestPost as updateRequest } from '../functions/api/admin-requests.js';
import { onRequestGet as pushCfg, onRequestPost as pushSave } from '../functions/api/push-subscribe.js';
import { vapidHeader, b64uToBytes } from '../functions/_lib/push.js';

// Claves VAPID de prueba
const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pj = publicKey.export({ format: 'jwk' });
const VAPID_PUBLIC = Buffer.concat([Buffer.from([4]), Buffer.from(pj.x, 'base64url'), Buffer.from(pj.y, 'base64url')]).toString('base64url');
const VAPID_PRIVATE = privateKey.export({ format: 'jwk' }).d;

const base = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'service' };
const env = { ...base, VAPID_PUBLIC_KEY: VAPID_PUBLIC, VAPID_PRIVATE_KEY: VAPID_PRIVATE };
const ADMIN = '11111111-1111-4111-8111-111111111111';
const REQ_ID = '44444444-4444-4444-8444-444444444444';
let calls = [];
let recentDup = false;
let recentRows = []; // pedidos del mismo WhatsApp en los últimos 10 min
let hourCount = 0;
let pushStatus = 201;

globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  calls.push({ url: u, method: init.method || 'GET', body: init.body, headers: init.headers });
  const res = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
  if (u.endsWith('/auth/v1/user')) return res({ id: ADMIN });
  if (u.includes('/rest/v1/organizers?id=eq.' + ADMIN)) return res([{ is_admin: true }]);
  if (u.includes('/rest/v1/invitation_requests?select=id,package_id,event_type,notes,extra_animations&whatsapp=eq.')) {
    const same = { id: 'x', package_id: 'interactiva', event_type: 'Boda', notes: 'hola', extra_animations: true };
    return res(recentDup ? [same] : recentRows);
  }
  if (u.includes('/rest/v1/invitation_requests?select=id&created_at')) return res(Array.from({ length: hourCount }, (_, i) => ({ id: i })));
  if (u.includes('/rest/v1/invitation_requests?select=id,created_at')) return res([{ id: REQ_ID, status: 'new' }, { id: 'b', status: 'done' }]);
  if (u.includes('/rest/v1/invitation_requests') && init.method === 'POST') return new Response(null, { status: 201 });
  if (u.includes('/rest/v1/invitation_requests') && init.method === 'PATCH') return new Response(null, { status: 204 });
  if (u.includes('/rest/v1/push_subscriptions?select=id,endpoint')) return res([{ id: 's1', endpoint: 'https://push.example.com/abc' }, { id: 's2', endpoint: 'https://push.example.com/old' }]);
  if (u.includes('/rest/v1/push_subscriptions') && init.method === 'DELETE') return new Response(null, { status: 204 });
  if (u.includes('/rest/v1/push_subscriptions') && init.method === 'POST') return new Response(null, { status: 201 });
  if (u.startsWith('https://push.example.com/')) return new Response(null, { status: u.endsWith('/old') ? 410 : pushStatus });
  return res({}, 404);
};

const pub = (body, headers = {}) =>
  new Request('https://eventosypapel.com/api/request-invitation', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://eventosypapel.com', ...headers },
    body: JSON.stringify(body),
  });
const adm = (method, body) =>
  new Request('https://eventosypapel.com/api/x', {
    method,
    headers: { 'content-type': 'application/json', authorization: 'Bearer tok', origin: 'https://eventosypapel.com' },
    body: body ? JSON.stringify(body) : undefined,
  });
const good = { name: 'Ana Pérez', whatsapp: '+591 6213-8948', event_type: 'Boda', package_id: 'interactiva', extra_animations: true, notes: 'hola' };
const pending = [];
const ctxOf = (request, e = env) => ({ request, env: e, waitUntil: (p) => pending.push(p) });
const run = async (name, fn) => { await fn(); console.log(`OK  ${name}`); };

await run('solicitud válida: guarda, normaliza WhatsApp y avisa por push (y limpia suscripciones vencidas)', async () => {
  calls = [];
  const r = await requestInvitation(ctxOf(pub(good)));
  await Promise.all(pending.splice(0));
  assert.equal(r.status, 200);
  const ins = calls.find((c) => c.method === 'POST' && c.url.endsWith('/rest/v1/invitation_requests'));
  const saved = JSON.parse(ins.body);
  assert.equal(saved.whatsapp, '59162138948');
  assert.equal(saved.extra_animations, true);
  assert.ok(calls.some((c) => c.url === 'https://push.example.com/abc' && String(c.headers.authorization).startsWith('vapid t=')));
  assert.ok(calls.some((c) => c.method === 'DELETE' && c.url.includes('push_subscriptions?id=eq.s2')), 'borra suscripción 410');
});
await run('sin VAPID configurado igual guarda la solicitud (sin push)', async () => {
  calls = [];
  const r = await requestInvitation(ctxOf(pub(good), base));
  assert.equal(r.status, 200);
  assert.ok(!calls.some((c) => c.url.startsWith('https://push.example.com')));
});
await run('rechaza datos inválidos', async () => {
  for (const bad of [{ ...good, name: 'A' }, { ...good, whatsapp: '123' }, { ...good, package_id: 'hack' }]) {
    const r = await requestInvitation(ctxOf(pub(bad)));
    assert.equal(r.status, 400);
  }
});
await run('honeypot se ignora sin guardar', async () => {
  calls = [];
  const r = await requestInvitation(ctxOf(pub({ ...good, website: 'http://spam' })));
  assert.equal(r.status, 200);
  assert.ok(!calls.some((c) => c.method === 'POST'));
});
await run('límites: pedido idéntico repetido, 5 por WhatsApp en 10 min y exceso por hora', async () => {
  recentDup = true;
  assert.equal((await requestInvitation(ctxOf(pub(good)))).status, 429);
  // Mismo WhatsApp pero otro paquete: es un pedido nuevo y se guarda
  assert.equal((await requestInvitation(ctxOf(pub({ ...good, package_id: 'premium' })))).status, 200);
  recentDup = false;
  recentRows = Array.from({ length: 5 }, (_, i) => ({ id: i, package_id: 'basica', event_type: 'Otro', notes: '', extra_animations: false }));
  assert.equal((await requestInvitation(ctxOf(pub(good)))).status, 429);
  recentRows = []; hourCount = 41;
  assert.equal((await requestInvitation(ctxOf(pub(good)))).status, 429);
  hourCount = 0;
});
await run('origen distinto se rechaza', async () => {
  const r = await requestInvitation(ctxOf(pub(good, { origin: 'https://evil.com' })));
  assert.equal(r.status, 403);
});
await run('admin: lista con contador de nuevas y cambia estado', async () => {
  const r = await listRequests(ctxOf(adm('GET')));
  const j = await r.json();
  assert.equal(j.new_count, 1);
  assert.equal((await updateRequest(ctxOf(adm('POST', { id: REQ_ID, status: 'contacted' })))).status, 200);
  assert.equal((await updateRequest(ctxOf(adm('POST', { id: 'no', status: 'contacted' })))).status, 400);
  assert.equal((await updateRequest(ctxOf(adm('POST', { id: REQ_ID, status: 'hack' })))).status, 400);
});
await run('push-subscribe: devuelve clave pública y guarda/quita dispositivos', async () => {
  const cfg = await (await pushCfg(ctxOf(adm('GET')))).json();
  assert.equal(cfg.configured, true);
  assert.equal(cfg.public_key, VAPID_PUBLIC);
  assert.equal((await pushSave(ctxOf(adm('POST', { endpoint: 'https://push.example.com/abc' })))).status, 200);
  assert.equal((await pushSave(ctxOf(adm('POST', { endpoint: 'http://inseguro.com/x' })))).status, 400);
  assert.equal((await pushSave(ctxOf(adm('POST', { endpoint: 'https://push.example.com/abc', remove: true })))).status, 200);
});
await run('firma VAPID válida (ES256 verificable con la clave pública)', async () => {
  const h = await vapidHeader('https://fcm.googleapis.com/fcm/send/xyz', env);
  const m = h.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/);
  assert.ok(m, 'formato');
  const claims = JSON.parse(Buffer.from(m[2], 'base64url'));
  assert.equal(claims.aud, 'https://fcm.googleapis.com');
  assert.ok(claims.exp > Date.now() / 1000);
  const ok = verify('sha256', Buffer.from(`${m[1]}.${m[2]}`), { key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(m[3], 'base64url'));
  assert.equal(ok, true);
  assert.equal(b64uToBytes(m[4]).length, 65);
});
console.log('Todas las pruebas pasaron.');
