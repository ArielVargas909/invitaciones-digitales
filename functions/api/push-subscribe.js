/**
 * Cloudflare Pages Function: /api/push-subscribe  (solo administradores)
 *   GET  → { configured, public_key }  (para que el navegador se suscriba)
 *   POST → { endpoint, label }  guarda este dispositivo   |   { endpoint, remove:true } lo quita
 */
import { json, requireAdmin, serviceHeaders } from '../_lib/admin.js';
import { pushConfigured } from '../_lib/push.js';

export async function onRequestGet({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (auth.response) return auth.response;
  return json({ configured: pushConfigured(env), public_key: pushConfigured(env) ? env.VAPID_PUBLIC_KEY : null });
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
  const endpoint = String(body?.endpoint ?? '');
  let host;
  try {
    const u = new URL(endpoint);
    if (u.protocol !== 'https:') throw new Error('x');
    host = u.hostname;
  } catch {
    return json({ error: 'endpoint_invalido' }, 400);
  }
  if (endpoint.length > 1000) return json({ error: 'endpoint_invalido' }, 400);

  if (body?.remove === true) {
    await fetch(`${ctx.base}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`, {
      method: 'DELETE',
      headers: serviceHeaders(ctx),
    });
    return json({ ok: true });
  }

  const res = await fetch(`${ctx.base}/rest/v1/push_subscriptions?on_conflict=endpoint`, {
    method: 'POST',
    headers: serviceHeaders(ctx, {
      'content-type': 'application/json',
      prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify({
      user_id: ctx.user.id,
      endpoint,
      label: String(body?.label ?? host).slice(0, 80),
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    return json({ error: 'no_se_pudo_guardar', detalle: `${res.status} ${text.slice(0, 160)}` }, 424);
  }
  return json({ ok: true });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
