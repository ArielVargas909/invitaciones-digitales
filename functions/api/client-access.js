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

const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return json({ error: 'origen_no_permitido' }, 403);

  const base = (env.SUPABASE_URL || '').replace(/\/+$/, '');
  const anon = env.SUPABASE_ANON_KEY;
  const service = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !anon || !service) return json({ error: 'servidor_no_configurado' }, 500);

  const bearer = (request.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i);
  if (!bearer) return json({ error: 'no_autenticado' }, 401);
  const userToken = bearer[1].trim();

  // 1) ¿Quién llama?
  const userRes = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: anon, authorization: `Bearer ${userToken}` },
  });
  if (!userRes.ok) return json({ error: 'no_autenticado' }, 401);
  const user = await userRes.json().catch(() => null);
  if (!user?.id) return json({ error: 'no_autenticado' }, 401);

  // 2) ¿Es administrador? (consulta con su propio token, respetando RLS)
  const profRes = await fetch(
    `${base}/rest/v1/organizers?id=eq.${encodeURIComponent(user.id)}&select=is_admin`,
    { headers: { apikey: anon, authorization: `Bearer ${userToken}` } }
  );
  const rows = profRes.ok ? await profRes.json().catch(() => []) : [];
  if (!rows?.[0]?.is_admin) return json({ error: 'solo_administradores' }, 403);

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
    headers: { apikey: service, authorization: `Bearer ${service}`, 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'magiclink', email, data: { full_name: name || null, whatsapp: digits || null } }),
  });
  if (!genRes.ok) return json({ error: 'no_se_pudo_generar' }, 502);
  const gen = await genRes.json().catch(() => null);
  const tokenHash = gen?.hashed_token || gen?.properties?.hashed_token;
  if (!tokenHash) return json({ error: 'respuesta_inesperada' }, 502);

  return json({
    email,
    token_hash: tokenHash,
    link: `${url.origin}/panel?acceso=${encodeURIComponent(tokenHash)}`,
  });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
