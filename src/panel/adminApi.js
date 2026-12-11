import { supabase } from '../lib/supabase';

/** Llama a una función de administrador con la sesión actual. Lanza Error(código) con .status y .detail. */
export async function callAdmin(path, options = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  if (!token) throw new Error('no_autenticado');
  const res = await fetch(path, {
    ...options,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(payload?.error || 'consulta_fallida');
    e.status = res.status;
    e.detail = payload?.detalle || '';
    throw e;
  }
  return payload;
}
