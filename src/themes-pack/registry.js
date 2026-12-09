import { BODAS_ANIVERSARIO } from './themes/bodas-aniversario';
import { FAMILIA, INFANTIL } from './themes/familia-infantil';
import { CUMPLEANOS, QUINCE, GRADUACION } from './themes/cumple-quince-grad';
import { TEMATICAS } from './themes/tematicas';
import { FESTIVIDADES, CORPORATIVO } from './themes/festividades-corporativo';
import { ICONS } from './engine/icons';
import { FONTS, fmtShort } from './engine/defaults';
import { withDarkVariant } from './dark-variants';

/** Todos los temas del paquete. Para agregar uno nuevo, defínelo en themes/*.js con theme(...). */
export const PACK_THEMES = [
  ...BODAS_ANIVERSARIO,
  ...QUINCE,
  ...FAMILIA,
  ...INFANTIL,
  ...CUMPLEANOS,
  ...GRADUACION,
  ...TEMATICAS,
  ...FESTIVIDADES,
  ...CORPORATIVO
].map(withDarkVariant);

export const PACK_ROUTE_BASE = '/tema';

export const getTheme = (slug) => PACK_THEMES.find((t) => t.slug === slug);

/** Clasifica un tema del paquete en un estilo visual para el filtro del catálogo. */
function inferStyle(t) {
  const slug = t.slug;
  if (
    t.look.card === 'neon' ||
    t.look.font === 'tech' ||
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
export const PACK_TEMPLATES = PACK_THEMES.map((t) => ({
  id: t.slug,
  scene: t.slug,
  category: t.category,
  style: inferStyle(t),
  title: t.title,
  description: t.description,
  route: `${PACK_ROUTE_BASE}/${t.slug}`,
  isNew: true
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
        font: { family: f.display, transform: f.transform, spacing: f.spacing, ns: f.ns }
      }
    ];
  })
);
