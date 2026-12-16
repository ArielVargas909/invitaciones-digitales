import { ALL_THEME_DEFS, RETIRED_SLUGS, NEW_SLUGS, PLAN_OVERRIDES } from './themes/index';
import { ICONS } from './engine/icons';
import { FONTS, fmtShort } from './engine/defaults';
import { sceneColors } from './engine/Scenes';

/**
 * Todos los temas del paquete, incluidos los retirados (para que las invitaciones ya vendidas sigan abriendo).
 * Para agregar uno nuevo, defínelo en themes/*.js con theme(...) y, si es un archivo nuevo, impórtalo en themes/index.js.
 */
export const PACK_THEMES = ALL_THEME_DEFS.map((t) => ({
  ...t,
  plan: t.plan ?? PLAN_OVERRIDES[t.slug] ?? 'basica',
  retired: RETIRED_SLUGS.has(t.slug)
}));

/** Temas que se ofrecen hoy: catálogo de la página principal y selector del panel. */
export const ACTIVE_THEMES = PACK_THEMES.filter((t) => !t.retired);

export const PACK_ROUTE_BASE = '/tema';

export const getTheme = (slug) => PACK_THEMES.find((t) => t.slug === slug);

/** Clasifica un tema del paquete en un estilo visual para el filtro del catálogo. */
const FUTURE_INTRO_TYPES = ['constellation', 'portal', 'ticket', 'hologram', 'terminal', 'scratch', 'vinyl', 'polaroid'];

function inferStyle(t) {
  const slug = t.slug;
  if (FUTURE_INTRO_TYPES.includes(t.intro.type)) return 'futurista';
  if (
    ['neon', 'holo', 'terminal'].includes(t.look.card) ||
    ['tech', 'future', 'mono', 'synth'].includes(t.look.font) ||
    ['neon', 'disco', 'gaming', 'espacial', 'corp-tecnologia', 'halloween', 'rock', 'casino', 'hollywood'].some((k) =>
      slug.includes(k)
    )
  ) {
    return 'moderno';
  }
  if (
    t.category === 'familia' ||
    ['unicornio', 'princesas', 'mariposas', 'nubes', 'oso', 'sirenas', 'globos-pastel'].some((k) => slug.includes(k))
  ) {
    return 'tierno';
  }
  if (
    ['rustica', 'playa', 'vintage', 'bohemia', 'jardin', 'floral', 'primavera', 'mariposa', 'enamorados', 'madres'].some(
      (k) => slug.includes(k)
    ) ||
    t.look.motif === 'petals'
  ) {
    return 'romantico';
  }
  if (
    t.category === 'infantil' ||
    t.category === 'cumpleanos' ||
    t.category === 'tematica' ||
    ['confetti', 'balloons', 'notes', 'pixels'].includes(t.look.motif)
  ) {
    return 'fiesta';
  }
  return 'elegante';
}

/** Entradas para el catálogo de la página principal. */
export const PACK_TEMPLATES = ACTIVE_THEMES.map((t) => ({
  id: t.slug,
  scene: t.slug,
  category: t.category,
  style: inferStyle(t),
  title: t.title,
  description: t.description,
  route: `${PACK_ROUTE_BASE}/${t.slug}`,
  plan: t.plan,
  isNew: NEW_SLUGS.has(t.slug)
}));

/** Vistas previas (TemplatePreview) generadas automáticamente a partir de cada tema. */
export const PACK_SCENES = Object.fromEntries(
  PACK_THEMES.map((t) => {
    const f = FONTS[t.look.font] ?? FONTS.serif;
    return [
      t.slug,
      {
        bg: t.palette.bg,
        ink: t.palette.ink,
        accent: t.palette.accent,
        motif: t.look.motif,
        palette: t.look.colors,
        icon: ICONS[t.look.icon] ?? ICONS.Sparkles,
        kicker: t.content.kicker,
        name: t.content.name,
        date: fmtShort(t.content.date),
        font: { family: f.display, transform: f.transform, spacing: f.spacing, ns: f.ns },
        // Ilustración de la colección 2027 (si el tema la tiene) para la vista previa del catálogo
        art: t.look.scene ? { name: t.look.scene, col: sceneColors(t), age: t.content.age } : null,
        corners: t.look.corners ? { type: t.look.corners, col: sceneColors(t) } : null
      }
    ];
  })
);
