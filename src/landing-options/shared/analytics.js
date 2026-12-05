/**
 * Analítica propia sin cookies de terceros ni datos personales (PII).
 *
 * - Respeta Do Not Track (DNT) y Global Privacy Control (GPC).
 * - Envía eventos a Supabase (`public.record_event`) con `navigator.sendBeacon`
 *   (y respaldo `fetch(..., { keepalive: true })`) sin bloquear la interfaz ni
 *   ensuciar la consola si falla la red.
 * - Compatible opcionalmente con Plausible o Umami si están cargados en la página.
 */

export const TRACKED_EVENTS = new Set([
  'ver_plantilla',
  'abrir_demo',
  'clic_whatsapp',
  'clic_paquete',
  'abrir_invitacion',
  'rsvp_enviado',
]);

const BLOCKED_PII_KEYS = new Set([
  'email',
  'phone',
  'whatsapp',
  'guestName',
  'guest_name',
  'name',
  'token',
  'guest_token',
  'ip',
  'message',
]);

const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '') || '';
const SUPABASE_ANON_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY?.trim() || '';
const BEACON_ENDPOINT = import.meta.env?.VITE_ANALYTICS_BEACON_URL?.trim() || '';

export function isDoNotTrackEnabled() {
  if (typeof navigator !== 'undefined') {
    if (
      navigator.doNotTrack === '1' ||
      navigator.doNotTrack === 'yes' ||
      navigator.msDoNotTrack === '1' ||
      navigator.globalPrivacyControl === true
    ) {
      return true;
    }
  }
  if (typeof window !== 'undefined' && (window.doNotTrack === '1' || window.doNotTrack === 'yes')) {
    return true;
  }
  return false;
}

export function sanitizeProps(props = {}) {
  const clean = {};
  if (!props || typeof props !== 'object') return clean;
  for (const [k, v] of Object.entries(props)) {
    if (BLOCKED_PII_KEYS.has(k) || v === undefined || v === null) continue;
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      clean[k] = typeof v === 'string' ? v.slice(0, 120) : v;
    }
  }
  return clean;
}

function dispatchToBackend(payload) {
  const body = JSON.stringify(payload);

  // 1) Si existe un endpoint propio sin cabeceras personalizadas, usar navigator.sendBeacon
  if (BEACON_ENDPOINT) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function' && typeof Blob !== 'undefined') {
        if (navigator.sendBeacon(BEACON_ENDPOINT, new Blob([body], { type: 'application/json' }))) {
          return true;
        }
      }
    } catch {
      // Continuar sin bloquear
    }
  }

  // 2) Envío directo no bloqueante (keepalive) a Supabase RPC `record_event`
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return false;
  const endpoint = `${SUPABASE_URL}/rest/v1/rpc/record_event`;

  try {
    if (typeof fetch === 'function') {
      fetch(endpoint, {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body,
      }).catch(() => {});
      return true;
    }
  } catch {
    // Nunca bloquear la interfaz ni ensuciar la consola
  }
  return false;
}

/**
 * Registra un evento de analítica anónimo.
 * Eventos oficiales: ver_plantilla, abrir_demo, clic_whatsapp, clic_paquete, abrir_invitacion, rsvp_enviado.
 */
export function track(eventName, props = {}) {
  if (typeof window === 'undefined' || !eventName || isDoNotTrackEnabled()) {
    return false;
  }

  const cleanProps = sanitizeProps(props);
  const templateSlug =
    typeof props?.template_slug === 'string'
      ? props.template_slug
      : typeof props?.templateId === 'string'
        ? props.templateId
        : null;
  const invitationSlug =
    typeof props?.invitation_slug === 'string' ? props.invitation_slug : null;
  const currentPath = window.location?.pathname || '/';

  try {
    // Proveedores cookieless opcionales (Plausible / Umami)
    if (typeof window.plausible === 'function') {
      window.plausible(eventName, { props: cleanProps });
    }
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(eventName, cleanProps);
    }

    // Persistencia en tabla `public.events` de Supabase (solo eventos del embudo)
    if (TRACKED_EVENTS.has(eventName)) {
      dispatchToBackend({
        p_name: eventName,
        p_template_slug: templateSlug,
        p_invitation_slug: invitationSlug,
        p_path: currentPath,
        p_props: cleanProps,
      });
    }

    window.dispatchEvent(
      new CustomEvent('eyp:track', {
        detail: { event: eventName, props: cleanProps, ts: Date.now() },
      })
    );
    return true;
  } catch {
    return false;
  }
}
