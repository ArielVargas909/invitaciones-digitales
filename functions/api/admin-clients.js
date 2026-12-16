/**
 * Cloudflare Pages Function: /api/admin-clients  (solo administradores)
 *
 *  GET  → lista de clientes con cuántas invitaciones y pedidos tienen.
 *  POST → { action: 'access_link', id, renew? } devuelve el enlace personal reutilizable del cliente
 *         (renew: true crea uno nuevo y el anterior deja de funcionar).
 *  POST → { action: 'set_plan', id, plan_id } cambia el plan del cliente (basica | interactiva | premium).
 *  POST → { action: 'delete', id, confirm: 'ELIMINAR' } elimina un cliente:
 *         borra sus archivos (fotos y comprobantes) y su cuenta; la base de datos
 *         elimina en cascada sus invitaciones, invitados, confirmaciones y pedidos.
 *
 * No permite eliminar administradores ni la propia cuenta.
 */
import { json, requireAdmin, serviceHeaders, ensureAccessCode, accessLink, PLAN_IDS } from '../_lib/admin.js';

const BUCKETS = ['invitation-media', 'order-receipts'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function restGet(ctx, path) {
  const res = await fetch(`${ctx.base}/rest/v1/${path}`, { headers: serviceHeaders(ctx) });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const err = new Error('consulta_fallida');
    err.detail = `${path.split('?')[0]} ${res.status} ${text.slice(0, 160)}`;
    throw err;
  }
  return res.json();
}

/** Lista recursivamente todos los archivos bajo un prefijo de un bucket. */
async function listFiles(ctx, bucket, prefix, depth = 0) {
  if (depth > 5) return [];
  const out = [];
  let offset = 0;
  for (;;) {
    const res = await fetch(`${ctx.base}/storage/v1/object/list/${bucket}`, {
      method: 'POST',
      headers: serviceHeaders(ctx, { 'content-type': 'application/json' }),
      body: JSON.stringify({ prefix, limit: 100, offset, sortBy: { column: 'name', order: 'asc' } }),
    });
    if (!res.ok) throw new Error('storage_listado_fallido');
    const items = await res.json();
    if (!Array.isArray(items) || items.length === 0) break;
    for (const it of items) {
      const full = `${prefix}/${it.name}`;
      if (it.id) out.push(full);
      else out.push(...(await listFiles(ctx, bucket, full, depth + 1)));
    }
    if (items.length < 100) break;
    offset += 100;
  }
  return out;
}

async function removeFiles(ctx, bucket, paths) {
  for (let i = 0; i < paths.length; i += 500) {
    const res = await fetch(`${ctx.base}/storage/v1/object/${bucket}`, {
      method: 'DELETE',
      headers: serviceHeaders(ctx, { 'content-type': 'application/json' }),
      body: JSON.stringify({ prefixes: paths.slice(i, i + 500) }),
    });
    if (!res.ok) throw new Error('storage_borrado_fallido');
  }
}

export async function onRequestGet({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (auth.response) return auth.response;
  const { ctx } = auth;
  try {
    const [orgs, invs, orders] = await Promise.all([
      restGet(ctx, 'organizers?select=id,full_name,email,whatsapp,is_admin,created_at,plan_id&order=created_at.desc&limit=500'),
      restGet(ctx, 'invitations?select=organizer_id&limit=5000'),
      restGet(ctx, 'orders?select=organizer_id,status,price_bs&limit=5000'),
    ]);
    const invCount = {};
    for (const i of invs) invCount[i.organizer_id] = (invCount[i.organizer_id] || 0) + 1;
    const ordCount = {};
    const paidBs = {};
    for (const o of orders) {
      ordCount[o.organizer_id] = (ordCount[o.organizer_id] || 0) + 1;
      if (o.status === 'paid') paidBs[o.organizer_id] = (paidBs[o.organizer_id] || 0) + Number(o.price_bs || 0);
    }
    const clients = orgs.map((o) => ({
      id: o.id,
      full_name: o.full_name,
      email: o.email,
      whatsapp: o.whatsapp,
      plan_id: o.plan_id || 'basica',
      is_admin: !!o.is_admin,
      is_self: o.id === ctx.user.id,
      created_at: o.created_at,
      invitations: invCount[o.id] || 0,
      orders: ordCount[o.id] || 0,
      paid_bs: paidBs[o.id] || 0,
    }));
    return json({ clients });
  } catch (err) {
    return json({ error: 'consulta_fallida', detalle: err?.detail || String(err?.message || err) }, 424);
  }
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (auth.response) return auth.response;
  const { ctx } = auth;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'datos_invalidos' }, 400);
  }
  const id = String(body?.id ?? '');
  if (!UUID_RE.test(id)) return json({ error: 'id_invalido' }, 400);

  if (body?.action === 'access_link') {
    try {
      const code = await ensureAccessCode(ctx, id, { renew: body?.renew === true });
      return json({ link: accessLink(new URL(request.url).origin, code) });
    } catch (err) {
      return json({ error: err?.message || 'no_se_pudo_generar', detalle: err?.detail || '' }, 424);
    }
  }

  if (body?.action === 'set_plan') {
    const planId = String(body?.plan_id ?? '');
    if (!PLAN_IDS.has(planId)) return json({ error: 'plan_invalido' }, 400);
    try {
      await ensureAccessCode(ctx, id, { planId });
      return json({ ok: true, plan_id: planId });
    } catch (err) {
      return json({ error: err?.message || 'no_se_pudo_guardar', detalle: err?.detail || '' }, 424);
    }
  }

  if (body?.action !== 'delete') return json({ error: 'accion_invalida' }, 400);
  if (body?.confirm !== 'ELIMINAR') return json({ error: 'falta_confirmacion' }, 400);
  if (id === ctx.user.id) return json({ error: 'no_puedes_eliminarte' }, 400);

  let target;
  try {
    target = (await restGet(ctx, `organizers?id=eq.${id}&select=id,is_admin`))?.[0];
  } catch {
    return json({ error: 'consulta_fallida' }, 424);
  }
  if (!target) return json({ error: 'cliente_no_encontrado' }, 404);
  if (target.is_admin) return json({ error: 'no_se_elimina_administrador' }, 400);

  try {
    // 1) Archivos (si esto falla no se borra la cuenta, para no dejar archivos huérfanos)
    for (const bucket of BUCKETS) {
      const files = await listFiles(ctx, bucket, id);
      if (files.length) await removeFiles(ctx, bucket, files);
    }
    // 2) Cuenta (la base elimina en cascada invitaciones, invitados, confirmaciones y pedidos)
    const del = await fetch(`${ctx.base}/auth/v1/admin/users/${id}`, {
      method: 'DELETE',
      headers: serviceHeaders(ctx),
    });
    if (!del.ok) return json({ error: 'no_se_pudo_eliminar' }, 424);
  } catch {
    return json({ error: 'no_se_pudo_eliminar' }, 424);
  }
  return json({ ok: true });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
