/**
 * Tests unitarios de validación Zod (`parseInvitationContent`) y mezcla de tema
 * (`mergeThemeWithInvitation`) con datos válidos e inválidos.
 * Ejecutar: node scripts/test-invitation.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !path.extname(specifier)) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
});

const ROOT = path.resolve(import.meta.dirname, '..');
const { parseInvitationContent, mergeThemeWithInvitation } = await import(
  pathToFileURL(path.join(ROOT, 'src/lib/invitationContent.js')).href
);
const { BODAS_ANIVERSARIO } = await import(
  pathToFileURL(path.join(ROOT, 'src/themes-pack/themes/bodas-aniversario.js')).href
);

const baseTheme = BODAS_ANIVERSARIO.find((t) => t.slug === 'boda-rustica');
assert.ok(baseTheme, 'Tema base boda-rustica debe existir');

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('Pruebas de parseInvitationContent y mergeThemeWithInvitation:');

// --- Casos válidos ---
test('acepta objeto vacío {} y conserva los valores del tema base', () => {
  const res = parseInvitationContent({});
  assert.equal(res.ok, true);
  const merged = mergeThemeWithInvitation(baseTheme, res.data);
  assert.equal(merged.content.name, baseTheme.content.name);
  assert.deepEqual(merged.palette, baseTheme.palette);
  assert.deepEqual(merged.look, baseTheme.look);
  assert.notEqual(merged, baseTheme, 'No debe mutar el tema base');
});

test('acepta contenido completo válido y genera mapsUrl automáticamente cuando falta', () => {
  const payload = {
    kicker: 'Nos casamos',
    name: 'Sofía & Mateo',
    sub: 'Con la bendición de nuestras familias',
    date: '2026-12-24T19:00:00-04:00',
    message: 'Será un honor contar contigo en este día tan especial.',
    intro: { title: 'Tienes una invitación especial', hint: 'Toca el sobre' },
    locations: [
      {
        name: 'Quinta Los Olivos',
        address: 'Av. Cristo Redentor Km 7, Santa Cruz',
        time: '19:00 hrs',
      },
    ],
    timeline: [
      { time: '19:00 hrs', activity: 'Ceremonia', description: 'Votos al aire libre' },
      { time: '21:00 hrs', activity: 'Cena', description: 'Banquete y brindis' },
    ],
    gallery: ['https://eventosypapel.com/og-image.jpg', '/fondo-15-anos.jpg'],
    logistics: { dress: 'Formal campestre', hashtag: '#SofiaYMateo' },
  };
  const res = parseInvitationContent(payload);
  assert.equal(res.ok, true);

  const merged = mergeThemeWithInvitation(baseTheme, res.data);
  assert.equal(merged.content.name, 'Sofía & Mateo');
  assert.equal(merged.intro.title, 'Tienes una invitación especial');
  assert.equal(merged.content.locations.length, 1);
  assert.ok(merged.content.locations[0].mapsUrl.startsWith('https://maps.google.com/?q='));
  assert.equal(merged.content.logistics.dress, 'Formal campestre');
  // Lo que el cliente no llenó NO se toma de la demo (antes heredaba, por ejemplo, el estacionamiento)
  assert.equal(merged.content.logistics.parking, undefined);
  assert.equal(merged.content.timeline.length, 2);
});

test('invitación incompleta: los campos vacíos no muestran datos de la demo', () => {
  const res = parseInvitationContent({
    name: 'Sofía & Mateo',
    date: '2026-12-24T19:00:00-04:00',
    locations: [{ name: 'Quinta Los Olivos', address: 'Km 7', time: '19:00 hrs' }],
  });
  assert.equal(res.ok, true);
  const c = mergeThemeWithInvitation(baseTheme, res.data).content;
  assert.equal(c.sub, '');
  assert.equal(c.message, '');
  assert.deepEqual(c.music, []);
  assert.deepEqual(c.games, []);
  assert.deepEqual(c.honorees, []);
  assert.deepEqual(c.gallery, []);
  assert.deepEqual(c.logistics, {});
  // Sin cronograma cargado: vacío (nunca se inventa con el lugar ni con el programa de la demo)
  assert.deepEqual(c.timeline, []);
  // Sin lugar: lista vacía, no los lugares de la demo
  const sinLugar = mergeThemeWithInvitation(baseTheme, parseInvitationContent({ name: 'Ana' }).data).content;
  assert.deepEqual(sinLugar.locations, []);
  assert.deepEqual(sinLugar.timeline, []);
});

test('cronograma: la hora es opcional y se guarda tal cual', () => {
  const res = parseInvitationContent({
    name: 'Promo 2027',
    timeline: [
      { activity: 'Entrada de graduados', time: '19:00 hrs', description: 'Recibimos a la promoción' },
      { activity: 'Cena de gala' },
      { activity: 'Baile', time: '', description: '' },
    ],
  });
  assert.equal(res.ok, true);
  const c = mergeThemeWithInvitation(baseTheme, res.data).content;
  assert.deepEqual(c.timeline, [
    { activity: 'Entrada de graduados', time: '19:00 hrs', description: 'Recibimos a la promoción' },
    { activity: 'Cena de gala', time: '', description: '' },
    { activity: 'Baile', time: '', description: '' },
  ]);
  // El nombre de la actividad sigue siendo obligatorio
  assert.equal(parseInvitationContent({ timeline: [{ activity: '', time: '19:00 hrs' }] }).ok, false);
  // Máximo 12 actividades
  const muchas = Array.from({ length: 13 }, (_, i) => ({ activity: `Actividad ${i + 1}` }));
  assert.equal(parseInvitationContent({ timeline: muchas }).ok, false);
});

test('secciones extra: texto, lista de nombres y fotos, con sus límites', () => {
  const foto = 'https://example.com/foto.jpg';
  const res = parseInvitationContent({
    name: 'Sofía & Mateo',
    extraSections: [
      { type: 'text', title: 'Agradecimientos', text: 'Gracias a todos.' },
      { type: 'list', title: 'Padrinos', items: ['Carlos y Ana', 'Jorge y Lucía'] },
      { type: 'photos', title: 'Grupo musical', photos: [foto] },
    ],
  });
  assert.equal(res.ok, true);
  const c = mergeThemeWithInvitation(baseTheme, res.data).content;
  assert.equal(c.extraSections.length, 3);
  assert.deepEqual(c.extraSections[1].items, ['Carlos y Ana', 'Jorge y Lucía']);
  // Sin secciones: lista vacía
  assert.deepEqual(mergeThemeWithInvitation(baseTheme, parseInvitationContent({}).data).content.extraSections, []);
  // Título obligatorio, contenido obligatorio, tipo conocido y sin campos de otro tipo
  assert.equal(parseInvitationContent({ extraSections: [{ type: 'text', title: '', text: 'x' }] }).ok, false);
  assert.equal(parseInvitationContent({ extraSections: [{ type: 'list', title: 'Padrinos', items: [] }] }).ok, false);
  assert.equal(parseInvitationContent({ extraSections: [{ type: 'video', title: 'X', text: 'x' }] }).ok, false);
  assert.equal(parseInvitationContent({ extraSections: [{ type: 'text', title: 'X', text: 'x', photos: [foto] }] }).ok, false);
  // Fotos solo con enlaces seguros
  assert.equal(parseInvitationContent({ extraSections: [{ type: 'photos', title: 'X', photos: ['javascript:alert(1)'] }] }).ok, false);
  // Máximo 8 secciones (el panel limita según el paquete: 2 / 4 / 8)
  const nueve = Array.from({ length: 9 }, (_, i) => ({ type: 'text', title: `S${i}`, text: 'x' }));
  assert.equal(parseInvitationContent({ extraSections: nueve }).ok, false);
});

test('institución, wifi, segundo lugar y mensaje largo', () => {
  const res = parseInvitationContent({
    name: 'Marlene Vargas Choque',
    message: 'a'.repeat(1500),
    institution: { school: 'U.E. Simón Bolívar', promo: 'Promoción 2026' },
    logistics: { rules: ['Puntualidad'], gifts: 'Sobres', parking: 'En el colegio', hashtag: '#Promo2026', wifi: 'Red: Promo / Clave: 123' },
    locations: [
      { name: 'Coliseo', address: 'Av. 1', time: '18:00 hrs' },
      { name: 'Salón Nueva Era', address: 'Calle 15', time: '' },
    ],
  });
  assert.equal(res.ok, true);
  const c = mergeThemeWithInvitation(baseTheme, res.data).content;
  assert.equal(c.institution.promo, 'Promoción 2026');
  assert.equal(c.logistics.wifi, 'Red: Promo / Clave: 123');
  assert.equal(c.locations.length, 2);
  assert.deepEqual(mergeThemeWithInvitation(baseTheme, parseInvitationContent({}).data).content.institution, {});
  assert.equal(parseInvitationContent({ message: 'a'.repeat(1501) }).ok, false);
  assert.equal(parseInvitationContent({ institution: { school: 'X', otra: 'Y' } }).ok, false);
});

// --- Casos inválidos ---
test('rechaza null, arrays y tipos primitivos', () => {
  assert.equal(parseInvitationContent(null).ok, false);
  assert.equal(parseInvitationContent([]).ok, false);
  assert.equal(parseInvitationContent('texto').ok, false);
  assert.equal(parseInvitationContent(123).ok, false);
});

test('rechaza campos desconocidos (esquema strict)', () => {
  const res = parseInvitationContent({ name: 'Ana & Luis', scriptInyectado: '<script>' });
  assert.equal(res.ok, false);
});

test('rechaza URLs peligrosas javascript: o data: en mapsUrl, gallery y musicUrl', () => {
  assert.equal(
    parseInvitationContent({
      locations: [{ name: 'Lugar', mapsUrl: 'javascript:alert(1)' }],
    }).ok,
    false
  );
  assert.equal(
    parseInvitationContent({
      gallery: ['javascript:alert(1)'],
    }).ok,
    false
  );
  assert.equal(
    parseInvitationContent({
      gallery: ['data:text/html,<script>alert(1)</script>'],
    }).ok,
    false
  );
  assert.equal(
    parseInvitationContent({
      musicUrl: '//evil.com/track.mp3',
    }).ok,
    false
  );
});

test('rechaza fechas inválidas, mensajes excesivos y locations vacías', () => {
  assert.equal(parseInvitationContent({ date: 'fecha-que-no-existe' }).ok, false);
  assert.equal(parseInvitationContent({ message: 'a'.repeat(1501) }).ok, false);
  assert.equal(parseInvitationContent({ locations: [] }).ok, false);
});

test('Familia y Padrinos: personas con foto opcional, marco y límite de fotos', () => {
  const ok = parseInvitationContent({
    family: { frame: 'arch', color: 'gold', people: [{ role: 'Mis padres', name: 'Juan y Rosa', photo: 'https://x.supabase.co/a.webp', x: 40, y: 30, zoom: 1.5 }] },
    sponsors: { title: 'Padrinos de promoción', people: [{ name: 'Lic. Roberto Morales', frame: 'heart' }] },
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.data.sponsors.frame, 'circle');
  assert.equal(ok.data.sponsors.color, 'theme');
  assert.equal(ok.data.sponsors.people[0].role, '');
  // Nombre obligatorio, marco y color de la lista, foto segura y encuadre dentro de rango
  assert.equal(parseInvitationContent({ family: { people: [{ role: 'Papá', name: '' }] } }).ok, false);
  // Solo con foto (sin nombre) también vale
  assert.equal(parseInvitationContent({ family: { people: [{ role: 'Mis padres', photo: 'https://x.supabase.co/p.webp' }] } }).ok, true);
  assert.equal(parseInvitationContent({ family: { frame: 'estrella', people: [{ name: 'A' }] } }).ok, false);
  assert.equal(parseInvitationContent({ family: { color: 'verde', people: [{ name: 'A' }] } }).ok, false);
  assert.equal(parseInvitationContent({ family: { people: [{ name: 'A', photo: 'javascript:alert(1)' }] } }).ok, false);
  assert.equal(parseInvitationContent({ family: { people: [{ name: 'A', zoom: 5 }] } }).ok, false);
  assert.equal(parseInvitationContent({ family: { people: [] } }).ok, false);
  // Máximo 8 fotos entre Familia y Padrinos
  const conFoto = (n) => Array.from({ length: n }, (_, i) => ({ name: `P${i}`, photo: `https://x.supabase.co/${i}.webp` }));
  assert.equal(parseInvitationContent({ family: { people: conFoto(4) }, sponsors: { people: conFoto(4) } }).ok, true);
  assert.equal(parseInvitationContent({ family: { people: conFoto(5) }, sponsors: { people: conFoto(4) } }).ok, false);
  // Sin Familia ni Padrinos, la invitación queda sin esas secciones
  const merged = mergeThemeWithInvitation({ content: { name: 'X', rsvp: {}, labels: {} } }, {});
  assert.equal(merged.content.family, null);
});

test('Tipo de letra: solo opciones de la lista y cambia la letra del motor', () => {
  const ok = parseInvitationContent({ style: { font: 'elegante' } });
  assert.equal(ok.ok, true);
  assert.equal(parseInvitationContent({ style: { font: 'comic-sans' } }).ok, false);
  assert.equal(parseInvitationContent({ style: { color: 'rojo' } }).ok, false);
  const base = { look: { font: 'script', card: 'glass' }, content: { name: 'X', rsvp: {}, labels: {} } };
  assert.equal(mergeThemeWithInvitation(base, ok.data).look.font, 'elegant');
  assert.equal(mergeThemeWithInvitation(base, {}).look.font, 'script');
  assert.equal(mergeThemeWithInvitation(base, ok.data).look.card, 'glass');
});

// --- Seguridad: cero dangerouslySetInnerHTML en todo src/ ---
test('ningún archivo en src/ usa dangerouslySetInnerHTML', () => {
  const found = [];
  function scan(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) scan(p);
      else if (/\.(jsx?|tsx?)$/.test(e.name)) {
        if (fs.readFileSync(p, 'utf8').includes('dangerouslySetInnerHTML')) {
          found.push(path.relative(ROOT, p));
        }
      }
    }
  }
  scan(path.join(ROOT, 'src'));
  assert.deepEqual(found, []);
});

console.log(`\nOK: ${passed} pruebas unitarias pasaron correctamente.`);
