import { useState } from 'react';

/**
 * Foto de una persona (familia, padrinos) dentro de un marco decorativo.
 * Funciona en todas las plantillas: el color "theme" usa el color del diseño (`themeColor`).
 * Sin foto (o si no carga) muestra las iniciales dentro del mismo marco: nunca un hueco vacío.
 * El encuadre (x, y en %, zoom 1–3) centra la cara sin volver a subir la foto.
 */

export const FRAME_OPTIONS = [
  { id: 'circle', label: 'Circular' },
  { id: 'oval', label: 'Ovalado' },
  { id: 'rounded', label: 'Cuadrado' },
  { id: 'arch', label: 'Arco' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'ornamental', label: 'Ornamental' },
  { id: 'heart', label: 'Corazón' },
  { id: 'hexagon', label: 'Hexágono' },
];

export const COLOR_OPTIONS = [
  { id: 'theme', label: 'Del diseño', hex: null },
  { id: 'gold', label: 'Dorado', hex: '#C9A227' },
  { id: 'silver', label: 'Plateado', hex: '#B9C0C8' },
  { id: 'white', label: 'Blanco', hex: '#FFFFFF' },
  { id: 'rose', label: 'Rosado', hex: '#E59AB0' },
  { id: 'black', label: 'Negro', hex: '#1F1A17' },
];

const HEART_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 92' preserveAspectRatio='none'%3E%3Cpath d='M50 90C22 70 2 52 2 29 2 13 14 2 28 2c10 0 18 6 22 14C54 8 62 2 72 2c14 0 26 11 26 27 0 23-20 41-48 61z'/%3E%3C/svg%3E";

const SHAPES = {
  circle: { aspect: '1 / 1', shape: { borderRadius: '50%' }, double: true },
  oval: { aspect: '3 / 4', shape: { borderRadius: '50%' }, double: true },
  rounded: { aspect: '1 / 1', shape: { borderRadius: '22%' } },
  arch: { aspect: '3 / 4', shape: { borderRadius: '999px 999px 12px 12px' } },
  hexagon: { aspect: '1 / 1', shape: { clipPath: 'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0 50%)' } },
  heart: {
    aspect: '1 / 0.92',
    shape: { WebkitMaskImage: `url("${HEART_SVG}")`, maskImage: `url("${HEART_SVG}")`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' },
  },
  ornamental: { aspect: '1 / 1', shape: { borderRadius: '10%' } },
};

function initialsOf(name = '') {
  const words = name
    .replace(/\b(y|e|de|del|la|las|los)\b/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/** Texto legible sobre un color hexadecimal (oscuro sobre claros, blanco sobre oscuros). */
function inkOn(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? '#1F1A17' : '#FFFFFF';
}

/** Esquinas decoradas del marco ornamental. */
function Corners({ color }) {
  const corner = (rot, pos) => (
    <svg
      key={rot}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="absolute h-[26%] w-[26%]"
      style={{ ...pos, transform: `rotate(${rot}deg)`, color }}
    >
      <path d="M2 22V8a6 6 0 0 1 6-6h14" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M6 22V11a5 5 0 0 1 5-5h11" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="4" cy="4" r="2.2" fill="currentColor" />
    </svg>
  );
  return (
    <>
      {corner(0, { left: '-7%', top: '-7%' })}
      {corner(90, { right: '-7%', top: '-7%' })}
      {corner(180, { right: '-7%', bottom: '-7%' })}
      {corner(270, { left: '-7%', bottom: '-7%' })}
    </>
  );
}

export default function FramedPhoto({
  src = '',
  name = '',
  frame = 'circle',
  color = 'theme',
  themeColor = '#C9A227',
  themeInk = null,
  x = 50,
  y = 50,
  zoom = 1,
  tilt = -3,
  animate = true,
  delay = 0,
  className = '',
}) {
  const [failed, setFailed] = useState(false);
  const hex = COLOR_OPTIONS.find((c) => c.id === color)?.hex || themeColor;
  const ink = (color === 'theme' && themeInk) || inkOn(hex) || '#FFFFFF';
  const showPhoto = Boolean(src) && !failed;

  const picture = showPhoto ? (
    <img
      src={src}
      alt={name ? `Foto de ${name}` : 'Foto'}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className="h-full w-full select-none object-cover"
      style={{ objectPosition: `${x}% ${y}%`, transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%` }}
    />
  ) : (
    <span
      className="flex h-full w-full items-center justify-center font-semibold"
      style={{ background: `linear-gradient(rgba(255,255,255,0.22), rgba(255,255,255,0.22)), ${hex}`, color: ink, fontSize: 'clamp(1rem, 9vw, 2.4rem)', letterSpacing: '0.04em' }}
      aria-label={name}
    >
      {initialsOf(name) || '♥'}
    </span>
  );

  const anim = animate ? { animation: `eyp-frame-in 700ms cubic-bezier(.2,.8,.2,1) ${delay}ms both` } : undefined;

  if (frame === 'polaroid') {
    return (
      <div
        className={`relative bg-white p-[6%] pb-[20%] shadow-[0_8px_20px_rgba(0,0,0,0.22)] ${className}`}
        style={{ transform: `rotate(${tilt}deg)`, border: `2px solid ${hex}`, ...anim }}
      >
        <div className="aspect-square w-full overflow-hidden bg-neutral-200">{picture}</div>
      </div>
    );
  }

  const cfg = SHAPES[frame] || SHAPES.circle;
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: cfg.aspect, ...anim }}>
      {/* Borde: capa de color con la misma forma; dentro, la foto un poco más chica */}
      <div className="absolute inset-0" style={{ background: hex, ...cfg.shape, filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.22))' }} />
      {cfg.double && <div className="absolute inset-[4%]" style={{ background: 'rgba(255,255,255,0.75)', ...cfg.shape }} />}
      <div className={`absolute overflow-hidden ${cfg.double ? 'inset-[7%]' : 'inset-[5%]'}`} style={cfg.shape}>
        {picture}
      </div>
      {frame === 'ornamental' && <Corners color={hex} />}
    </div>
  );
}
