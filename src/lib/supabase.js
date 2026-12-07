import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY?.trim() || '';

/**
 * Indica si las variables públicas de Supabase están configuradas en el entorno.
 * Cuando es false (por ejemplo en compilaciones estáticas sin .env), el catálogo
 * sigue funcionando sin errores.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Cliente público de Supabase (usa únicamente la clave `anon` con RLS).
 * Nunca utilices claves privadas administrativas en el frontend.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

/**
 * Obtiene una única invitación publicada y vigente por su slug exacto (vía RPC).
 */
export async function fetchPublishedInvitation(slug) {
  const client = requireClient();
  const { data, error } = await client.rpc('get_published_invitation', {
    p_slug: slug,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] ?? null : data ?? null;
}

/**
 * Obtiene el pase de un invitado específico usando el slug y su token personal (vía RPC).
 */
export async function fetchGuestPass(slug, token) {
  const client = requireClient();
  const { data, error } = await client.rpc('get_guest_pass', {
    p_slug: slug,
    p_token: token,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] ?? null : data ?? null;
}

/**
 * Envía una confirmación de asistencia (RSVP) a través de la función RPC con
 * validación de cupo y límite de frecuencia en base de datos.
 */
export async function submitRsvp({
  slug,
  attending,
  partySize = 1,
  guestToken = null,
  guestName = null,
  dietaryRestrictions = null,
  message = null,
  honeypot = null,
}) {
  const client = requireClient();
  const { data, error } = await client.rpc('submit_rsvp', {
    p_slug: slug,
    p_attending: attending,
    p_party_size: attending ? partySize : 0,
    p_guest_token: guestToken,
    p_guest_name: guestName,
    p_dietary_restrictions: dietaryRestrictions,
    p_message: message,
    p_honeypot: honeypot,
  });
  if (error) throw error;
  return data;
}
