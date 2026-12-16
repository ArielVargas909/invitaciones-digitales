/**
 * Tipos de letra que se pueden elegir para una invitación (títulos + textos).
 * Solo fuentes que el sitio ya carga (index.html) y que tienen tildes y ñ.
 * `engine` es la clave de FONTS en el motor de plantillas (src/themes-pack/engine/defaults.js).
 */
export const FONT_OPTIONS = [
  { id: 'elegante', label: 'Elegante', display: "'Cinzel', serif", body: "'Cormorant Garamond', serif", engine: 'elegant' },
  { id: 'moderna', label: 'Moderna', display: "'Montserrat', sans-serif", body: "'Montserrat', sans-serif", engine: 'modern' },
  { id: 'romantica', label: 'Romántica', display: "'Great Vibes', cursive", body: "'Lora', serif", engine: 'script' },
  { id: 'divertida', label: 'Divertida', display: "'Fredoka', sans-serif", body: "'Fredoka', sans-serif", engine: 'kids' },
  { id: 'clasica', label: 'Clásica', display: "'Playfair Display', serif", body: "'Lora', serif", engine: 'serif' },
];

export const FONT_IDS = FONT_OPTIONS.map((f) => f.id);

export const fontById = (id) => FONT_OPTIONS.find((f) => f.id === id) || null;
