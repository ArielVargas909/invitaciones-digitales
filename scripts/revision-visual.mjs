/**
 * Revisión visual con Playwright (solo desarrollo).
 *
 * Uso:
 *   npm run build && npx vite preview --port 4173
 *   node scripts/revision-visual.mjs [BASE_URL] [--solo exclusivos,motor,paginas] [--datos DATOS] [--ancho 360,390,412]
 *
 *   DATOS: completo | minimo | 1foto | 3fotos | cronograma | cronograma-sin-horas | sin-cronograma | secciones | todo
 *
 * Abre la portada, el catálogo, el panel, las demos, los 12 diseños exclusivos con datos de un
 * cliente (vía /vista-previa) y varias plantillas del motor (/i/prueba con Supabase simulado)
 * en 360, 390, 412, 768 y 1280 px. Guarda capturas en capturas/ (ignorada por git) y reporta:
 * errores de JavaScript y de consola, desborde horizontal, pantallas en blanco, texto cortado,
 * flechas encima del contenido y el cronograma (con horas, sin horas y vacío).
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
  { name: '390', width: 390, height: 844 },
  { name: '412', width: 412, height: 915 },
  { name: '768', width: 768, height: 1024 },
  { name: '1280', width: 1280, height: 800 },
].filter((w) => !ANCHO || ANCHO.split(',').includes(w.name));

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

// Plantillas del motor (una por estilo de diseño), abiertas en /i/prueba con Supabase simulado
const ENGINE_THEMES = ['boda-rustica', 'quince-mariposas', 'cumple-disco', 'graduacion-universitaria', 'quince-galaxia'];

// Datos de un cliente de ejemplo (como los guarda el panel)
const CONTENT = {
  kicker: 'Nos casamos',
  name: 'Sofía & Mateo',
  sub: 'Con la bendición de nuestras familias',
  date: '2027-06-19T22:30:00.000Z',
  message: 'Acompáñanos a celebrar este día tan especial.',
  // Dirección larga a propósito: debe pasar a la siguiente línea, nunca cortarse
  locations: [
    {
      name: 'Quinta Los Olivos',
      address: 'Av. Cristo Redentor Km 7, entrada por la calle Los Pinos, Zona Norte',
      time: '18:30 hrs',
    },
  ],
  logistics: { dress: 'Formal' },
  rsvp: { whatsapp: '59170000000', mode: 'whatsapp' },
  gallery: [`${'https://images.unsplash.com/photo-1519741497674-611481863552'}?w=800&q=70`],
};

// Invitaciones incompletas: el diseño debe adaptarse (sin secciones con solo el título ni fotos a un costado)
const PHOTO = (n) => `https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=70&n=${n}`;
if (DATOS === 'minimo') {
  for (const k of ['message', 'locations', 'logistics', 'gallery', 'sub']) delete CONTENT[k];
} else if (DATOS === '1foto') CONTENT.gallery = [PHOTO(1)];
else if (/^\dfotos$/.test(DATOS)) CONTENT.gallery = Array.from({ length: Number(DATOS[0]) }, (_, i) => PHOTO(i + 1));

// Cronograma cargado en el panel: con horas, sin horas o vacío (entonces la sección no debe aparecer)
const TIMELINE = [
  { time: '19:00 hrs', activity: 'Entrada de graduados', description: 'Recibimos a la promoción' },
  { time: '20:30 hrs', activity: 'Cena de gala', description: '' },
  { time: '22:00 hrs', activity: 'Baile y fiesta', description: 'Hasta el amanecer' },
];
if (DATOS === 'cronograma') CONTENT.timeline = TIMELINE;
else if (DATOS === 'cronograma-sin-horas') CONTENT.timeline = TIMELINE.map((t) => ({ ...t, time: '' }));

// Secciones extra que agrega el cliente: deben verse todas, antes de la ubicación
const EXTRA_SECTIONS = [
  {
    type: 'text',
    title: 'Agradecimientos',
    text: 'Gracias a nuestras familias por todo su apoyo.\nSin ustedes este día no sería posible.',
  },
  { type: 'list', title: 'Padrinos de anillos', items: ['Carlos y Ana Pérez', 'Jorge Rojas y Lucía Méndez'] },
  { type: 'photos', title: 'Grupo musical', photos: [PHOTO(7), PHOTO(8)] },
];
if (DATOS === 'secciones') CONTENT.extraSections = EXTRA_SECTIONS;

// Todo lleno: institución, indicaciones y protocolo, segundo lugar, cronograma y secciones extra
if (DATOS === 'todo') {
  Object.assign(CONTENT, {
    kicker: 'Graduación de Secundaria',
    message: 'Seis años de esfuerzo, amistad y aprendizaje.\nGracias por acompañarnos en este día.',
    institution: { school: 'Unidad Educativa Simón Bolívar', promo: 'Promoción 2026' },
    logistics: {
      dress: 'Formal',
      rules: ['Puntualidad estricta', 'Silenciar celulares'],
      gifts: 'Buzón de sobres en la recepción',
      parking: 'Parqueo disponible en el colegio',
      hashtag: '#Promo2026',
      wifi: 'Red: Promo2026 / Clave: Bachilleres',
    },
    timeline: TIMELINE,
    extraSections: EXTRA_SECTIONS,
    gallery: [PHOTO(1), PHOTO(2), PHOTO(3), PHOTO(4)],
  });
  CONTENT.locations = [...CONTENT.locations, { name: 'Salón Nueva Era', address: 'Calle 15 de Calacoto', time: '21:30 hrs' }];
}

// Familia y Padrinos con fotos en marco (y una persona sin foto: deben verse sus iniciales)
const FAMILY = {
  frame: 'arch',
  color: 'gold',
  people: [
    { role: 'Mis padres', name: 'Juan Vargas y Rosa Choque', photo: PHOTO(11), x: 40, y: 30, zoom: 1.4 },
    { role: 'Hermanos', name: 'Luis y Carla Vargas' },
  ],
};
const SPONSORS = {
  title: 'Padrinos de promoción',
  frame: 'circle',
  color: 'theme',
  people: [
    { role: 'Padrino de promoción', name: 'Lic. Roberto Morales', photo: PHOTO(12) },
    { role: 'Madrina de brindis', name: 'Patricia Quispe', photo: PHOTO(13), frame: 'heart' },
    { role: 'Director(a)', name: 'Prof. Mario Ticona' },
  ],
};
if (DATOS === 'personas' || DATOS === 'todo') Object.assign(CONTENT, { family: FAMILY, sponsors: SPONSORS });
// Tipo de letra elegido (--datos letra-elegante, letra-moderna…): con todo lleno, nada debe cortarse
if (DATOS.startsWith('letra-')) Object.assign(CONTENT, { family: FAMILY, sponsors: SPONSORS, timeline: TIMELINE, style: { font: DATOS.slice(6) } });

mkdirSync(OUT, { recursive: true });
const problems = [];
const browser = await chromium.launch();

const ARROWS = ['Anterior', 'Siguiente', 'Sección anterior', 'Siguiente sección']
  .map((l) => `button[aria-label="${l}"]`)
  .join(', ');

/** Se ejecuta en el navegador: revisa la pantalla actual y devuelve lo que encuentre. */
function inspectScreen(arrowSelector) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const doc = document.documentElement;
  const visible = (el) =>
    el.checkVisibility ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : el.offsetParent !== null;
  const snippet = (t) => t.replace(/\s+/g, ' ').trim().slice(0, 50);
  const isFixed = (el) => {
    // Solo cuentan los elementos fijos pequeños (botones flotantes), no un contenedor fijo de pantalla completa
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      if (getComputedStyle(a).position === 'fixed' && a.getBoundingClientRect().width < vw * 0.6) return true;
    }
    return false;
  };

  const inSwipeRow = (el) => {
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(a).overflowX) && a.scrollWidth > a.clientWidth + 1) return true;
    }
    return false;
  };

  // Rectángulos de cada texto visible en pantalla
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || el.closest('[aria-hidden="true"], script, style, noscript') || !visible(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > vh) continue;
      texts.push({ el, r, t: n.textContent });
    }
  }

  // 1) Texto cortado: se sale de la pantalla o de la caja que lo recorta
  const clipped = [];
  for (const { el, r, t } of texts) {
    // Carruseles que dejan tarjetas enteras fuera de pantalla a propósito
    if (r.left >= vw || r.right <= 0) continue;
    // Filas que se deslizan con el dedo: la tarjeta siguiente se asoma a propósito
    if (inSwipeRow(el)) continue;
    if (r.right > vw + 1 || r.left < -1) {
      clipped.push(`"${snippet(t)}" se sale de la pantalla`);
      continue;
    }
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.textOverflow === 'ellipsis' && a.scrollWidth > a.clientWidth + 1) {
        clipped.push(`"${snippet(t)}" queda cortado con "…"`);
        break;
      }
      if (cs.overflowX === 'visible') continue;
      const box = a.getBoundingClientRect();
      if (r.right > box.right + 1 || r.left < box.left - 1) clipped.push(`"${snippet(t)}" queda cortado`);
      break;
    }
  }

  // 2) Flechas encima del contenido: algún texto de la tarjeta queda debajo de una flecha
  const covered = [];
  for (const btn of document.querySelectorAll(arrowSelector)) {
    if (!visible(btn)) continue;
    const b = btn.getBoundingClientRect();
    if (b.width < 1) continue;
    for (const { el, r, t } of texts) {
      if (btn.contains(el)) continue;
      // Los botones flotantes fijos (música, confirmar asistencia) no son contenido de la tarjeta
      if (isFixed(el)) continue;
      const ix = Math.min(r.right, b.right) - Math.max(r.left, b.left);
      const iy = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
      if (ix > 2 && iy > 2) covered.push(`la flecha "${btn.getAttribute('aria-label')}" tapa "${snippet(t)}"`);
    }
  }
  return {
    overflow: doc.scrollWidth - doc.clientWidth,
    textLen: (document.body?.innerText || '').trim().length,
    imgs: document.images.length,
    clipped: [...new Set(clipped)].slice(0, 3),
    covered: [...new Set(covered)].slice(0, 3),
  };
}

async function check(page, label) {
  // Revisa la sección arriba y, si tiene scroll, también al final. Con scroll, el texto pasa por
  // debajo de las flechas y los puntos mientras se desliza (como en cualquier app): lo que cuenta
  // es que al llegar al final nada quede tapado.
  for (const pos of ['arriba', 'abajo']) {
    if (pos === 'abajo') {
      const scrolled = await page.evaluate(() => {
        let moved = false;
        for (const el of document.querySelectorAll('*')) {
          if (el.scrollHeight > el.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) {
            el.scrollTop = el.scrollHeight;
            moved = true;
          }
        }
        if (document.documentElement.scrollHeight > window.innerHeight + 4) {
          window.scrollTo(0, document.documentElement.scrollHeight);
          moved = true;
        }
        return moved;
      });
      if (!scrolled) break;
      await page.waitForTimeout(400);
    }
    const info = await page.evaluate(inspectScreen, ARROWS);
    if (info.overflow > 1) problems.push(`${label}: desborde horizontal de ${info.overflow}px`);
    if (pos === 'arriba' && info.textLen < 10 && info.imgs === 0) problems.push(`${label}: pantalla casi vacía`);
    // Solo cuenta lo que sigue igual un momento después (no una transición o un avance automático)
    if (info.clipped.length || info.covered.length) {
      await page.waitForTimeout(1200);
      const again = await page.evaluate(inspectScreen, ARROWS);
      info.clipped = info.clipped.filter((c) => again.clipped.includes(c));
      info.covered = info.covered.filter((c) => again.covered.includes(c));
    }
    for (const c of info.clipped) problems.push(`${label} (${pos}): texto cortado → ${c}`);
    if (pos === 'abajo' || !(await hasScroll(page))) for (const c of info.covered) problems.push(`${label} (${pos}): ${c}`);
  }
  // Vuelve arriba para seguir navegando
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('*')) if (el.scrollTop) el.scrollTop = 0;
    window.scrollTo(0, 0);
  });
}

function hasScroll(page) {
  return page.evaluate(
    () =>
      document.documentElement.scrollHeight > window.innerHeight + 4 ||
      [...document.querySelectorAll('*')].some(
        (el) => el.scrollHeight > el.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)
      )
  );
}

/** Comprueba el cronograma (y las secciones extra) según los datos usados. */
function checkTimeline(label, text) {
  if (DATOS === 'todo') {
    for (const t of ['Salón Nueva Era', 'Bachilleres', 'Buzón de sobres', 'Parqueo disponible']) {
      if (!text.includes(t)) problems.push(`${label}: no muestra "${t}"`);
    }
  }
  for (const g of [CONTENT.family, CONTENT.sponsors].filter(Boolean)) {
    for (const p of g.people) if (!text.includes(p.name)) problems.push(`${label}: no muestra a "${p.name}"`);
  }
  if (CONTENT.sponsors && !text.toLowerCase().includes('padrinos de promoción')) problems.push(`${label}: falta el título de Padrinos`);
  for (const x of CONTENT.extraSections || []) {
    if (!text.toLowerCase().includes(x.title.toLowerCase())) problems.push(`${label}: no muestra la sección extra "${x.title}"`);
    for (const item of x.items || []) if (!text.includes(item)) problems.push(`${label}: no muestra "${item}" en "${x.title}"`);
    if (x.text && !text.includes(x.text.split('\n')[0])) problems.push(`${label}: no muestra el texto de "${x.title}"`);
  }
  if (DATOS === 'cronograma' || DATOS === 'cronograma-sin-horas') {
    for (const t of TIMELINE) if (!text.includes(t.activity)) problems.push(`${label}: no muestra la actividad "${t.activity}"`);
  }
  if (DATOS === 'cronograma') {
    for (const t of TIMELINE) if (!text.toLowerCase().includes(t.time.toLowerCase())) problems.push(`${label}: no muestra la hora ${t.time}`);
  }
  if (DATOS === 'cronograma-sin-horas') {
    if (/\b00:00\b/.test(text)) problems.push(`${label}: muestra "00:00" en una actividad sin hora`);
    for (const t of TIMELINE) if (text.toLowerCase().includes(t.time.toLowerCase())) problems.push(`${label}: muestra una hora que no se cargó (${t.time})`);
  }
  if (!CONTENT.timeline && /cronograma|itinerario|programa del|orden del d[ií]a/i.test(text)) {
    // Nunca se inventa un cronograma con el lugar o la hora del evento
    problems.push(`${label}: aparece una sección de cronograma que el cliente no cargó`);
  }
}

function checkClientData(label, html) {
  if (!/Sofía|Sofia/.test(html)) problems.push(`${label}: no muestra el nombre del cliente`);
  for (const demo of ['Juan Pérez', 'Pass:', '150-2489103', 'Camila', 'Valentina', 'Ana & Carlos', 'Iglesia de San', 'Catedral Metropolitana', 'Gran Salón']) {
    if (html.includes(demo)) problems.push(`${label}: aparece dato de la demo "${demo}"`);
  }
}

async function open(vp, label) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
  // Solo en la prueba: se pausa el avance automático de diapositivas (intervalos de 4 s o más) para
  // revisar cada sección sin que cambie sola; los relojes y animaciones cortas siguen funcionando
  await ctx.addInitScript(() => {
    const original = window.setInterval;
    window.setInterval = (fn, ms, ...rest) => (ms >= 4000 ? 0 : original(fn, ms, ...rest));
  });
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

/** Recorre las secciones de una invitación abierta, revisando cada una. */
/**
 * En la sección de la galería de una invitación real: comprueba el diseño según la cantidad de fotos,
 * que no haya casillas de relleno y que la foto se abra en pantalla completa, se deslice y se cierre
 * sin cambiar de sección.
 */
async function checkGallery(page, label) {
  const gallery = page.locator('.eyp-adaptive-gallery:visible').first();
  if (!(await gallery.count())) return false;
  const n = Number(await gallery.getAttribute('data-count'));
  const expected = (CONTENT.gallery || []).length;
  // Solo la galería principal (no las secciones extra de fotos)
  if (expected && n !== expected && !(CONTENT.extraSections || []).some((x) => x.photos?.length === n)) {
    problems.push(`${label}: la galería muestra ${n} fotos y el cliente subió ${expected}`);
  }
  if (/Tu foto aquí/.test(await page.locator('body').innerText())) problems.push(`${label}: hay casillas de relleno "Tu foto aquí"`);
  await gallery.locator('button[aria-label^="Ver"]').first().click({ force: true });
  await page.waitForTimeout(500);
  const dialog = page.locator('[role="dialog"][aria-label="Foto en pantalla completa"]');
  if (!(await dialog.isVisible().catch(() => false))) {
    problems.push(`${label}: tocar la foto no la abre en pantalla completa`);
    return true;
  }
  if (n > 1) {
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(700);
    const counter = await dialog.locator('[aria-live]').innerText();
    if (!counter.startsWith('2 /')) problems.push(`${label}: en pantalla completa no pasa a la foto siguiente (${counter})`);
  }
  await dialog.getByRole('button', { name: 'Cerrar foto' }).click();
  await page.waitForTimeout(400);
  if (await dialog.isVisible().catch(() => false)) problems.push(`${label}: la foto en pantalla completa no se cierra`);
  if (!(await gallery.isVisible().catch(() => false))) problems.push(`${label}: al usar la foto en pantalla completa cambió de sección`);
  return true;
}

async function walkSections(page, label, shot) {
  let html = await page.content();
  let seen = await page.locator('body').innerText();
  const next = page.locator('button[aria-label="Siguiente"], button[aria-label="Siguiente sección"]').first();
  // Se va directo a cada sección con sus puntos de navegación (algunos diseños avanzan solos)
  const dots = page.locator('[aria-label^="Ir a"]');
  const dotCount = await dots.count();
  const total = dotCount > 1 ? dotCount : 5;
  let galleryChecked = false;
  for (let i = 1; i < total; i++) {
    if (dotCount > 1) await dots.nth(i).click({ force: true });
    else if (await next.isVisible().catch(() => false)) await next.click({ force: true });
    else await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(1300);
    html += await page.content();
    seen += '\n' + (await page.locator('body').innerText());
    await check(page, `${label} (sección ${i})`);
    if (shot) await page.screenshot({ path: `${shot}-${i}.png` });
    if (!galleryChecked && CONTENT.gallery?.length) galleryChecked = await checkGallery(page, `${label} (sección ${i})`);
  }
  if (CONTENT.gallery?.length && !galleryChecked) problems.push(`${label}: no se encontró la galería adaptable`);
  return { html, seen };
}

if (!SOLO || SOLO.split(',').includes('paginas')) {
  for (const vp of WIDTHS) {
    for (const p of PAGES) {
      const label = `${p.id}@${vp.name}`;
      const { ctx, page } = await open(vp, label);
      await page.goto(BASE + p.path, { waitUntil: 'networkidle' }).catch((e) => problems.push(`${label}: no cargó (${e.message})`));
      if (p.scrollTo) await page.locator(p.scrollTo).first().scrollIntoViewIfNeeded().catch(() => problems.push(`${label}: no existe ${p.scrollTo}`));
      await page.waitForTimeout(1200);
      await check(page, label);
      await page.screenshot({ path: `${OUT}/${p.id}-${vp.name}.png` });
      await ctx.close();
    }
  }
}

if (!SOLO || SOLO.split(',').includes('exclusivos')) {
  for (const vp of WIDTHS) {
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
      const shot = vp.width <= 412 ? `${OUT}/exc-${DATOS}-${id}-${vp.name}` : null;
      const walked = await walkSections(page, label, shot);
      html += walked.html;
      checkClientData(label, html);
      checkTimeline(label, walked.seen);
      console.log(`${label} [${DATOS}]: ${await page.locator('[aria-label^="Ir a"]').count()} secciones`);
      await ctx.close();
    }
  }
}

if (!SOLO || SOLO.split(',').includes('motor')) {
  for (const vp of WIDTHS) {
    for (const tema of ENGINE_THEMES) {
      const label = `motor:${tema}@${vp.name}`;
      const { ctx, page } = await open(vp, label);
      // Supabase simulado: la invitación publicada de un cliente con estos datos
      await page.route(/\/rest\/v1\/rpc\/get_published_invitation/, (r) =>
        r.fulfill({ json: [{ slug: 'prueba', theme_slug: tema, content: CONTENT, status: 'published', is_expired: false }] })
      );
      await page.route(/\/rest\/v1\/rpc\/(?!get_published)/, (r) => r.fulfill({ json: null }));
      await page.goto(`${BASE}/i/prueba`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);
      // Intro (sobre, telón…): se abre con un toque en el centro
      if (!(await page.locator('button[aria-label="Siguiente"]').isVisible().catch(() => false))) {
        await page.mouse.click(vp.width / 2, vp.height / 2);
        await page.waitForTimeout(2500);
      }
      await check(page, `${label} (inicio)`);
      const shot = vp.width <= 412 ? `${OUT}/motor-${DATOS}-${tema}-${vp.name}` : null;
      if (shot) await page.screenshot({ path: `${shot}-0.png` });
      const walked = await walkSections(page, label, shot);
      checkClientData(label, walked.html);
      checkTimeline(label, walked.seen);
      console.log(`${label} [${DATOS}]: ${await page.locator('[aria-label^="Ir a"]').count()} secciones`);
      await ctx.close();
    }
  }
}

await browser.close();
const unique = [...new Set(problems)];
console.log(unique.length ? `PROBLEMAS (${unique.length}):\n- ${unique.join('\n- ')}` : 'Sin problemas detectados.');
console.log(`Capturas en ${OUT}/`);
