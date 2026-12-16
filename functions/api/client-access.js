/**
 * Cloudflare Pages Function: POST /api/client-access
 *
 * Crea (o reutiliza) la cuenta de un cliente y devuelve su enlace personal REUTILIZABLE
 * (/panel?codigo=...) SIN enviar ningún correo, para que el administrador se lo mande por WhatsApp.
 * El cliente puede entrar con ese enlace todas las veces que quiera y desde cualquier celular
 * (ver /api/client-login). Si el enlace se filtra, el administrador genera uno nuevo y el anterior deja de servir.
 *
 * Datos: { name, whatsapp, email?, plan_id? ('basica' | 'interactiva' | 'premium') }
 *
 * Seguridad:
 *  - Solo responde si quien llama tiene sesión válida y es administrador (organizers.is_admin).
 *  - Usa la clave de servicio de Supabase solo aquí (secreto de Cloudflare); nunca llega al navegador.
 *  - El enlace solo lleva un código aleatorio; la sesión se crea recién al tocar "Entrar a mi panel",
 *    así las vistas previas de WhatsApp no inician sesión.
 *
 * Variables (Cloudflare Pages → Settings → Variables and Secrets):
 *   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (secreto)
 */

import { json, requireAdmin, serviceHeaders, ensureAccessCode, accessLink, PLAN_IDS } from '../_lib/admin.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  const auth = await requireAdmin(request, env);
  if (auth.response) return auth.response;
  const { ctx } = auth;
  const base = ctx.base;

  // 3) Datos del cliente
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'datos_invalidos' }, 400);
  }
  const name = String(body?.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const digits = String(body?.whatsapp ?? '').replace(/\D/g, '');
  const rawEmail = String(body?.email ?? '').trim().toLowerCase();
  if (digits && (digits.length < 8 || digits.length > 15)) return json({ error: 'whatsapp_invalido' }, 400);
  if (rawEmail && (rawEmail.length > 254 || !EMAIL_RE.test(rawEmail))) return json({ error: 'correo_invalido' }, 400);
  if (!digits && !rawEmail) return json({ error: 'falta_contacto' }, 400);
  const planId = String(body?.plan_id ?? '').trim().toLowerCase();
  if (planId && !PLAN_IDS.has(planId)) return json({ error: 'plan_invalido' }, 400);

  // Sin correo real, se usa uno interno derivado del WhatsApp (nunca se le escribe a esa dirección).
  const email = rawEmail || `${digits}@wa.eventosypapel.com`;

  // 4) Generar el enlace (no envía correo)
  const genRes = await fetch(`${base}/auth/v1/admin/generate_link`, {
    method: 'POST',
    headers: serviceHeaders(ctx, { 'content-type': 'application/json' }),
    body: JSON.stringify({ type: 'magiclink', email, data: { full_name: name || null, whatsapp: digits || null } }),
  });
  if (!genRes.ok) {
    const text = await genRes.text().catch(() => '');
    return json({ error: 'no_se_pudo_generar', detalle: `generate_link ${genRes.status} ${text.slice(0, 160)}` }, 424);
  }
  const gen = await genRes.json().catch(() => null);
  let userId = gen?.id || gen?.user?.id || '';
  if (!userId) {
    // Respaldo: buscar la cuenta por correo
    const r = await fetch(`${base}/rest/v1/organizers?email=eq.${encodeURIComponent(email)}&select=id&limit=1`, {
      headers: serviceHeaders(ctx),
    });
    userId = r.ok ? (await r.json())?.[0]?.id || '' : '';
  }
  if (!userId) return json({ error: 'respuesta_inesperada' }, 424);

  let code;
  try {
    code = await ensureAccessCode(ctx, userId, {
      renew: body?.renew === true,
      name: name || undefined,
      whatsapp: digits || undefined,
      planId: planId || undefined,
    });
  } catch (err) {
    return json({ error: err?.message || 'no_se_pudo_guardar', detalle: err?.detail || '' }, 424);
  }

  return json({ email, user_id: userId, link: accessLink(url.origin, code) });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
