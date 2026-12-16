/**
 * Cloudflare Pages Function: POST /api/payment-request  (cliente con sesión)
 *
 * El cliente tocó "Pedir el pago": el pedido ya se guardó en la tabla orders (estado pending).
 * Esta función solo avisa por push a los dispositivos del administrador para que lo contacte
 * por WhatsApp y le pase el QR. No guarda nada ni cambia estados.
 * Variables: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, VAPID_* (opcionales).
 */
import { json, serviceHeaders } from '../_lib/admin.js';
import { pushConfigured, sendPush } from '../_lib/push.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return json({ error: 'origen_no_permitido' }, 403);

  const base = (env.SUPABASE_URL || '').replace(/\/+$/, '');
  if (!base || !env.SUPABASE_ANON_KEY || !env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'servidor_no_configurado' }, 500);
  const ctx = { base, service: env.SUPABASE_SERVICE_ROLE_KEY };

  const bearer = (request.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i);
  if (!bearer) return json({ error: 'no_autenticado' }, 401);
  const userRes = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_ANON_KEY, authorization: `Bearer ${bearer[1].trim()}` },
  });
  if (!userRes.ok) return json({ error: 'no_autenticado' }, 401);

  if (!pushConfigured(env)) return json({ ok: true, push: false });

  const task = (async () => {
    const subsRes = await fetch(`${base}/rest/v1/push_subscriptions?select=id,endpoint&limit=50`, { headers: serviceHeaders(ctx) });
    if (!subsRes.ok) return;
    const subs = await subsRes.json();
    await Promise.all(
      subs.map(async (s) => {
        const r = await sendPush(s.endpoint, env);
        if (r.gone) {
          await fetch(`${base}/rest/v1/push_subscriptions?id=eq.${s.id}`, { method: 'DELETE', headers: serviceHeaders(ctx) });
        }
      })
    );
  })();
  if (typeof context.waitUntil === 'function') context.waitUntil(task);
  else await task;
  return json({ ok: true, push: true });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
