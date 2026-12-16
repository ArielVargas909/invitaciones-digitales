/**
 * Fuente ÚNICA de todos los temas del paquete. La usan registry.js (app) y scripts/postbuild.mjs (HTML estático).
 * Para agregar un archivo de temas nuevo, impórtalo aquí y nada más.
 */
import { BODAS_ANIVERSARIO } from './bodas-aniversario';
import { FAMILIA, INFANTIL } from './familia-infantil';
import { CUMPLEANOS, QUINCE, GRADUACION } from './cumple-quince-grad';
import { TEMATICAS } from './tematicas';
import { FESTIVIDADES, CORPORATIVO } from './festividades-corporativo';
import { FUTURISTAS } from './futuristas';
import { COLECCION_2027 } from './coleccion-2027';

export const ALL_THEME_DEFS = [
  ...COLECCION_2027,
  ...FUTURISTAS,
  ...BODAS_ANIVERSARIO,
  ...QUINCE,
  ...FAMILIA,
  ...INFANTIL,
  ...CUMPLEANOS,
  ...GRADUACION,
  ...TEMATICAS,
  ...FESTIVIDADES,
  ...CORPORATIVO
];

/**
 * Colecciones anteriores (dic. 2026): se retiraron del catálogo para dejar solo 5 diseños por categoría.
 * NO se borran: siguen funcionando en /tema/<slug> y en las invitaciones ya vendidas (/i/...) que los usan.
 * Simplemente ya no aparecen en el catálogo, en el panel para invitaciones nuevas ni en el sitemap.
 */
const COLECCIONES_ANTERIORES = [
  ...BODAS_ANIVERSARIO,
  ...QUINCE,
  ...FAMILIA,
  ...INFANTIL,
  ...CUMPLEANOS,
  ...GRADUACION,
  ...TEMATICAS,
  ...FESTIVIDADES,
  ...CORPORATIVO
];

export const RETIRED_SLUGS = new Set(COLECCIONES_ANTERIORES.map((t) => t.slug));

/**
 * Plan de los diseños que no lo traen en su definición (colección futurista).
 * Los de coleccion-2027.js lo definen ellos mismos. Sin plan = 'basica'.
 */
export const PLAN_OVERRIDES = {
  'boda-constelacion': 'premium',
  'boda-polaroid': 'basica',
  'aniversario-vinilo': 'interactiva',
  'quince-galaxia': 'premium',
  'cumple-synthwave': 'premium',
  'fiesta-cyberpunk': 'interactiva',
  'revelacion-raspa': 'premium',
  'baby-shower-luna': 'interactiva',
  'graduacion-futuro': 'premium',
  'corp-lanzamiento': 'premium'
};

/** Temas que se marcan como "¡Nuevo!" en el catálogo. */
export const NEW_SLUGS = new Set(COLECCION_2027.map((t) => t.slug));
