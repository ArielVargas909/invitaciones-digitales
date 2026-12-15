/**
 * Cloudflare Pages Function: POST /api/request-invitation  (pública)
 *
 * Guarda una solicitud de invitación hecha desde la landing y avisa por push al administrador.
 * Protecciones: mismo origen, honeypot, validación estricta, y límites por WhatsApp y globales.
 * Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (secreto), VAPID_* (opcionales, para el aviso).
 */
import { json, serviceHeaders } from '../_lib/admin.js';
import { pushConfigured, sendPush } from '../_lib/push.js';

const PACKAGES = new Set(['basica', 'interactiva', 'premium', 'a-medida', '']);
const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export async function onRequestPost(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return json({ error: 'origen_no_permitido' }, 403);

  const base = (env.SUPABASE_URL || '').replace(/\/+$/, '');
  if (!base || !env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'servidor_no_configurado' }, 500);
  const ctx = { base, service: env.SUPABASE_SERVICE_ROLE_KEY };

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'datos_invalidos' }, 400);
  }
  if (clean(body?.website, 50)) return json({ ok: true }); // honeypot: se ignora en silencio

  const name = clean(body?.name, 120);
  const whatsapp = String(body?.whatsapp ?? '').replace(/\D/g, '');
  const eventType = clean(body?.event_type, 80);
  const packageId = clean(body?.package_id, 40).toLowerCase();
  const notes = String(body?.notes ?? '').trim().slice(0, 600);
  const extra = body?.extra_animations === true;

  if (name.length < 2) return json({ error: 'nombre_invalido' }, 400);
  if (whatsapp.length < 8 || whatsapp.length > 15) return json({ error: 'whatsapp_invalido' }, 400);
  if (!PACKAGES.has(packageId)) return json({ error: 'paquete_invalido' }, 400);

  const rest = (path, init = {}) =>
    fetch(`${base}/rest/v1/${path}`, {
      ...init,
      headers: serviceHeaders(ctx, { 'content-type': 'application/json', ...(init.headers || {}) }),
    });

  // Límites anti-spam:
  //  - solo se bloquea un pedido IDÉNTICO (mismo WhatsApp, paquete, tipo de evento y notas) repetido en 10 min
  //    (doble clic o reenvío). Si el cliente cambia de paquete o de evento, es un pedido nuevo y se guarda.
  //  - máx. 5 pedidos por WhatsApp cada 10 min y 40 en total por hora
  const since10 = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const since60 = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const [dupRes, hourRes] = await Promise.all([
    rest(
      `invitation_requests?select=id,package_id,event_type,notes,extra_animations&whatsapp=eq.${whatsapp}&created_at=gte.${encodeURIComponent(since10)}&limit=10`
    ),
    rest(`invitation_requests?select=id&created_at=gte.${encodeURIComponent(since60)}&limit=41`),
  ]);
  if (!dupRes.ok || !hourRes.ok) return json({ error: 'no_se_pudo_guardar' }, 424);
  const recent = await dupRes.json();
  const identical = recent.some(
    (r) => r.package_id === packageId && r.event_type === eventType && r.notes === notes && r.extra_animations === extra
  );
  if (identical) return json({ error: 'solicitud_repetida' }, 429);
  if (recent.length >= 5) return json({ error: 'solicitud_reciente' }, 429);
  if ((await hourRes.json()).length > 40) return json({ error: 'demasiadas_solicitudes' }, 429);

  const ins = await rest('invitation_requests', {
    method: 'POST',
    headers: { prefer: 'return=minimal' },
    body: JSON.stringify({
      name,
      whatsapp,
      event_type: eventType,
      package_id: packageId,
      extra_animations: extra,
      notes,
    }),
  });
  if (!ins.ok) return json({ error: 'no_se_pudo_guardar' }, 424);

  // Aviso push a los dispositivos del administrador (no bloquea la respuesta al cliente)
  if (pushConfigured(env)) {
    const task = (async () => {
      const subsRes = await rest('push_subscriptions?select=id,endpoint&limit=50');
      if (!subsRes.ok) return;
      const subs = await subsRes.json();
      await Promise.all(
        subs.map(async (s) => {
          const r = await sendPush(s.endpoint, env);
          if (r.gone) await rest(`push_subscriptions?id=eq.${s.id}`, { method: 'DELETE' });
        })
      );
    })();
    if (typeof context.waitUntil === 'function') context.waitUntil(task);
    else await task;
  }

  return json({ ok: true });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
