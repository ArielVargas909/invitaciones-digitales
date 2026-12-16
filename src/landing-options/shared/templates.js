import { PACK_TEMPLATES } from '../../themes-pack/registry';

/**
 * Catálogo de plantillas compartido.
 */
export const INCLUDE_NEW_THEMES = true;
export const INCLUDE_PACK_THEMES = true;

/**
 * Categorías del catálogo (pensadas para quien no está familiarizado con la tecnología: pocas y claras).
 * `cats` agrupa las categorías internas de los temas. Cada categoría muestra 5 diseños.
 */
export const CATEGORIES = [
  { id: 'todos', label: 'Todos', cats: [] },
  { id: 'bodas', label: 'Bodas', short: 'Bodas', icon: 'Heart', cats: ['bodas', 'aniversario'] },
  { id: 'quince', label: '15 Años', short: '15 Años', icon: 'Crown', cats: ['quince'] },
  { id: 'cumpleanos', label: 'Cumpleaños', short: 'Cumpleaños', icon: 'Cake', cats: ['cumpleanos', 'tematica'] },
  { id: 'infantil', label: 'Infantiles', short: 'Infantil', icon: 'PartyPopper', cats: ['infantil'] },
  { id: 'familia', label: 'Bautizo y Baby Shower', short: 'Bebé', icon: 'Baby', cats: ['familia'] },
  { id: 'graduacion', label: 'Graduación', short: 'Graduación', icon: 'GraduationCap', cats: ['graduacion'] },
  { id: 'navidad', label: 'Navidad y Año Nuevo', short: 'Navidad', icon: 'TreePine', cats: ['festividades', 'navidad'] },
  { id: 'corporativo', label: 'Empresas', short: 'Empresas', icon: 'Briefcase', cats: ['corporativo'] }
];

/** Categoría del catálogo a la que pertenece un diseño (por su categoría interna). */
export const groupOf = (category) => CATEGORIES.find((c) => c.cats.includes(category))?.id ?? 'todos';

/** ¿El diseño pertenece a esta categoría del catálogo? */
export const inGroup = (template, groupId) => groupId === 'todos' || groupOf(template.category) === groupId;

export const STYLES = [
  { id: 'todos', label: 'Todos los estilos' },
  { id: 'futurista', label: 'Futurista e Innovador' },
  { id: 'elegante', label: 'Elegante y Clásico' },
  { id: 'romantico', label: 'Floral y Romántico' },
  { id: 'fiesta', label: 'Colorido y Fiesta' },
  { id: 'moderno', label: 'Moderno y Neón' },
  { id: 'tierno', label: 'Tierno y Pastel' }
];

// "scene" es la clave de la vista previa dibujada en TemplatePreview.jsx
// Diseños exclusivos: hechos a mano (src/themes/*). No se generan desde el panel,
// por eso se marcan en el catálogo y se cotizan aparte (ver EXCLUSIVE_NOTE en pricing.js).
const BASE_TEMPLATES = [
  {
    id: 'boda-botanica',
    scene: 'boda-botanica',
    category: 'bodas',
    style: 'romantico',
    title: 'Boda · Estilo Botánico Oscuro',
    description: 'Ilustraciones florales, lluvia de pétalos interactiva y variantes visuales.',
    route: '/boda'
  },
  {
    id: 'boda-cortina',
    scene: 'boda-cortina',
    category: 'bodas',
    style: 'elegante',
    title: 'Boda · Premium Cortina',
    description: 'Apertura de telón en seda crema y oro, vuelo de palomas doradas y marca imperial.',
    route: '/boda-premium'
  },
  {
    id: 'quince-magico',
    scene: 'quince-magico',
    category: 'quince',
    style: 'tierno',
    title: '15 Años · Estilo Mágico',
    description: 'Lluvia de flores celestes en 3D que se dispersan al tocar, con atmósfera de ensueño.',
    route: '/15-anos'
  },
  {
    id: 'quince-gala',
    scene: 'quince-gala',
    category: 'quince',
    style: 'romantico',
    title: '15 Años · Gala Rosa & Oro',
    description: 'Rosas acuarela, mariposas doradas, silueta de vestido real y destellos interactivos.',
    route: '/15-anos-gala'
  },
  {
    id: 'graduacion-academic',
    scene: 'graduacion-academic',
    category: 'graduacion',
    style: 'elegante',
    title: 'Graduación · Académico Dorado',
    description: 'Art Déco en negro y oro con birrete imperial y lanzamiento interactivo de birretes.',
    route: '/graduacion'
  },
  {
    id: 'cumpleanos-fiesta',
    scene: 'cumpleanos-fiesta',
    category: 'cumpleanos',
    style: 'fiesta',
    title: 'Cumpleaños · Celebración Interactiva',
    description: 'Pastel interactivo para pedir un deseo, apagar la velita y lanzar confeti.',
    route: '/cumpleanos'
  },
  {
    id: 'corporativo-ejecutivo',
    scene: 'corporativo-ejecutivo',
    category: 'corporativo',
    style: 'elegante',
    title: 'Corporativo · Gala Ejecutiva',
    description: 'Sobria y moderna para cenas de gala, aniversarios empresariales y conferencias.',
    route: '/corporativo'
  }
];

const NEW_TEMPLATES = [
  {
    id: 'boda-marfil',
    scene: 'boda-marfil',
    category: 'bodas',
    style: 'romantico',
    title: 'Boda · Marfil & Palo Rosa',
    description: 'Marfil, palo rosa y dorado con transiciones de profundidad, cuenta regresiva y galería.',
    route: '/wedding'
  },
  {
    id: 'graduacion-secundaria',
    scene: 'graduacion-secundaria',
    category: 'graduacion',
    style: 'moderno',
    title: 'Graduación de Secundaria · Noche de Logro',
    description: 'Azul noche con dorado, birretes que vuelan, confeti y transiciones dinámicas.',
    route: '/graduacion-secundaria'
  },
  {
    id: 'navidad',
    scene: 'navidad',
    category: 'navidad',
    style: 'elegante',
    title: 'Navidad · Luces y Nieve',
    description: 'Nieve cayendo, guirnalda de luces que parpadean y títulos con brillo cálido.',
    route: '/navidad'
  },
  {
    id: 'navidad-esfera',
    scene: 'navidad-esfera',
    category: 'navidad',
    style: 'fiesta',
    title: 'Navidad · Árbol y Esfera Mágica',
    description: 'Abre regalos al pie del árbol; al tocarlo, tu invitación aparece dentro de una esfera, con música.',
    route: '/navidad-esfera'
  },
  {
    id: 'cumpleanos-party',
    scene: 'cumpleanos-party',
    category: 'cumpleanos',
    style: 'fiesta',
    title: 'Cumpleaños · Regalo y Globos',
    description: 'Un regalo gigante que se abre, globos que suben y se revientan, y un pastel para pedir un deseo.',
    route: '/cumpleanos-fiesta'
  }
];

/**
 * Diseños exclusivos que siguen en el catálogo. Los demás se retiraron (siguen funcionando en sus rutas
 * y en las invitaciones ya vendidas, pero no se ofrecen para invitaciones nuevas).
 */
export const ACTIVE_EXCLUSIVE_IDS = new Set(['graduacion-secundaria']);

const markExclusive = (t) => ({ ...t, exclusive: true, plan: 'exclusivo', retired: !ACTIVE_EXCLUSIVE_IDS.has(t.id) });

/** Todos los diseños (incluye exclusivos retirados, para poder editar invitaciones que ya los usan). */
export const TEMPLATES = [
  ...BASE_TEMPLATES.map(markExclusive),
  ...(INCLUDE_NEW_THEMES ? NEW_TEMPLATES.map(markExclusive) : []),
  ...(INCLUDE_PACK_THEMES ? PACK_TEMPLATES : [])
];

/** Diseños que se ofrecen hoy en el catálogo (5 por categoría). */
export const CATALOG_TEMPLATES = TEMPLATES.filter((t) => !t.retired);

export const categoryLabel = (id) =>
  CATEGORIES.find((c) => c.id === id)?.label ?? CATEGORIES.find((c) => c.id === groupOf(id))?.label ?? id;
export const styleLabel = (id) => STYLES.find((s) => s.id === id)?.label ?? id;
