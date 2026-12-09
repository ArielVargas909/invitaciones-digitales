/**
 * Cloudflare Pages Function para `/i/:slug`.
 *
 * Genera etiquetas Open Graph / Twitter dinámicas por invitación (WhatsApp,
 * Facebook, Telegram) usando únicamente la clave pública `anon` de Supabase y
 * los datos públicos de la invitación (nombres, fecha, lugar y una foto pública).
 *
 * Nunca consulta ni expone datos de invitados ni tokens `?g=`.
 */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SITE_NAME = 'Eventos & Papel';
const MAX_TITLE_LEN = 90;
const MAX_DESC_LEN = 180;
const MAX_URL_LEN = 500;

/** Limpia caracteres de control, etiquetas HTML y limita longitud. */
function cleanText(value, maxLen) {
  if (value === null || value === undefined) return '';
  const stripped = String(value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (stripped.length <= maxLen) return stripped;
  return `${stripped.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}

/** Escapa entidades HTML para contenido de texto seguro. */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatEventDateEsBo(iso) {
  if (!iso || typeof iso !== 'string') return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('es-BO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'America/La_Paz',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function pickSafeImageUrl(content, fallbackUrl) {
  const candidates = [];
  if (content && typeof content === 'object') {
    if (Array.isArray(content.gallery) && content.gallery.length > 0) {
      candidates.push(content.gallery[0]);
    }
    if (typeof content.heroImage === 'string') candidates.push(content.heroImage);
    if (typeof content.coverImage === 'string') candidates.push(content.coverImage);
  }

  for (const raw of candidates) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > MAX_URL_LEN) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      // Ignorar URLs inválidas
    }
  }
  return fallbackUrl;
}

async function fetchPublishedInvitation(env, slug) {
  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!supabaseUrl || !anonKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/get_published_invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({ p_slug: slug }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const rows = await res.json();
    const row = Array.isArray(rows) ? rows[0] : rows;
    if (!row || !row.id) return null;
    if (row.is_expired === true) return null;
    if (row.expires_at) {
      const exp = new Date(row.expires_at).getTime();
      if (!Number.isNaN(exp) && exp <= Date.now()) return null;
    }
    return row;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchBaseIndexHtml(env, request) {
  const indexUrl = new URL('/index.html', request.url);
  return env.ASSETS.fetch(new Request(indexUrl.toString(), { method: 'GET' }));
}

function buildNotFoundResponse(baseRes) {
  const headers = new Headers(baseRes.headers);
  headers.set('Content-Type', 'text/html; charset=UTF-8');
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return new Response(baseRes.body, { status: 404, headers });
}

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const rawSlug = typeof params?.slug === 'string' ? params.slug.trim().toLowerCase() : '';

  const baseRes = await fetchBaseIndexHtml(env, request);
  if (!rawSlug || rawSlug.length < 3 || rawSlug.length > 100 || !SLUG_RE.test(rawSlug)) {
    return buildNotFoundResponse(baseRes);
  }

  const invitation = await fetchPublishedInvitation(env, rawSlug);
  if (!invitation) {
    return buildNotFoundResponse(baseRes);
  }

  const reqUrl = new URL(request.url);
  const origin = reqUrl.origin;
  const canonicalUrl = `${origin}/i/${encodeURIComponent(invitation.slug || rawSlug)}`;
  const defaultOgImage = `${origin}/og-image.jpg`;

  const content = invitation.content && typeof invitation.content === 'object' ? invitation.content : {};
  const names = cleanText(content.name || invitation.slug || 'Invitación digital', 60);
  const kicker = cleanText(content.kicker || '', 40);
  const dateText = cleanText(formatEventDateEsBo(content.date), 40);
  const firstPlace =
    Array.isArray(content.locations) && content.locations[0]?.name
      ? cleanText(content.locations[0].name, 60)
      : '';

  const ogTitle = cleanText(`${names} · ${SITE_NAME}`, MAX_TITLE_LEN);
  const descParts = [
    kicker ? `${kicker}: ${names}` : `Te invitamos a celebrar con ${names}`,
    dateText,
    firstPlace,
  ].filter(Boolean);
  const ogDescription = cleanText(descParts.join(' · '), MAX_DESC_LEN);
  const ogImage = pickSafeImageUrl(content, defaultOgImage);
  const isCustomImage = ogImage !== defaultOgImage;

  const safeTitleHtml = escapeHtml(ogTitle);

  const rewriter = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(safeTitleHtml, { html: true });
      },
    })
    .on('meta[name="robots"]', {
      element(el) {
        el.remove();
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', ogDescription);
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', canonicalUrl);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', ogTitle);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', ogDescription);
      },
    })
    .on('meta[property="og:image"]', {
      element(el) {
        el.setAttribute('content', ogImage);
      },
    })
    .on('meta[property="og:image:type"], meta[property="og:image:width"], meta[property="og:image:height"]', {
      element(el) {
        if (isCustomImage) el.remove();
      },
    })
    .on('meta[property="og:image:alt"]', {
      element(el) {
        el.setAttribute('content', ogTitle);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', canonicalUrl);
      },
    })
    .on('meta[name="twitter:card"]', {
      element(el) {
        el.setAttribute('content', 'summary_large_image');
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', ogTitle);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', ogDescription);
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute('content', ogImage);
      },
    })
    .on('meta[name="twitter:image:alt"]', {
      element(el) {
        el.setAttribute('content', ogTitle);
      },
    })
    .on('head', {
      element(el) {
        el.append('<meta name="robots" content="noindex, nofollow" />', { html: true });
      },
    });

  const rewritten = rewriter.transform(baseRes);
  const headers = new Headers(rewritten.headers);
  headers.set('Content-Type', 'text/html; charset=UTF-8');
  headers.set('Cache-Control', 'public, max-age=60, s-maxage=300');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return new Response(rewritten.body, {
    status: 200,
    headers,
  });
}
