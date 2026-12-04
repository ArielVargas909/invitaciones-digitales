import { PACK_TEMPLATES } from '../../themes-pack/registry';

/**
 * Catálogo de plantillas compartido por las dos opciones de página principal.
 *
 * INCLUDE_NEW_THEMES: pon false si todavía no registraste en App.jsx las rutas de
 * los 4 temas nuevos (graduación de secundaria, navidad, navidad esfera, cumpleaños
 * fiesta). Con false, esas tarjetas no aparecen y no habrá enlaces a rutas vacías.
 */
export const INCLUDE_NEW_THEMES = true;

/**
 * INCLUDE_PACK_THEMES: los 52 temas del paquete "themes-pack" (bodas, baby shower, infantiles,
 * temáticas, festividades, corporativo...). Requieren UNA sola ruta en App.jsx:
 *   <Route path="/tema/:slug" element={<PackTheme />} />
 * Pon false si todavía no la agregaste.
 */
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

// "scene" es la clave de la vista previa dibujada en TemplatePreview.jsx
const BASE_TEMPLATES = [
  {
    id: 'boda-botanica',
    scene: 'boda-botanica',
    category: 'bodas',
    title: 'Boda · Estilo Botánico Oscuro',
    description: 'Ilustraciones florales, lluvia de pétalos interactiva y variantes visuales.',
    route: '/boda'
  },
  {
    id: 'boda-cortina',
    scene: 'boda-cortina',
    category: 'bodas',
    title: 'Boda · Premium Cortina',
    description: 'Apertura de telón en seda crema y oro, vuelo de palomas doradas y marca imperial.',
    route: '/boda-premium'
  },
  {
    id: 'quince-magico',
    scene: 'quince-magico',
    category: 'quince',
    title: '15 Años · Estilo Mágico',
    description: 'Lluvia de flores celestes en 3D que se dispersan al tocar, con atmósfera de ensueño.',
    route: '/15-anos'
  },
  {
    id: 'quince-gala',
    scene: 'quince-gala',
    category: 'quince',
    title: '15 Años · Gala Rosa & Oro',
    description: 'Rosas acuarela, mariposas doradas, silueta de vestido real y destellos interactivos.',
    route: '/15-anos-gala'
  },
  {
    id: 'graduacion-academic',
    scene: 'graduacion-academic',
    category: 'graduacion',
    title: 'Graduación · Académico Dorado',
    description: 'Art Déco en negro y oro con birrete imperial y lanzamiento interactivo de birretes.',
    route: '/graduacion'
  },
  {
    id: 'cumpleanos-fiesta',
    scene: 'cumpleanos-fiesta',
    category: 'cumpleanos',
    title: 'Cumpleaños · Celebración Interactiva',
    description: 'Pastel interactivo para pedir un deseo, apagar la velita y lanzar confeti.',
    route: '/cumpleanos'
  },
  {
    id: 'corporativo-ejecutivo',
    scene: 'corporativo-ejecutivo',
    category: 'corporativo',
    title: 'Corporativo · Gala Ejecutiva',
    description: 'Sobria y moderna para cenas de gala, aniversarios empresariales y conferencias.',
    route: '/corporativo'
  }
];

// Temas nuevos. Rutas elegidas para NO chocar con las que ya existen en App.jsx
// (/graduacion y /cumpleanos ya están ocupadas por otras plantillas).
const NEW_TEMPLATES = [
  {
    id: 'graduacion-secundaria',
    scene: 'graduacion-secundaria',
    category: 'graduacion',
    title: 'Graduación de Secundaria · Noche de Logro',
    description: 'Azul noche con dorado, birretes que vuelan, confeti y transiciones dinámicas.',
    route: '/graduacion-secundaria',
    isNew: true
  },
  {
    id: 'navidad',
    scene: 'navidad',
    category: 'navidad',
    title: 'Navidad · Luces y Nieve',
    description: 'Nieve cayendo, guirnalda de luces que parpadean y títulos con brillo cálido.',
    route: '/navidad',
    isNew: true
  },
  {
    id: 'navidad-esfera',
    scene: 'navidad-esfera',
    category: 'navidad',
    title: 'Navidad · Árbol y Esfera Mágica',
    description: 'Abre regalos al pie del árbol; al tocarlo, tu invitación aparece dentro de una esfera, con música.',
    route: '/navidad-esfera',
    isNew: true
  },
  {
    id: 'cumpleanos-party',
    scene: 'cumpleanos-party',
    category: 'cumpleanos',
    title: 'Cumpleaños · Regalo y Globos',
    description: 'Un regalo gigante que se abre, globos que suben y se revientan, y un pastel para pedir un deseo.',
    route: '/cumpleanos-fiesta',
    isNew: true
  }
];

export const TEMPLATES = [
  ...BASE_TEMPLATES,
  ...(INCLUDE_NEW_THEMES ? NEW_TEMPLATES : []),
  ...(INCLUDE_PACK_THEMES ? PACK_TEMPLATES : [])
];

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
