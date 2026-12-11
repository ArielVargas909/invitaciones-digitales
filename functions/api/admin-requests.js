/**
 * Cloudflare Pages Function: /api/admin-requests  (solo administradores)
 *   GET   → { requests: [...], new_count }
 *   POST  → { id, status } cambia el estado (contacted | done | discarded | new)
 */
import { json, requireAdmin, serviceHeaders } from '../_lib/admin.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUSES = new Set(['new', 'contacted', 'done', 'discarded']);

export async function onRequestGet({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (auth.response) return auth.response;
  const { ctx } = auth;
  const res = await fetch(
    `${ctx.base}/rest/v1/invitation_requests?select=id,created_at,name,whatsapp,event_type,package_id,extra_animations,notes,status&order=created_at.desc&limit=200`,
    { headers: serviceHeaders(ctx) }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    return json({ error: 'consulta_fallida', detalle: `invitation_requests ${res.status} ${text.slice(0, 160)}` }, 424);
  }
  const requests = await res.json();
  return json({ requests, new_count: requests.filter((r) => r.status === 'new').length });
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
  const status = String(body?.status ?? '');
  if (!UUID_RE.test(id)) return json({ error: 'id_invalido' }, 400);
  if (!STATUSES.has(status)) return json({ error: 'estado_invalido' }, 400);
  const res = await fetch(`${ctx.base}/rest/v1/invitation_requests?id=eq.${id}`, {
    method: 'PATCH',
    headers: serviceHeaders(ctx, { 'content-type': 'application/json', prefer: 'return=minimal' }),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) return json({ error: 'no_se_pudo_actualizar' }, 424);
  return json({ ok: true });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
