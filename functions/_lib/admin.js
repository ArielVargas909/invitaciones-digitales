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

/** Código aleatorio para el enlace personal reutilizable del cliente (/panel?codigo=...). 32 hex = 128 bits. */
export function newAccessCode() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const ACCESS_CODE_RE = /^[0-9a-f]{32}$/;
export const PLAN_IDS = new Set(['basica', 'interactiva', 'premium']);

/**
 * Devuelve el código de acceso del cliente; si no tiene (o `renew`), crea uno nuevo.
 * También guarda nombre, WhatsApp y plan cuando se envían. Usa la clave de servicio.
 */
export async function ensureAccessCode(ctx, organizerId, { renew = false, name, whatsapp, planId } = {}) {
  const res = await fetch(
    `${ctx.base}/rest/v1/organizers?id=eq.${encodeURIComponent(organizerId)}&select=id,access_code,is_admin`,
    { headers: serviceHeaders(ctx) }
  );
  if (!res.ok) {
    const e = new Error(res.status === 400 ? 'falta_sql_plan' : 'consulta_fallida');
    e.detail = `organizers ${res.status} ${(await res.text().catch(() => '')).slice(0, 160)}`;
    throw e;
  }
  const row = (await res.json())?.[0];
  if (!row) throw new Error('cliente_no_encontrado');
  if (row.is_admin) throw new Error('no_se_da_acceso_a_administrador');

  const patch = {};
  let code = row.access_code;
  if (!code || renew) {
    code = newAccessCode();
    patch.access_code = code;
  }
  if (name) patch.full_name = name;
  if (whatsapp) patch.whatsapp = whatsapp;
  if (planId && PLAN_IDS.has(planId)) patch.plan_id = planId;

  if (Object.keys(patch).length) {
    const up = await fetch(`${ctx.base}/rest/v1/organizers?id=eq.${encodeURIComponent(organizerId)}`, {
      method: 'PATCH',
      headers: serviceHeaders(ctx, { 'content-type': 'application/json', prefer: 'return=minimal' }),
      body: JSON.stringify(patch),
    });
    if (!up.ok) {
      const e = new Error(up.status === 400 ? 'falta_sql_plan' : 'no_se_pudo_guardar');
      e.detail = `organizers ${up.status} ${(await up.text().catch(() => '')).slice(0, 160)}`;
      throw e;
    }
  }
  return code;
}

export const accessLink = (origin, code) => `${origin}/panel?codigo=${code}`;
