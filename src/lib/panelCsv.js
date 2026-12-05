/**
 * Utilidades puras para el panel del organizador:
 * - Generación de slugs URL-safe
 * - Importación CSV de invitados (nombre, personas, notas)
 * - Cálculo de métricas del tablero RSVP
 * - Exportación CSV segura (UTF-8 BOM + mitigación de CSV Injection)
 * - Mensaje de WhatsApp listo para copiar con enlace personalizado ?g=<token>
 */

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function splitCsvLine(line, delimiter) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Parsea un CSV de invitados (soporta coma o punto y coma y cabecera opcional).
 * Formato esperado por fila: `Nombre, Personas [, Notas]`
 */
export function parseGuestsCsv(rawText) {
  const clean = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!clean) {
    return { valid: [], errors: ['El archivo CSV está vacío.'] };
  }

  const lines = clean
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { valid: [], errors: ['No se encontraron filas en el CSV.'] };
  }

  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const valid = [];
  const errors = [];

  lines.forEach((line, idx) => {
    const cells = splitCsvLine(line, delimiter);
    const firstLower = (cells[0] || '').toLowerCase();

    // Omitir fila de cabecera si existe (ej. "nombre,personas" o "name,party_size")
    if (idx === 0 && ['nombre', 'name', 'invitado', 'invitados'].includes(firstLower)) {
      return;
    }

    const name = (cells[0] || '').trim();
    const rawParty = (cells[1] || '1').trim();
    const notes = (cells[2] || '').trim() || null;

    if (name.length < 2 || name.length > 120) {
      errors.push(`Fila ${idx + 1}: nombre inválido ("${name || 'vacío'}").`);
      return;
    }

    const partySize = rawParty === '' ? 1 : Number(rawParty);
    if (!Number.isInteger(partySize) || partySize < 1 || partySize > 20) {
      errors.push(`Fila ${idx + 1}: cupo de personas inválido ("${rawParty}", debe ser entre 1 y 20).`);
      return;
    }

    valid.push({ name, party_size: partySize, notes });
  });

  return { valid, errors };
}

/**
 * Calcula estadísticas del tablero RSVP: confirmados, declinados, pendientes y total de personas.
 */
export function computeRsvpStats(rsvps = [], guests = []) {
  const respondedGuestIds = new Set(
    rsvps.map((r) => r.guest_id).filter(Boolean)
  );
  const confirmed = rsvps.filter((r) => r.attending === true);
  const declined = rsvps.filter((r) => r.attending === false);
  const pendingGuests = guests.filter((g) => !respondedGuestIds.has(g.id));
  const totalPeople = confirmed.reduce((sum, r) => sum + (Number(r.party_size) || 0), 0);

  return {
    confirmedCount: confirmed.length,
    declinedCount: declined.length,
    pendingCount: pendingGuests.length,
    totalPeople,
    pendingGuests,
  };
}

function escapeCsvCell(value) {
  let str = String(value ?? '');
  // Neutraliza CSV Formula Injection (=, +, -, @ al inicio)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Genera un CSV UTF-8 (con BOM para Excel) con confirmados, declinados y pendientes.
 */
export function buildRsvpsCsv(rsvps = [], guests = []) {
  const { pendingGuests } = computeRsvpStats(rsvps, guests);
  const headers = ['Nombre', 'Estado', 'Personas', 'Restricciones alimentarias', 'Mensaje', 'Fecha'];

  const rows = [
    ...rsvps.map((r) => [
      r.guest_name,
      r.attending ? 'Confirmado' : 'No asiste',
      r.attending ? r.party_size : 0,
      r.dietary_restrictions || '',
      r.message || '',
      r.updated_at || r.created_at || '',
    ]),
    ...pendingGuests.map((g) => [
      g.name,
      'Pendiente',
      g.party_size,
      '',
      g.notes || '',
      '',
    ]),
  ];

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function downloadCsvFile(csvContent, filename = 'confirmaciones-rsvp.csv') {
  if (typeof document === 'undefined') return false;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}

/**
 * Construye un mensaje cordial de WhatsApp listo para copiar y enviar a un invitado.
 */
export function buildGuestWhatsappMessage({ eventTitle, guestName, partySize, inviteUrl }) {
  const cupo =
    partySize === 1
      ? 'Tu invitación es personal (1 lugar).'
      : `Reservamos ${partySize} lugares para ti y tus acompañantes.`;
  return `¡Hola ${guestName}! Te compartimos nuestra invitación digital para ${eventTitle}. ${cupo}\n\nÁbrela y confirma tu asistencia aquí:\n${inviteUrl}`;
}
