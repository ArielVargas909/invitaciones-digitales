/**
 * Tests unitarios de RSVP: validación Zod, honeypot, rechazo de teléfonos inválidos,
 * enlace opcional de WhatsApp y generación de archivo .ics (RFC 5545).
 * Ejecutar: node scripts/test-rsvp.mjs
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const {
  validateWhatsappPhone,
  createRsvpFormSchema,
  buildCalendarIcs,
  buildHostWhatsappNotifyUrl,
} = await import(pathToFileURL(path.join(ROOT, 'src/lib/rsvp.js')).href);

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('Pruebas de RSVP (Zod, teléfonos, honeypot y calendario .ics):');

test('validateWhatsappPhone acepta teléfonos internacionales válidos y normaliza dígitos', () => {
  assert.deepEqual(validateWhatsappPhone('+591 6213-8948'), { ok: true, normalized: '59162138948', error: null });
  assert.deepEqual(validateWhatsappPhone('59162138948'), { ok: true, normalized: '59162138948', error: null });
  assert.deepEqual(validateWhatsappPhone('(591) 71234567'), { ok: true, normalized: '59171234567', error: null });
});

test('validateWhatsappPhone rechaza teléfonos inválidos, cortos, letras y placeholders', () => {
  for (const bad of ['', '   ', null, undefined, '1234', 'abc1234567', '591-abc-999', '00000000', '59100000000', '9999999999', '123456789012345678']) {
    const res = validateWhatsappPhone(bad);
    assert.equal(res.ok, false, `Debió rechazar "${bad}"`);
    assert.equal(res.normalized, null);
  }
});

test('buildHostWhatsappNotifyUrl devuelve null si el teléfono es inválido y URL válida si es correcto', () => {
  assert.equal(
    buildHostWhatsappNotifyUrl({
      phone: '59100000000',
      eventName: 'Boda',
      guestName: 'Ana',
      attending: true,
      partySize: 2,
    }),
    null
  );
  const url = buildHostWhatsappNotifyUrl({
    phone: '+591 62138948',
    eventName: 'Sofía & Mateo',
    guestName: 'Familia Morales',
    attending: true,
    partySize: 3,
    dietaryRestrictions: 'Sin gluten',
  });
  assert.ok(url?.startsWith('https://wa.me/59162138948?text='));
  assert.ok(decodeURIComponent(url).includes('Sin gluten'));
});

test('createRsvpFormSchema valida formulario correcto y rechaza honeypot/cupo/nombre inválido', () => {
  const schema = createRsvpFormSchema(3);
  const ok = schema.safeParse({
    guestName: 'Familia Morales',
    attending: true,
    partySize: 3,
    dietaryRestrictions: 'Vegetariano',
    message: '¡Qué emoción!',
    website: '',
  });
  assert.equal(ok.success, true);

  // Honeypot relleno -> rechazado
  assert.equal(
    schema.safeParse({
      guestName: 'Bot',
      attending: true,
      partySize: 1,
      website: 'https://spam.example',
    }).success,
    false
  );

  // Supera el cupo asignado -> rechazado
  assert.equal(
    schema.safeParse({
      guestName: 'Familia Morales',
      attending: true,
      partySize: 4,
      website: '',
    }).success,
    false
  );

  // Nombre de 1 letra -> rechazado
  assert.equal(
    schema.safeParse({
      guestName: 'A',
      attending: true,
      partySize: 1,
      website: '',
    }).success,
    false
  );
});

test('buildCalendarIcs genera un archivo .ics válido RFC 5545 con caracteres escapados', () => {
  const ics = buildCalendarIcs({
    title: 'Boda, Sofía & Mateo; 2027',
    startIso: '2027-06-19T18:30:00-04:00',
    locationName: 'Quinta Los Olivos',
    locationAddress: 'Av. Cristo Redentor, Santa Cruz',
    description: 'Línea 1\nLínea 2',
  });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.includes('BEGIN:VEVENT\r\n'));
  assert.ok(ics.includes('DTSTART:20270619T223000Z\r\n'));
  assert.ok(ics.includes('SUMMARY:Boda\\, Sofía & Mateo\\; 2027\r\n'));
  assert.ok(ics.includes('DESCRIPTION:Línea 1\\nLínea 2\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
});

console.log(`\nOK: ${passed} pruebas de RSVP pasaron correctamente.`);
