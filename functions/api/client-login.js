/**
 * Cloudflare Pages Function: POST /api/client-login  (pública)
 *
 * Canjea el código del enlace personal del cliente (/panel?codigo=...) por un inicio de sesión.
 * El código NO se gasta: el cliente puede volver a entrar con el mismo enlace cuando quiera,
 * desde cualquier celular. Si el administrador genera un enlace nuevo, el anterior deja de servir.
 *
 * Responde { token_hash, type } para que el navegador cree la sesión con supabase.auth.verifyOtp.
 * Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (secreto).
 */
import { json, serviceHeaders, ACCESS_CODE_RE } from '../_lib/admin.js';

export async function onRequestPost({ request, env }) {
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
  const code = String(body?.code ?? '').trim().toLowerCase();
  if (!ACCESS_CODE_RE.test(code)) return json({ error: 'codigo_invalido' }, 400);

  const res = await fetch(`${base}/rest/v1/organizers?access_code=eq.${code}&select=id,email,is_admin&limit=1`, {
    headers: serviceHeaders(ctx),
  });
  if (!res.ok) return json({ error: 'consulta_fallida' }, 424);
  const row = (await res.json())?.[0];
  // Un código de administrador nunca inicia sesión (el administrador entra con correo y contraseña)
  if (!row?.email || row.is_admin) return json({ error: 'codigo_invalido' }, 404);

  const gen = await fetch(`${base}/auth/v1/admin/generate_link`, {
    method: 'POST',
    headers: serviceHeaders(ctx, { 'content-type': 'application/json' }),
    body: JSON.stringify({ type: 'magiclink', email: row.email }),
  });
  if (!gen.ok) return json({ error: 'no_se_pudo_generar' }, 424);
  const data = await gen.json().catch(() => null);
  const tokenHash = data?.hashed_token || data?.properties?.hashed_token;
  if (!tokenHash) return json({ error: 'respuesta_inesperada' }, 424);
  const vt = String(data?.verification_type || data?.properties?.verification_type || 'magiclink');

  return json({ token_hash: tokenHash, type: ['magiclink', 'signup', 'email'].includes(vt) ? vt : 'magiclink' });
}

export const onRequest = () => json({ error: 'metodo_no_permitido' }, 405);
