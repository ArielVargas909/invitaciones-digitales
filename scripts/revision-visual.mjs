/**
 * Revisión visual con Playwright (solo desarrollo).
 *
 * Uso:
 *   npm run build && npx vite preview --port 4173
 *   node scripts/revision-visual.mjs [BASE_URL] [--solo exclusivos|paginas] [--datos completo|minimo|1foto|3fotos] [--ancho 360]
 *
 * Abre la portada, el catálogo, el panel, las demos y los 12 diseños exclusivos con datos de un
 * cliente (vía /vista-previa) en 360, 768 y 1280 px. Guarda capturas en capturas/ (ignorada por git)
 * y reporta: errores de JavaScript, errores de consola, desborde horizontal y pantallas en blanco.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const BASE = (args.find((a) => a.startsWith('http')) || 'http://localhost:4173').replace(/\/$/, '');
const SOLO = args.includes('--solo') ? args[args.indexOf('--solo') + 1] : null;
const DATOS = args.includes('--datos') ? args[args.indexOf('--datos') + 1] : 'completo';
const ANCHO = args.includes('--ancho') ? args[args.indexOf('--ancho') + 1] : null;
const OUT = 'capturas';
const WIDTHS = [
  { name: '360', width: 360, height: 740 },
  { name: '768', width: 768, height: 1024 },
  { name: '1280', width: 1280, height: 800 },
];

const PAGES = [
  { id: 'portada', path: '/' },
  { id: 'catalogo', path: '/#catalogo', scrollTo: '#catalogo' },
  { id: 'panel-login', path: '/panel' },
  { id: 'demo-motor', path: '/tema/boda-rustica' },
  { id: 'no-existe', path: '/i/esta-invitacion-no-existe' },
];

const EXCLUSIVES = [
  'boda-botanica', 'boda-cortina', 'quince-magico', 'quince-gala', 'graduacion-academic', 'cumpleanos-fiesta',
  'corporativo-ejecutivo', 'boda-marfil', 'graduacion-secundaria', 'navidad', 'navidad-esfera', 'cumpleanos-party',
];

// Datos de un cliente de ejemplo (como los guarda el panel)
const CONTENT = {
  kicker: 'Nos casamos',
  name: 'Sofía & Mateo',
  sub: 'Con la bendición de nuestras familias',
  date: '2027-06-19T22:30:00.000Z',
  message: 'Acompáñanos a celebrar este día tan especial.',
  locations: [{ name: 'Quinta Los Olivos', address: 'Av. Cristo Redentor Km 7', time: '18:30 hrs' }],
  logistics: { dress: 'Formal' },
  rsvp: { whatsapp: '59170000000', mode: 'whatsapp' },
  gallery: [`${'https://images.unsplash.com/photo-1519741497674-611481863552'}?w=800&q=70`],
};

// Invitaciones incompletas: el diseño debe adaptarse (sin secciones con solo el título ni fotos a un costado)
const PHOTO = (n) => `https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=70&n=${n}`;
if (DATOS === 'minimo') {
  for (const k of ['message', 'locations', 'logistics', 'gallery', 'sub']) delete CONTENT[k];
} else if (DATOS === '1foto') CONTENT.gallery = [PHOTO(1)];
else if (DATOS === '3fotos') CONTENT.gallery = [PHOTO(1), PHOTO(2), PHOTO(3)];

mkdirSync(OUT, { recursive: true });
const problems = [];
const browser = await chromium.launch();

async function check(page, label) {
  const info = await page.evaluate(() => {
    const doc = document.documentElement;
    const text = (document.body?.innerText || '').trim();
    return { overflow: doc.scrollWidth - doc.clientWidth, textLen: text.length, imgs: document.images.length };
  });
  if (info.overflow > 1) problems.push(`${label}: desborde horizontal de ${info.overflow}px`);
  if (info.textLen < 10 && info.imgs === 0) problems.push(`${label}: pantalla casi vacía`);
}

async function open(vp, label) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`${label}: error JS → ${e.message.slice(0, 160)}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    // Fallos de red de imágenes externas o de analytics no son errores de la app
    if (/Failed to load resource|ERR_|net::|favicon/i.test(t)) return;
    problems.push(`${label}: consola → ${t.slice(0, 160)}`);
  });
  return { ctx, page };
}

if (SOLO !== 'exclusivos') {
  for (const vp of WIDTHS) {
    for (const p of PAGES) {
      const label = `${p.id}@${vp.name}`;
      const { ctx, page } = await open(vp, label);
      await page.goto(BASE + p.path, { waitUntil: 'networkidle' }).catch((e) => problems.push(`${label}: no cargó (${e.message})`));
      if (p.scrollTo) await page.locator(p.scrollTo).first().scrollIntoViewIfNeeded().catch(() => problems.push(`${label}: no existe ${p.scrollTo}`));
      await page.waitForTimeout(1200);
      await check(page, label);
      await page.screenshot({ path: `${OUT}/${p.id}-${vp.name}.png`, fullPage: p.id === 'portada' && vp.width === 360 ? false : false });
      await ctx.close();
    }
  }
}

if (SOLO !== 'paginas') {
  for (const vp of WIDTHS.filter((w) => !ANCHO || w.name === ANCHO)) {
    for (const id of EXCLUSIVES) {
      const label = `exclusivo:${id}@${vp.name}`;
      const { ctx, page } = await open(vp, label);
      await page.goto(`${BASE}/vista-previa`, { waitUntil: 'networkidle' });
      await page.evaluate(
        ({ id, content }) => window.postMessage({ type: 'eyp-exclusive-preview', designId: id, content, watermark: false }, window.location.origin),
        { id, content: CONTENT }
      );
      await page.waitForTimeout(1800);
      await check(page, `${label} (inicio)`);
      await page.screenshot({ path: `${OUT}/exc-${DATOS}-${id}-${vp.name}-0.png` });
      // El nombre del cliente debe estar en la portada (o en la intro, que se abre con un toque)
      let html = await page.content();
      // Diseños con intro: se abren con su propio control (regalo, árbol, flores o telón)
      const openers = [
        '[aria-label="Toca el regalo para abrirlo"]',
        '[aria-label="Toca el árbol para abrir la invitación"]',
        '[aria-label="Abrir invitación de 15 años"]',
        '.theater-curtain-overlay:not(.is-open)',
      ];
      for (let t = 0; t < 4; t++) {
        const opener = page.locator(openers.join(', ')).first();
        if (!(await opener.isVisible().catch(() => false))) break;
        await opener.click({ force: true }).catch(() => {});
        await page.waitForTimeout(2200);
      }
      await page.screenshot({ path: `${OUT}/exc-${DATOS}-${id}-${vp.name}-abierta.png` });
      html += await page.content();
      // Recorre las secciones con el botón "Siguiente" del diseño (o la flecha del teclado si no tiene)
      const next = page.locator('button[aria-label="Siguiente"], button[aria-label="Siguiente sección"]').first();
      for (let i = 1; i <= 4; i++) {
        if (await next.isVisible().catch(() => false)) await next.click({ force: true });
        else await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(1600);
        html += await page.content();
        await check(page, `${label} (sección ${i})`);
        if (vp.width === 360) await page.screenshot({ path: `${OUT}/exc-${DATOS}-${id}-${vp.name}-${i}.png` });
      }
      html += await page.content();
      if (!/Sofía|Sofia/.test(html)) problems.push(`${label}: no muestra el nombre del cliente`);
      for (const demo of ['Juan Pérez', 'Pass:', '150-2489103', 'Camila', 'Valentina', 'Ana & Carlos', 'Iglesia de San', 'Catedral Metropolitana', 'Gran Salón']) {
        if (html.includes(demo)) problems.push(`${label}: aparece dato de la demo "${demo}"`);
      }
      // Cuántas secciones quedaron (puntos de navegación)
      const dots = await page.locator('[aria-label^="Ir a"]').count();
      console.log(`${label} [${DATOS}]: ${dots} secciones`);
      await ctx.close();
    }
  }
}

await browser.close();
const unique = [...new Set(problems)];
console.log(unique.length ? `PROBLEMAS (${unique.length}):\n- ${unique.join('\n- ')}` : 'Sin problemas detectados.');
console.log(`Capturas en ${OUT}/`);
