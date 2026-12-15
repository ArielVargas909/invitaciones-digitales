/**
 * Cuando se publica una versión nueva del sitio, los archivos de la versión anterior dejan de existir.
 * Una pestaña abierta desde antes falla al abrir una vista que aún no había descargado
 * ("Failed to fetch dynamically imported module"). Aquí se reconoce ese caso para recargar
 * (en páginas públicas) o avisar con un mensaje claro (en el panel, para no perder lo escrito).
 */

const CHUNK_ERROR = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading chunk .* failed|text\/html.* is not a valid JavaScript MIME type/i;
const RELOAD_KEY = 'eyp-reloaded-for-new-version';

export function isNewVersionError(error) {
  return CHUNK_ERROR.test(String(error?.message || error || ''));
}

/** En el panel no se recarga solo: se perdería lo que el cliente está escribiendo. */
export function canAutoReload() {
  return !window.location.pathname.startsWith('/panel');
}

/**
 * Recarga sola una única vez por sesión de la pestaña (sessionStorage). Si después vuelve a fallar,
 * devuelve false y la página muestra el mensaje con el botón "Recargar": nunca entra en bucle.
 */
export function reloadOnceForNewVersion() {
  try {
    if (sessionStorage.getItem(RELOAD_KEY)) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Sin sessionStorage (modo privado estricto) no se puede recordar: mejor mostrar el botón que arriesgar un bucle
    return false;
  }
  window.location.reload();
  return true;
}
