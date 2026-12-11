/**
 * Movimiento en Eventos & Papel.
 * Decisión de producto: las invitaciones y la landing se animan siempre, aunque el
 * teléfono tenga "quitar animaciones" o ahorro de batería activado (muchos Android lo
 * activan solos con poca batería y dejaban la página "muerta"). Son animaciones breves.
 * Si algún día se quiere respetar la preferencia, basta cambiar estas dos funciones.
 */
export const useReducedMotion = () => false;
export const prefersReducedMotion = () => false;
