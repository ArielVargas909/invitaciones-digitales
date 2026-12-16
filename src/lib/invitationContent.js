import { z } from 'zod';
import { FONT_IDS, fontById } from './fontStyles';

const safeHttpUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      try {
        const u = new URL(val);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'La URL debe usar protocolo http:// o https://' }
  );

const safeMediaUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (val.startsWith('/') && !val.startsWith('//')) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'URL de recurso no permitida' }
  );

const isoDateString = z
  .string()
  .trim()
  .min(4)
  .max(64)
  .refine((val) => !Number.isNaN(new Date(val).getTime()), {
    message: 'Fecha inválida',
  });

const locationSchema = z.object({
  name: z.string().trim().min(1).max(140),
  address: z.string().trim().max(240).default(''),
  time: z.string().trim().max(80).default(''),
  mapsUrl: safeHttpUrl.optional(),
});

const timelineItemSchema = z.object({
  // Hora opcional: una actividad sin hora se muestra solo con su nombre
  time: z.string().trim().max(40).default(''),
  activity: z.string().trim().min(1).max(120),
  description: z.string().trim().max(260).default(''),
});

/** Marcos de foto para Familia y Padrinos (ver src/components/FramedPhoto.jsx). */
export const PHOTO_FRAMES = ['circle', 'oval', 'rounded', 'arch', 'polaroid', 'ornamental', 'heart', 'hexagon'];
export const FRAME_COLORS = ['theme', 'gold', 'silver', 'white', 'rose', 'black'];
/** Máximo de personas por sección y de fotos de personas por invitación (aparte de la galería). */
export const MAX_PEOPLE_PER_GROUP = 12;
export const MAX_PEOPLE_PHOTOS = 8;

const personSchema = z
  .object({
    role: z.string().trim().max(80).default(''),
    // Nombre o foto: basta uno de los dos (ej. "Mis padres" solo con su foto)
    name: z.string().trim().max(160).default(''),
    photo: safeMediaUrl.optional(),
    // Encuadre de la foto dentro del marco: punto central (0–100 %) y acercamiento
    x: z.number().min(0).max(100).optional(),
    y: z.number().min(0).max(100).optional(),
    zoom: z.number().min(1).max(3).optional(),
    // Marco propio de esta persona (si no, usa el de la sección)
    frame: z.enum(PHOTO_FRAMES).optional(),
  })
  .strict()
  .refine((p) => p.name || p.photo, { message: 'Cada persona necesita su nombre o su foto' });

const peopleGroupSchema = z
  .object({
    // Título propio (ej. "Mis padres", "Padrinos de promoción"); vacío = "Familia" / "Padrinos"
    title: z.string().trim().max(60).optional(),
    frame: z.enum(PHOTO_FRAMES).default('circle'),
    color: z.enum(FRAME_COLORS).default('theme'),
    people: z.array(personSchema).min(1).max(MAX_PEOPLE_PER_GROUP),
  })
  .strict();

/** Máximo de secciones extra por invitación (el panel limita según el paquete: 2 / 4 / 8). */
export const MAX_EXTRA_SECTIONS = 8;

const extraTitle = z.string().trim().min(1).max(80);

/**
 * Sección extra que agrega el cliente: texto libre (agradecimientos, grupo musical…),
 * lista de nombres (padrinos, corte de honor…) o fotos con título.
 */
const extraSectionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), title: extraTitle, text: z.string().trim().min(1).max(1200) }).strict(),
  z
    .object({ type: z.literal('list'), title: extraTitle, items: z.array(z.string().trim().min(1).max(160)).min(1).max(20) })
    .strict(),
  z.object({ type: z.literal('photos'), title: extraTitle, photos: z.array(safeMediaUrl).min(1).max(8) }).strict(),
]);

const labelsSchema = z.object({
  logistics: z.string().trim().min(1).max(80).optional(),
  gallery: z.string().trim().min(1).max(80).optional(),
  itinerary: z.string().trim().min(1).max(80).optional(),
  location: z.string().trim().min(1).max(80).optional(),
});

const logisticsSchema = z.object({
  dress: z.string().trim().max(240).optional(),
  rules: z.array(z.string().trim().min(1).max(200)).max(10).optional(),
  gifts: z.string().trim().max(320).optional(),
  parking: z.string().trim().max(240).optional(),
  hashtag: z.string().trim().max(80).optional(),
  // Datos de la red wifi del lugar (ej. "Red: Promo2026 / Clave: Bachilleres")
  wifi: z.string().trim().max(160).optional(),
});

/** Institución y promoción (graduaciones). */
const institutionSchema = z
  .object({
    school: z.string().trim().max(140).optional(),
    promo: z.string().trim().max(80).optional(),
  })
  .strict();

const rsvpSchema = z.object({
  whatsapp: z.string().trim().max(30).optional(),
  message: z.string().trim().max(300).optional(),
  // 'saved' = la respuesta se guarda en la base de datos (lista en el panel)
  // 'whatsapp' = el invitado la envía por WhatsApp al anfitrión (no se guarda nada)
  mode: z.enum(['saved', 'whatsapp']).optional(),
});

const introSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  hint: z.string().trim().min(1).max(120).optional(),
});

/**
 * Esquema Zod estricto para `invitations.content` almacenado en Supabase.
 * Protege contra tipos inválidos, longitudes excesivas y URLs peligrosas (ej. javascript:).
 */
export const invitationContentSchema = z
  .object({
    kicker: z.string().trim().min(1).max(120).optional(),
    name: z.string().trim().min(1).max(140).optional(),
    sub: z.string().trim().max(180).optional(),
    date: isoDateString.optional(),
    message: z.string().trim().max(1500).optional(),
    labels: labelsSchema.optional(),
    institution: institutionSchema.optional(),
    locations: z.array(locationSchema).min(1).max(4).optional(),
    timeline: z.array(timelineItemSchema).max(40).optional(),
    music: z.array(z.string().trim().min(1).max(140)).max(8).optional(),
    musicUrl: safeMediaUrl.optional(),
    games: z.array(z.string().trim().min(1).max(140)).max(10).optional(),
    honorees: z.array(z.string().trim().min(1).max(160)).max(12).optional(),
    // Edad que se cumple (cumpleaños): velas del pastel y globos con el número
    age: z.number().int().min(1).max(120).optional(),
    // Familia (padres, hermanos…) y Padrinos, cada persona con foto opcional en un marco
    family: peopleGroupSchema.optional(),
    sponsors: peopleGroupSchema.optional(),
    gallery: z.array(safeMediaUrl).max(12).optional(),
    extraSections: z.array(extraSectionSchema).max(MAX_EXTRA_SECTIONS).optional(),
    logistics: logisticsSchema.optional(),
    rsvp: rsvpSchema.optional(),
    intro: introSchema.optional(),
    // Personalización: por ahora solo el tipo de letra (los colores son los del diseño)
    style: z.object({ font: z.enum(FONT_IDS).optional() }).strict().optional(),
    // Diseño exclusivo elegido en el panel (id del catálogo). Tiene precio superior a los paquetes.
    exclusiveDesign: z.string().trim().regex(/^[a-z0-9-]{1,80}$/).optional(),
  })
  .strict()
  .superRefine((c, ctx) => {
    const photos = [c.family, c.sponsors].reduce((n, g) => n + (g?.people || []).filter((p) => p.photo).length, 0);
    if (photos > MAX_PEOPLE_PHOTOS) {
      ctx.addIssue({ code: 'custom', path: ['sponsors'], message: `Máximo ${MAX_PEOPLE_PHOTOS} fotos entre Familia y Padrinos` });
    }
  });

/**
 * Valida el JSON recibido desde la base de datos.
 */
export function parseInvitationContent(raw) {
  const result = invitationContentSchema.safeParse(raw);
  if (!result.success) {
    return {
      ok: false,
      data: null,
      error: result.error,
    };
  }
  return {
    ok: true,
    data: result.data,
    error: null,
  };
}

/**
 * Mezcla de forma inmutable el contenido validado de una invitación en BD con
 * la definición visual del tema base (palette, look, intro, valores por defecto).
 */
export function mergeThemeWithInvitation(baseTheme, validContent) {
  const baseContent = baseTheme.content;

  const locations = validContent.locations
    ? validContent.locations.map((loc) => ({
        ...loc,
        mapsUrl:
          loc.mapsUrl ||
          `https://maps.google.com/?q=${encodeURIComponent(`${loc.name} ${loc.address}`.trim())}`,
      }))
    : // Sin lugar cargado: lista vacía (nunca los lugares de la demo)
      [];

  // Cronograma: solo el que cargó el cliente. Nunca se inventa con el lugar ni con el de la demo
  const timeline = validContent.timeline ?? [];

  return {
    ...baseTheme,
    // Invitación real de un cliente: lo que no llenó (ej. fotos) se oculta en vez de mostrar espacios vacíos
    custom: true,
    // Tipo de letra elegido (si no, el del diseño)
    look: fontById(validContent.style?.font) ? { ...baseTheme.look, font: fontById(validContent.style.font).engine } : baseTheme.look,
    music: validContent.musicUrl ?? baseTheme.music,
    intro: {
      ...baseTheme.intro,
      ...validContent.intro,
    },
    content: {
      ...baseContent,
      kicker: validContent.kicker ?? baseContent.kicker,
      name: validContent.name ?? baseContent.name,
      // Lo que el cliente no llenó queda vacío (y su sección se oculta): no se usan textos de la demo
      sub: validContent.sub ?? '',
      date: validContent.date ?? baseContent.date,
      message: validContent.message ?? '',
      labels: {
        ...baseContent.labels,
        ...validContent.labels,
      },
      locations,
      timeline,
      music: validContent.music ?? [],
      games: validContent.games ?? [],
      honorees: validContent.honorees ?? [],
      age: validContent.age ?? null,
      gallery: validContent.gallery ?? [],
      extraSections: validContent.extraSections ?? [],
      family: validContent.family ?? null,
      sponsors: validContent.sponsors ?? null,
      institution: validContent.institution ?? {},
      logistics: { ...validContent.logistics },
      rsvp: {
        ...baseContent.rsvp,
        ...validContent.rsvp,
      },
    },
  };
}
