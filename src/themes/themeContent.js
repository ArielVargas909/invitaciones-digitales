import { createContext, useContext, useMemo } from 'react';

/**
 * Datos de una invitación real (los que se llenan en el panel) para los diseños exclusivos.
 *
 * Los diseños exclusivos (src/themes/*) traen sus textos de demostración en data/config.json.
 * Cuando se muestran como invitación de un cliente (vista previa del panel o /i/:slug),
 * <ExclusiveContentContext.Provider value={content}> les pasa el `content` validado con Zod
 * y `useThemeConfig` traduce esos datos al formato de cada diseño.
 *
 * Sin Provider (las demos del catálogo) todo se ve exactamente igual que antes.
 * Los datos de la demo que el panel no pide (padrinos, wifi, cuentas bancarias, etc.)
 * se vacían para que nunca aparezcan en la invitación de un cliente.
 */
export const ExclusiveContentContext = createContext(null);

/** Tipo de mensaje (postMessage) entre el panel y la página /vista-previa. */
export const PREVIEW_MESSAGE = 'eyp-exclusive-preview';

/** Diseños exclusivos que ya aceptan los datos del panel (deben coincidir con DESIGNS en ExclusiveInvitation.jsx). */
export const EDITABLE_EXCLUSIVE_IDS = new Set([
  'boda-botanica',
  'boda-cortina',
  'quince-magico',
  'quince-gala',
  'graduacion-academic',
  'cumpleanos-fiesta',
  'corporativo-ejecutivo',
  'boda-marfil',
  'graduacion-secundaria',
  'navidad',
  'navidad-esfera',
  'cumpleanos-party',
]);

const DATE_FMT = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'long', year: 'numeric' });
const TIME_FMT = new Intl.DateTimeFormat('es-BO', { hour: '2-digit', minute: '2-digit', hour12: false });

function mapsFallback(loc) {
  return `https://maps.google.com/?q=${encodeURIComponent(`${loc.name} ${loc.address || ''}`.trim())}`;
}

function clientLocations(c) {
  return (c.locations || []).map((loc) => ({
    name: loc.name,
    address: loc.address || '',
    time: loc.time || '',
    mapsUrl: loc.mapsUrl || mapsFallback(loc),
  }));
}

/** Cronograma del cliente tal cual: vacío si no cargó ninguno (nunca se arma con el lugar). */
function clientTimeline(c) {
  return (c.timeline || []).map((item) => ({ ...item, time: item.time || '', description: item.description || '' }));
}

/** "Sofía & Mateo" / "Sofía y Mateo" → ['Sofía', 'Mateo']; un solo nombre → ['Sofía', ''] */
function splitCouple(name = '') {
  const parts = name.split(/\s+(?:&|y)\s+/i);
  if (parts.length >= 2) return [parts[0].trim(), parts.slice(1).join(' & ').trim()];
  return [name.trim(), ''];
}

/** Formato común: academic, birthday-party, christmas, christmas-globe, corporate, gala, highschool-grad y botanical. */
function adaptCommon(base, c, { keepType = false } = {}) {
  const event = base.event || {};
  const name = c.name ?? event.title ?? '';
  const hashtag = c.logistics?.hashtag || '';
  const wifi = c.logistics?.wifi || '';
  const nextEvent = {
    ...event,
    // Botánica y Cortina usan el tipo como sustantivo ("Nuestra celebración de boda"): ahí se conserva
    type: keepType ? event.type : c.kicker ?? event.type,
    title: name,
    date: c.date ?? event.date,
    message: c.message ?? '',
    hashtag,
  };
  // Campos propios de algunos diseños: se llenan con datos del panel o se vacían
  if ('name' in event) nextEvent.name = name;
  if ('graduate' in event) {
    // Graduación: el título grande es la promoción (si la cargó) y el nombre va como graduado(a)
    nextEvent.graduate = name;
    nextEvent.title = c.institution?.promo || '';
  }
  if ('subtitle' in event) nextEvent.subtitle = c.sub ?? '';
  // Navidad muestra "Te invita la {host}": el panel no pide anfitrión, así que se oculta
  if ('host' in event) nextEvent.host = '';
  if ('theme' in event) nextEvent.theme = c.sub ?? '';
  if ('motto' in event) nextEvent.motto = c.sub ?? '';
  if ('school' in event) nextEvent.school = c.institution?.school || '';
  if ('age' in event) nextEvent.age = '';

  const next = {
    ...base,
    event: nextEvent,
    locations: clientLocations(c),
    timeline: clientTimeline(c),
    // undefined (no {} vacío): así los diseños ocultan la tarjeta "Entretenimiento"
    entertainment: c.music?.length || c.games?.length ? { music: c.music ?? [], games: c.games ?? [] } : undefined,
    honorees: c.honorees ?? [],
    gallery: c.gallery ?? [],
    logistics: {
      // Los diseños que no tienen campo de vestimenta la muestran como una indicación más
      rules: [
        ...(c.logistics?.dress && !('dressCode' in (base.logistics || {})) ? [`Código de vestimenta: ${c.logistics.dress}`] : []),
        ...(c.logistics?.rules ?? []),
      ],
      ...(c.logistics?.dress ? { dressCode: c.logistics.dress } : {}),
    },
    protocol: { gifts: c.logistics?.gifts || '', accommodations: c.logistics?.parking || '' },
    extras: hashtag || wifi ? { hashtag, wifi } : null,
  };
  if (base.intro) next.intro = { ...base.intro, ...c.intro };
  if (base.rsvp) next.rsvp = { ...base.rsvp, whatsapp: c.rsvp?.whatsapp || '', message: c.rsvp?.message || '', mode: c.rsvp?.mode || 'saved' };
  if (base.music) next.music = { ...base.music, src: c.musicUrl || '' };
  return next;
}

/** Formato de Boda Marfil (wedding): novios, padres y cuenta de regalos. */
function adaptWedding(base, c) {
  const event = base.event || {};
  const [bride, groom] = c.name ? splitCouple(c.name) : [event.bride, event.groom];
  const date = c.date ? new Date(c.date) : null;
  const validDate = date && !Number.isNaN(date.getTime());
  return {
    ...base,
    event: {
      ...event,
      type: c.kicker ?? event.type,
      subtitle: c.sub ?? '',
      bride,
      groom,
      connector: groom ? '&' : '',
      date: c.date ?? event.date,
      displayDate: validDate ? DATE_FMT.format(date) : event.displayDate,
      displayTime: validDate ? `${TIME_FMT.format(date)} HRS` : event.displayTime,
      city: c.locations?.[0]?.address || '',
      hashtag: c.logistics?.hashtag || '',
      message: c.message ?? '',
    },
    parents: { brideParents: [], groomParents: [], godparents: c.honorees ?? [] },
    // Sin datos bancarios: el panel solo pide un texto de regalos; parqueo y wifi van como notas
    giftRegistry: c.logistics?.gifts ? { title: 'Regalos', description: c.logistics.gifts } : null,
    notes: [
      c.logistics?.parking && `Parqueo: ${c.logistics.parking}`,
      c.logistics?.wifi && `Wifi: ${c.logistics.wifi}`,
    ].filter(Boolean),
    gallery: (c.gallery ?? []).map((url) => ({ url, caption: '' })),
    itinerary: clientTimeline(c).map((t) => ({
      time: t.time,
      title: t.activity,
      subtitle: '',
      description: t.description || '',
    })),
    locations: clientLocations(c),
  };
}

const ADAPTERS = {
  common: adaptCommon,
  botanical: (base, c) => adaptCommon(base, c, { keepType: true }),
  wedding: adaptWedding,
};

/** Traduce el contenido del panel al formato de un diseño (sin React; se usa en pruebas). */
export function adaptThemeConfig(baseConfig, content, kind = 'common') {
  if (!content || !baseConfig) return baseConfig;
  return (ADAPTERS[kind] || adaptCommon)(baseConfig, content);
}

/**
 * Devuelve la configuración del diseño: la de la demo o, si hay una invitación real
 * en el contexto, la misma estructura con los datos del cliente.
 */
export function useThemeConfig(baseConfig, kind = 'common') {
  const content = useContext(ExclusiveContentContext);
  return useMemo(() => {
    return adaptThemeConfig(baseConfig, content, kind);
  }, [baseConfig, content, kind]);
}

/**
 * Título de una sección según los datos que existen: une solo las partes con contenido.
 * joinTitle(' & ', [fotos, 'Galería'], [padrinos, 'Padrinos de Honor'])
 *   → 'Galería & Padrinos de Honor' | 'Galería' | 'Padrinos de Honor'
 * Si ninguna parte tiene datos (o en la demo, donde están todas) queda el título completo.
 */
export function joinTitle(separator, ...parts) {
  const shown = parts.filter(([has]) => has);
  return (shown.length ? shown : parts).map(([, text]) => text).join(separator);
}

/** Datos de logística (vestimenta, indicaciones, hashtag) y de protocolo (regalos, hospedaje). */
export function logisticsParts(cfg) {
  const { logistics, protocol, extras } = cfg || {};
  return {
    hasLogistics: Boolean(logistics?.dressCode || logistics?.rules?.length || extras?.hashtag || extras?.wifi),
    hasProtocol: Boolean(protocol?.gifts || protocol?.accommodations),
  };
}

/** ¿La sección tiene algo que mostrar? (formato común y el de Boda Marfil) */
export function sectionHasData(cfg, key) {
  if (!cfg) return true;
  switch (key) {
    case 'logistics':
      return Boolean(
        cfg.logistics?.rules?.length ||
          cfg.logistics?.dressCode ||
          cfg.protocol?.gifts ||
          cfg.protocol?.accommodations ||
          cfg.extras?.hashtag ||
          cfg.extras?.wifi
      );
    case 'gallery':
      return Boolean(cfg.gallery?.length || cfg.honorees?.length);
    case 'itinerary':
      return Boolean(
        cfg.timeline?.length || cfg.itinerary?.length || cfg.entertainment?.music?.length || cfg.entertainment?.games?.length
      );
    case 'location':
      return Boolean(cfg.locations?.length);
    default:
      return true;
  }
}

/**
 * Secciones (diapositivas) que se muestran: en la invitación de un cliente se omiten las que
 * quedaron sin datos, para no mostrar solo un título. En las demos se muestran todas.
 * - `keys`: nombre de cada sección, en el mismo orden que `all` ('hero', 'logistics', 'gallery'...).
 * - `keep`: secciones que se muestran siempre (por ejemplo, las que traen un juego o el formulario).
 */
export function useClientSlides(all, keys, cfg, keep = NO_KEEP) {
  const content = useContext(ExclusiveContentContext);
  return useMemo(() => {
    if (!content) return all;
    const visible = all.filter((_, i) => keys[i] === 'hero' || keep.includes(keys[i]) || sectionHasData(cfg, keys[i]));
    return visible.length ? visible : all;
  }, [all, keys, cfg, keep, content]);
}
const NO_KEEP = [];

/** En /i/:slug: { slug, guestPass } para que la confirmación de asistencia se guarde de verdad. */
export const ExclusiveLiveContext = createContext({ slug: null, guestPass: null });

export function useExclusiveLive() {
  return useContext(ExclusiveLiveContext);
}
