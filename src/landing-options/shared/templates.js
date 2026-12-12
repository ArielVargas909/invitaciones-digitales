import { PACK_TEMPLATES } from '../../themes-pack/registry';

/**
 * Catálogo de plantillas compartido.
 */
export const INCLUDE_NEW_THEMES = true;
export const INCLUDE_PACK_THEMES = true;

export const CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'bodas', label: 'Bodas' },
  { id: 'aniversario', label: 'Aniversario y Compromiso' },
  { id: 'quince', label: '15 Años' },
  { id: 'familia', label: 'Baby Shower y Bautizo' },
  { id: 'infantil', label: 'Infantiles' },
  { id: 'cumpleanos', label: 'Cumpleaños' },
  { id: 'graduacion', label: 'Graduación' },
  { id: 'tematica', label: 'Fiestas Temáticas' },
  { id: 'festividades', label: 'Festividades' },
  { id: 'navidad', label: 'Navidad' },
  { id: 'corporativo', label: 'Corporativo' }
];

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

const markExclusive = (t) => ({ ...t, exclusive: true });

export const TEMPLATES = [
  ...BASE_TEMPLATES.map(markExclusive),
  ...(INCLUDE_NEW_THEMES ? NEW_TEMPLATES.map(markExclusive) : []),
  ...(INCLUDE_PACK_THEMES ? PACK_TEMPLATES : [])
];

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
export const styleLabel = (id) => STYLES.find((s) => s.id === id)?.label ?? id;
