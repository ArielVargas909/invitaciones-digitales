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

export const ALL_THEME_DEFS = [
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
 * Temas retirados del catálogo por ser casi idénticos a otros (misma apertura, tarjeta y efecto, solo cambia el color).
 * NO se borran: siguen funcionando en /tema/<slug> y en las invitaciones ya vendidas (/i/...) que los usan.
 * Simplemente ya no aparecen en el catálogo, en el panel para invitaciones nuevas ni en el sitemap.
 */
export const RETIRED_SLUGS = new Set([
  'boda-vintage', // ≈ boda-rustica
  'bodas-de-plata', // ≈ bodas-de-oro
  'cumple-jardin', // ≈ boda-rustica / dia-de-la-madre
  'cumple-dorado-50', // ≈ ano-nuevo / casino
  'quince-rojo-pasion', // ≈ quince-mariposas
  'safari', // ≈ unicornio (y usaba pétalos en un safari)
  'superheroes', // ≈ futbol
  'disfraces', // ≈ carnaval
  'pool-party', // ≈ hawaiana / sirenas
  'fiesta-blanca', // ≈ boda-minimal
  'corp-networking', // ≈ corp-conferencia
  'gender-reveal' // reemplazado por "revelacion-raspa" (raspa y descubre)
]);

/** Temas que se marcan como "¡Nuevo!" en el catálogo. */
export const NEW_SLUGS = new Set([
  'boda-constelacion',
  'boda-polaroid',
  'quince-galaxia',
  'cumple-synthwave',
  'graduacion-futuro',
  'fiesta-cyberpunk',
  'revelacion-raspa',
  'aniversario-vinilo',
  'corp-lanzamiento',
  'baby-shower-luna'
]);
