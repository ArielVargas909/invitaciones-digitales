/**
 * Versión nocturna de varias invitaciones que antes eran claras.
 * El modo es fijo por diseño (no depende del teléfono), así todos los invitados ven lo mismo.
 * Para devolver un tema a su versión clara, borra su entrada de este archivo.
 * Los temas pastel, infantiles claros y blancos se dejan claros a propósito.
 */
export const DARK_VARIANTS = {
  'boda-rustica': { mode: 'dark', bg: 'linear-gradient(170deg,#101a12 0%,#1b2a1a 55%,#2b2412 100%)', ink: '#f3ead2', accent: '#9fcf7d', accent2: '#e0b25a' },
  'boda-vintage': { mode: 'dark', bg: 'linear-gradient(160deg,#24160f 0%,#3a2619 100%)', ink: '#f1e2c4', accent: '#e8a38a', accent2: '#d9bf8a' },
  'boda-bohemia': { mode: 'dark', bg: 'linear-gradient(170deg,#2a140d 0%,#4a2415 60%,#6b3820 100%)', ink: '#fbe9d8', accent: '#f0a070', accent2: '#b9c98f' },
  'bodas-de-plata': { mode: 'dark', bg: 'linear-gradient(165deg,#0f141d 0%,#1d2636 55%,#313c52 100%)', ink: '#eef1f8', accent: '#c5d0ea', accent2: '#9fb0d3' },
  compromiso: { mode: 'dark', bg: 'linear-gradient(165deg,#2a0a18 0%,#4a1230 60%,#6b1a45 100%)', ink: '#ffe9f1', accent: '#ff8fb5', accent2: '#f2c46a' },
  'quince-mariposas': { mode: 'dark', bg: 'linear-gradient(165deg,#150a2b 0%,#2a1250 55%,#4a1f78 100%)', ink: '#f3e9ff', accent: '#c79bff', accent2: '#ff8fc4' },
  'corp-inauguracion': { mode: 'dark', bg: 'linear-gradient(170deg,#07191a 0%,#0e2e2d 60%,#1a2a22 100%)', ink: '#e9f3ee', accent: '#52d1c4', accent2: '#e6c15c' },
  'corp-networking': { mode: 'dark', bg: 'linear-gradient(180deg,#08122b 0%,#10204a 100%)', ink: '#eaf0ff', accent: '#7fa8ff', accent2: '#ffb84d' }
};

/** Aplica la versión nocturna a un tema si existe. */
export function withDarkVariant(t) {
  const v = DARK_VARIANTS[t.slug];
  if (!v) return t;
  const palette = { ...t.palette, ...v };
  return { ...t, palette };
}
