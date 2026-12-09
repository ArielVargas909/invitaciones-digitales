/**
 * Utilidades compartidas por las funciones de administración (no es una ruta: no exporta onRequest*).
 * Verifica que quien llama tenga sesión válida y sea administrador (organizers.is_admin).
 */

const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };

export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });

/**
 * Devuelve { ctx } si es administrador, o { response } con el error listo para enviar.
 * ctx = { base, anon, service, user }
 */
export async function requireAdmin(request, env) {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return { response: json({ error: 'origen_no_permitido' }, 403) };

  const base = (env.SUPABASE_URL || '').replace(/\/+$/, '');
  const anon = env.SUPABASE_ANON_KEY;
  const service = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !anon || !service) return { response: json({ error: 'servidor_no_configurado' }, 500) };

  const bearer = (request.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i);
  if (!bearer) return { response: json({ error: 'no_autenticado' }, 401) };
  const userToken = bearer[1].trim();

  const userRes = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: anon, authorization: `Bearer ${userToken}` },
  });
  if (!userRes.ok) return { response: json({ error: 'no_autenticado' }, 401) };
  const user = await userRes.json().catch(() => null);
  if (!user?.id) return { response: json({ error: 'no_autenticado' }, 401) };

  const profRes = await fetch(
    `${base}/rest/v1/organizers?id=eq.${encodeURIComponent(user.id)}&select=is_admin`,
    { headers: { apikey: anon, authorization: `Bearer ${userToken}` } }
  );
  const rows = profRes.ok ? await profRes.json().catch(() => []) : [];
  if (!rows?.[0]?.is_admin) return { response: json({ error: 'solo_administradores' }, 403) };

  return { ctx: { base, anon, service, user } };
}

/**
 * Encabezados con la clave de servicio (solo uso interno en el servidor).
 * Las claves nuevas de Supabase (sb_secret_...) NO son JWT y deben ir solo en `apikey`;
 * las claves antiguas (service_role, empiezan con eyJ) también van en Authorization.
 */
export const serviceHeaders = (ctx, extra = {}) => ({
  apikey: ctx.service,
  ...(/^eyJ/.test(ctx.service) ? { authorization: `Bearer ${ctx.service}` } : {}),
  ...extra,
});
