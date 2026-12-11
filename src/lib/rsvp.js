import { z } from 'zod';

/**
 * Valida un número de teléfono para enlaces opcionales de aviso por WhatsApp (E.164).
 * Rechaza letras, símbolos no telefónicos, longitudes fuera de 8–15 dígitos
 * y secuencias repetidas/placeholder (ej. 00000000, 59100000000).
 */
export function validateWhatsappPhone(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, normalized: null, error: 'Número de teléfono inválido.' };
  }
  const trimmed = raw.trim();
  if (!trimmed || !/^[+\d\s()-]+$/.test(trimmed)) {
    return { ok: false, normalized: null, error: 'El teléfono solo puede contener dígitos y signos telefónicos.' };
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    return { ok: false, normalized: null, error: 'El teléfono debe tener entre 8 y 15 dígitos.' };
  }
  if (/^(\d)\1+$/.test(digits) || /^0{6,}/.test(digits) || /0{7,}$/.test(digits)) {
    return { ok: false, normalized: null, error: 'El número de teléfono no es válido.' };
  }

  return { ok: true, normalized: digits, error: null };
}

/**
 * Esquema Zod para el formulario de RSVP (cliente).
 * Incluye validación de cupo, restricciones alimentarias, mensaje y honeypot.
 */
export function createRsvpFormSchema(maxParty = 10) {
  const safeMax = Math.max(1, Math.min(20, Number(maxParty) || 10));

  return z
    .object({
      guestName: z
        .string()
        .trim()
        .min(2, 'Ingresa tu nombre completo (mínimo 2 caracteres).')
        .max(120, 'El nombre no puede superar los 120 caracteres.'),
      attending: z.boolean(),
      partySize: z.coerce.number().int().min(0).max(safeMax),
      dietaryRestrictions: z
        .string()
        .trim()
        .max(240, 'Máximo 240 caracteres en restricciones alimentarias.')
        .optional()
        .default(''),
      message: z
        .string()
        .trim()
        .max(500, 'El mensaje no puede superar los 500 caracteres.')
        .optional()
        .default(''),
      website: z.string().max(0, 'Envío no válido.').optional().default(''),
    })
    .superRefine((data, ctx) => {
      if (data.attending && (data.partySize < 1 || data.partySize > safeMax)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['partySize'],
          message: `Selecciona entre 1 y ${safeMax} ${safeMax === 1 ? 'persona' : 'personas'}.`,
        });
      }
    });
}

function formatIcsUtc(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

function escapeIcsText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Genera el contenido de un archivo de calendario RFC 5545 (.ics) para el evento.
 */
export function buildCalendarIcs({
  title,
  startIso,
  durationHours = 4,
  locationName = '',
  locationAddress = '',
  description = '',
}) {
  const start = new Date(startIso);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + durationHours * 3600000);
  const location = [locationName, locationAddress].filter(Boolean).join(' - ');
  const uid = `eyp-${start.getTime()}@eventosypapel.com`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Eventos y Papel//Invitacion Digital//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(start)}`,
    `DTEND:${formatIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(title || 'Invitación · Eventos & Papel')}`,
    location ? `LOCATION:${escapeIcsText(location)}` : null,
    description ? `DESCRIPTION:${escapeIcsText(description)}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  return `${lines.join('\r\n')}\r\n`;
}

export function downloadCalendarIcs(event, slug = 'invitacion') {
  const ics = buildCalendarIcs(event);
  if (!ics || typeof document === 'undefined') return false;
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${String(slug).replace(/[^a-z0-9-_]/gi, '') || 'evento'}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}

/**
 * Construye el enlace OPCIONAL para avisar al anfitrión por WhatsApp después de confirmar.
 * Devuelve null si el teléfono configurado no pasa `validateWhatsappPhone`.
 */
export function buildHostWhatsappNotifyUrl({
  phone,
  eventName,
  guestName,
  attending,
  partySize,
  dietaryRestrictions,
  direct = false,
}) {
  const check = validateWhatsappPhone(phone);
  if (!check.ok) return null;

  const statusText = attending
    ? `confirmo mi asistencia (${partySize} ${partySize === 1 ? 'persona' : 'personas'})`
    : 'lamentablemente no podré asistir';
  const dietaryNote = dietaryRestrictions ? ` Restricciones: ${dietaryRestrictions}.` : '';
  const text = direct
    ? `Hola, soy ${guestName}. Sobre "${eventName}": ${statusText}.${dietaryNote}`
    : `Hola, soy ${guestName}. Ya registré mi respuesta para "${eventName}": ${statusText}.${dietaryNote}`;

  return `https://wa.me/${check.normalized}?text=${encodeURIComponent(text)}`;
}
