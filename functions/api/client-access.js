/**
 * Cloudflare Pages Function: POST /api/client-access
 *
 * Genera un enlace de acceso personal para un cliente SIN enviar ningún correo,
 * para que el administrador se lo mande por WhatsApp.
 *
 * Seguridad:
 *  - Solo responde si quien llama tiene sesión válida y es administrador (organizers.is_admin).
 *  - Usa la clave de servicio de Supabase solo aquí (secreto de Cloudflare); nunca llega al navegador.
 *  - Devuelve un enlace a NUESTRA página (/panel?acceso=...) que exige un clic para canjearlo,
 *    así las vistas previas de WhatsApp no consumen el enlace de un solo uso.
 *
 * Variables (Cloudflare Pages → Settings → Variables and Secrets):
 *   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (secreto)
 */

import { json, requireAdmin, serviceHeaders } from '../_lib/admin.js';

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

  // Sin correo real, se usa uno interno derivado del WhatsApp (nunca se le escribe a esa dirección).
  const email = rawEmail || `${digits}@wa.eventosypapel.com`;

  // 4) Generar el enlace (no envía correo)
  const genRes = await fetch(`${base}/auth/v1/admin/generate_link`, {
    method: 'POST',
    headers: serviceHeaders(ctx, { 'content-type': 'application/json' }),
    body: JSON.stringify({ type: 'magiclink', email, data: { full_name: name || null, whatsapp: digits || null } }),
  });
  if (!genRes.ok) return json({ error: 'no_se_pudo_generar' }, 424);
  const gen = await genRes.json().catch(() => null);
  const tokenHash = gen?.hashed_token || gen?.properties?.hashed_token;
  if (!tokenHash) return json({ error: 'respuesta_inesperada' }, 424);
  // Con un cliente nuevo Supabase crea la cuenta y el enlace es de tipo "signup", no "magiclink":
  // el panel necesita saberlo para canjearlo (si no, responde "ya se usó o venció").
  const verificationType = String(gen?.verification_type || gen?.properties?.verification_type || 'magiclink');
  const tipo = ['signup', 'magiclink', 'invite', 'email'].includes(verificationType) ? verificationType : 'magiclink';

  return json({
    email,
    token_hash: tokenHash,
    verification_type: tipo,
    link: `${url.origin}/panel?acceso=${encodeURIComponent(tokenHash)}&tipo=${tipo}`,
  });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
