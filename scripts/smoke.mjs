/**
 * Prueba de humo (smoke test) para Eventos & Papel.
 *
 * Uso:
 *   npm run smoke -- http://localhost:8788
 *   npm run smoke -- https://tu-sitio.pages.dev --slug boda-sofia-mateo
 *
 * Variables opcionales (o detectadas automáticamente desde .dev.vars / .env.local):
 *   BASE_URL, SMOKE_SLUG, SUPABASE_URL (o VITE_SUPABASE_URL), SUPABASE_ANON_KEY (o VITE_SUPABASE_ANON_KEY)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && val) out[key] = val;
  }
  return out;
}

function parseArgs(argv) {
  let baseUrl = process.env.BASE_URL || '';
  let slug = process.env.SMOKE_SLUG || '';

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--slug' && argv[i + 1]) {
      slug = argv[i + 1].trim();
      i += 1;
    } else if (arg.startsWith('--slug=')) {
      slug = arg.slice('--slug='.length).trim();
    } else if (!arg.startsWith('-') && !baseUrl) {
      baseUrl = arg.trim();
    }
  }

  return {
    baseUrl: baseUrl.replace(/\/+$/, ''),
    slug,
  };
}

function extractMetaContent(html, selectorAttr, selectorVal) {
  const re = new RegExp(
    `<meta[^>]*${selectorAttr}=["']${selectorVal}["'][^>]*content=["']([^"']*)["'][^>]*>|<meta[^>]*content=["']([^"']*)["'][^>]*${selectorAttr}=["']${selectorVal}["'][^>]*>`,
    'i'
  );
  const m = html.match(re);
  return m ? (m[1] || m[2] || '').trim() : '';
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal, redirect: 'follow' });
  } finally {
    clearTimeout(timer);
  }
}

function printTable(rows) {
  const col1 = Math.max(26, ...rows.map((r) => r.check.length));
  const col2 = 6;
  const line = `${'-'.repeat(col1 + 2)}+${'-'.repeat(col2 + 2)}+${'-'.repeat(48)}`;
  console.log(`\n${'PRUEBA'.padEnd(col1)} | ${'ESTADO'.padEnd(col2)} | DETALLE`);
  console.log(line);
  for (const r of rows) {
    console.log(`${r.check.padEnd(col1)} | ${r.status.padEnd(col2)} | ${r.detail}`);
  }
  console.log('');
}

async function main() {
  const { baseUrl, slug } = parseArgs(process.argv.slice(2));
  if (!baseUrl) {
    console.error('Uso: npm run smoke -- <BASE_URL> [--slug <slug-invitacion>]');
    process.exit(1);
  }

  // Cargar variables públicas locales si no están en process.env
  const fileEnv = {
    ...loadEnvFile(path.join(ROOT, '.env.local')),
    ...loadEnvFile(path.join(ROOT, '.env.development.local')),
    ...loadEnvFile(path.join(ROOT, '.dev.vars')),
  };
  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    fileEnv.SUPABASE_URL ||
    fileEnv.VITE_SUPABASE_URL ||
    ''
  ).replace(/\/+$/, '');
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    fileEnv.SUPABASE_ANON_KEY ||
    fileEnv.VITE_SUPABASE_ANON_KEY ||
    '';

  const results = [];
  const runCheck = async (name, fn) => {
    try {
      const detail = await fn();
      results.push({ check: name, status: 'OK', detail });
    } catch (err) {
      results.push({ check: name, status: 'FALLA', detail: err?.message || String(err) });
    }
  };

  await runCheck('GET / (Home)', async () => {
    const res = await fetchWithTimeout(`${baseUrl}/`);
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    if (!/<title>/i.test(html)) throw new Error('HTML sin etiqueta <title>');
    return 'HTTP 200';
  });

  await runCheck('GET /tema/boda-rustica', async () => {
    const res = await fetchWithTimeout(`${baseUrl}/tema/boda-rustica`);
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const ogTitle = extractMetaContent(html, 'property', 'og:title');
    if (!ogTitle) throw new Error('Sin meta property="og:title"');
    return `HTTP 200 · og:title="${ogTitle}"`;
  });

  await runCheck('GET /panel', async () => {
    const res = await fetchWithTimeout(`${baseUrl}/panel`);
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    return 'HTTP 200';
  });

  await runCheck('GET /privacidad y /terminos', async () => {
    const [r1, r2] = await Promise.all([
      fetchWithTimeout(`${baseUrl}/privacidad`),
      fetchWithTimeout(`${baseUrl}/terminos`),
    ]);
    if (r1.status !== 200 || r2.status !== 200) {
      throw new Error(`/privacidad=${r1.status}, /terminos=${r2.status}`);
    }
    return 'HTTP 200 / HTTP 200';
  });

  if (slug) {
    await runCheck(`GET /i/${slug} (OG WhatsApp)`, async () => {
      const res = await fetchWithTimeout(`${baseUrl}/i/${encodeURIComponent(slug)}`, {
        headers: { 'User-Agent': 'WhatsApp/2' },
      });
      if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const ogTitle = extractMetaContent(html, 'property', 'og:title');
      const robots = extractMetaContent(html, 'name', 'robots');
      if (!ogTitle) throw new Error('Sin meta og:title');
      if (!robots.toLowerCase().includes('noindex')) throw new Error('Falta meta robots noindex');
      return `HTTP 200 · og:title="${ogTitle}" · robots=${robots}`;
    });
  }

  await runCheck('Supabase REST /rpc/ping (anon)', async () => {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Define SUPABASE_URL y SUPABASE_ANON_KEY para verificar Supabase');
    }
    const res = await fetchWithTimeout(`${supabaseUrl}/rest/v1/rpc/ping`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: '{}',
    });
    if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    if (!body || Number.isNaN(Date.parse(body))) throw new Error(`Respuesta inválida: ${body}`);
    return `HTTP 200 · ${body}`;
  });

  printTable(results);

  const failed = results.filter((r) => r.status !== 'OK');
  if (failed.length > 0) {
    console.error(`Smoke test falló en ${failed.length} de ${results.length} verificaciones.`);
    process.exit(1);
  }
  console.log(`Smoke test completado: ${results.length}/${results.length} OK.`);
}

main().catch((err) => {
  console.error('Error fatal en smoke test:', err);
  process.exit(1);
});
