/**
 * Script postbuild para GitHub Pages + SEO / Open Graph sin SSR.
 *
 * Qué genera dentro de dist/:
 *  1) dist/tema/<slug>/index.html para cada uno de los temas en src/themes-pack/themes/*.js
 *  2) dist/<ruta>/index.html para cada ruta fija y alias de src/App.jsx
 *  3) dist/404.html de respaldo SPA para GitHub Pages (redirige a /?p=...)
 *  4) dist/sitemap.xml con todas las URLs canónicas del sitio
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const DEPLOY_TARGET = (process.env.DEPLOY_TARGET || 'cloudflare').trim().toLowerCase();
const SITE_URL = 'https://eventosypapel.com';
const SITE_NAME = 'Eventos & Papel';
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

// Permite importar los archivos de src/themes-pack/themes/*.js que usan rutas relativas sin extensión (.js)
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !path.extname(specifier)
    ) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
});

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** Normaliza una ruta en URL canónica con barra final (coincide con dist/<ruta>/index.html en GitHub Pages). */
const canonicalUrlFor = (routePath) => {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  return clean ? `${SITE_URL}/${clean}/` : `${SITE_URL}/`;
};

const replaceStrict = (html, regex, replacement, label) => {
  if (!regex.test(html)) {
    throw new Error(`No se encontró la etiqueta esperada (${label}) en dist/index.html`);
  }
  return html.replace(regex, () => replacement);
};

const renderRouteHtml = (baseHtml, { title, description, canonicalPath }) => {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeUrl = escapeHtml(canonicalUrlFor(canonicalPath));

  let out = baseHtml;
  out = replaceStrict(out, /<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`, 'title');
  out = replaceStrict(
    out,
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${safeDesc}" />`,
    'meta[name=description]'
  );
  out = replaceStrict(
    out,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${safeUrl}" />`,
    'link[rel=canonical]'
  );
  out = replaceStrict(
    out,
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${safeUrl}" />`,
    'og:url'
  );
  out = replaceStrict(
    out,
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${safeTitle}" />`,
    'og:title'
  );
  out = replaceStrict(
    out,
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${safeDesc}" />`,
    'og:description'
  );
  out = replaceStrict(
    out,
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    'twitter:title'
  );
  out = replaceStrict(
    out,
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    'twitter:description'
  );
  return out;
};

const writeRouteFile = (routePath, html) => {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  const targetDir = path.join(DIST, clean);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
};

/** Rutas fijas registradas en src/App.jsx */
const FIXED_ROUTES = [
  {
    path: '/boda',
    title: 'Boda · Estilo Botánico Oscuro',
    description:
      'Invitación digital interactiva de boda con ilustraciones florales, lluvia de pétalos interactiva, música y ubicación GPS.',
  },
  {
    path: '/boda-premium',
    aliases: ['/cortina'],
    title: 'Boda · Premium Cortina',
    description:
      'Invitación digital interactiva de boda con apertura de telón en seda crema y oro, vuelo de palomas doradas y marca imperial.',
  },
  {
    path: '/15-anos',
    title: '15 Años · Estilo Mágico',
    description:
      'Invitación digital interactiva de 15 años con lluvia de flores celestes en 3D que se dispersan al tocar y atmósfera de ensueño.',
  },
  {
    path: '/15-anos-gala',
    title: '15 Años · Gala Rosa & Oro',
    description:
      'Invitación digital interactiva de 15 años con rosas acuarela, mariposas doradas, silueta de vestido real y destellos interactivos.',
  },
  {
    path: '/graduacion',
    title: 'Graduación · Académico Dorado',
    description:
      'Invitación digital interactiva de graduación Art Déco en negro y oro con birrete imperial y lanzamiento interactivo de birretes.',
  },
  {
    path: '/cumpleanos',
    title: 'Cumpleaños · Celebración Interactiva',
    description:
      'Invitación digital interactiva de cumpleaños con pastel interactivo para pedir un deseo, apagar la velita y lanzar confeti.',
  },
  {
    path: '/corporativo',
    title: 'Corporativo · Gala Ejecutiva',
    description:
      'Invitación digital interactiva sobria y moderna para cenas de gala, aniversarios empresariales y conferencias.',
  },
  {
    path: '/navidad',
    aliases: ['/christmas'],
    title: 'Navidad · Luces y Nieve',
    description:
      'Invitación digital interactiva de Navidad con nieve cayendo, guirnalda de luces que parpadean y títulos con brillo cálido.',
  },
  {
    path: '/graduacion-secundaria',
    aliases: ['/highschool-grad', '/graduacion-colegio'],
    title: 'Graduación de Secundaria · Noche de Logro',
    description:
      'Invitación digital interactiva de graduación en azul noche y dorado con birretes que vuelan, confeti y transiciones dinámicas.',
  },
  {
    path: '/wedding',
    aliases: ['/boda-marfil'],
    title: 'Boda · Marfil & Oro',
    description:
      'Invitación digital interactiva de boda en paleta marfil y oro con sobre animado, cuenta regresiva, música y ubicación GPS.',
  },
  {
    path: '/cumpleanos-fiesta',
    aliases: ['/birthday-party'],
    title: 'Cumpleaños · Regalo y Globos',
    description:
      'Invitación digital interactiva de cumpleaños con regalo gigante que se abre, globos que se revientan y pastel para pedir un deseo.',
  },
  {
    path: '/navidad-esfera',
    aliases: ['/christmas-globe'],
    title: 'Navidad · Árbol y Esfera Mágica',
    description:
      'Invitación digital interactiva de Navidad: abre regalos al pie del árbol y descubre tu invitación dentro de una esfera mágica con música.',
  },
  {
    path: '/privacidad',
    title: 'Política de Privacidad',
    description:
      'Información clara sobre el uso mínimo y privado de los datos de confirmación de asistencia (RSVP) en Eventos & Papel.',
  },
  {
    path: '/terminos',
    title: 'Términos y Condiciones',
    description:
      'Condiciones del servicio, paquetes en Bolivianos, vigencia de enlaces y conservación de archivos en Eventos & Papel.',
  },
];

async function loadPackThemes() {
  const themesDir = path.join(ROOT, 'src', 'themes-pack', 'themes');
  const importThemeFile = (filename) =>
    import(pathToFileURL(path.join(themesDir, filename)).href);

  const [bodas, family, cumple, tematicas, fest] = await Promise.all([
    importThemeFile('bodas-aniversario.js'),
    importThemeFile('familia-infantil.js'),
    importThemeFile('cumple-quince-grad.js'),
    importThemeFile('tematicas.js'),
    importThemeFile('festividades-corporativo.js'),
  ]);

  return [
    ...bodas.BODAS_ANIVERSARIO,
    ...cumple.QUINCE,
    ...family.FAMILIA,
    ...family.INFANTIL,
    ...cumple.CUMPLEANOS,
    ...cumple.GRADUACION,
    ...tematicas.TEMATICAS,
    ...fest.FESTIVIDADES,
    ...fest.CORPORATIVO,
  ];
}

function build404Html() {
  const safeSiteName = escapeHtml(SITE_NAME);
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>Redirigiendo… · ${safeSiteName}</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta property="og:title" content="${safeSiteName} · Invitaciones Digitales Interactivas" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <script>
      (function () {
        var l = window.location;
        var target = l.pathname + l.search;
        if (target && target !== '/') {
          l.replace('/?p=' + encodeURIComponent(target) + l.hash);
        } else {
          l.replace('/' + l.hash);
        }
      })();
    </script>
    <noscript>
      <meta http-equiv="refresh" content="0;url=/" />
    </noscript>
  </head>
  <body style="font-family:system-ui,sans-serif;background:#fff8f1;color:#1b1525;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center;">
    <main>
      <p style="margin:0 0 12px;font-weight:700;">Redirigiendo a ${safeSiteName}…</p>
      <a href="/" style="color:#6c3bff;font-weight:700;">Ir al catálogo principal</a>
    </main>
  </body>
</html>
`;
}

function buildSitemapXml(canonicalPaths) {
  const today = new Date().toISOString().slice(0, 10);
  const items = canonicalPaths.map(({ path: routePath, priority, changefreq }) => {
    const loc = escapeXml(canonicalUrlFor(routePath));
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join('\n')}\n</urlset>\n`;
}

async function main() {
  const indexPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`No existe ${indexPath}. Ejecuta "vite build" antes de postbuild.`);
  }

  const baseHtml = fs.readFileSync(indexPath, 'utf8');
  const packThemes = await loadPackThemes();

  const sitemapEntries = [{ path: '/', priority: '1.0', changefreq: 'weekly' }];
  let generatedFixed = 0;
  let generatedAliases = 0;
  let generatedThemes = 0;

  // 1) Rutas fijas y sus alias
  for (const route of FIXED_ROUTES) {
    const fullTitle = `${route.title} · ${SITE_NAME}`;
    const html = renderRouteHtml(baseHtml, {
      title: fullTitle,
      description: route.description,
      canonicalPath: route.path,
    });
    writeRouteFile(route.path, html);
    generatedFixed += 1;
    sitemapEntries.push({ path: route.path, priority: '0.8', changefreq: 'monthly' });

    if (route.aliases) {
      for (const alias of route.aliases) {
        writeRouteFile(alias, html);
        generatedAliases += 1;
      }
    }
  }

  // 2) Los 52 temas del paquete (/tema/<slug>)
  for (const theme of packThemes) {
    const routePath = `/tema/${theme.slug}`;
    const fullTitle = `${theme.title} · ${SITE_NAME}`;
    const rawDesc = String(theme.description || '').trim();
    const descSuffix = 'Invitación digital interactiva lista para compartir por WhatsApp.';
    const description = rawDesc
      ? rawDesc.endsWith('.')
        ? `${rawDesc} ${descSuffix}`
        : `${rawDesc}. ${descSuffix}`
      : `${theme.title}. ${descSuffix}`;

    const html = renderRouteHtml(baseHtml, {
      title: fullTitle,
      description,
      canonicalPath: routePath,
    });
    writeRouteFile(routePath, html);
    generatedThemes += 1;
    sitemapEntries.push({ path: routePath, priority: '0.8', changefreq: 'monthly' });
  }

  // 3) 404.html solo para GitHub Pages (en Cloudflare Pages debe omitirse para activar el modo SPA nativo)
  const notFoundPath = path.join(DIST, '404.html');
  if (DEPLOY_TARGET === 'cloudflare') {
    if (fs.existsSync(notFoundPath)) {
      fs.unlinkSync(notFoundPath);
    }
  } else {
    fs.writeFileSync(notFoundPath, build404Html(), 'utf8');
  }

  // 4) sitemap.xml
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), buildSitemapXml(sitemapEntries), 'utf8');

  console.log(
    `[postbuild] Destino=${DEPLOY_TARGET} · Generados: ${generatedThemes} temas (/tema/<slug>), ${generatedFixed} rutas fijas, ${generatedAliases} alias, ${DEPLOY_TARGET === 'cloudflare' ? 'sin 404.html (SPA Cloudflare)' : '404.html'} y sitemap.xml (${sitemapEntries.length} URLs canónicas).`
  );
}

main().catch((err) => {
  console.error('[postbuild] Error:', err);
  process.exit(1);
});
