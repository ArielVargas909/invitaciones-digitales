import { useMemo } from 'react';

// Generador pseudo-aleatorio determinista: el render es puro y estable entre recargas.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const CONFETTI_COLORS = ['#F5C84C', '#FFE08A', '#E8ECF8', '#B9C3DC', '#7F9BFF'];

// Birrete de graduación (usa currentColor)
export const CapIcon = ({ className, style }) => (
  <svg viewBox="0 0 240 130" fill="currentColor" className={className} style={style} aria-hidden="true">
    <polygon points="120,10 228,50 120,90 12,50" />
    <path d="M60,76 L60,100 C60,116 180,116 180,100 L180,76 L120,98 Z" opacity="0.85" />
    <path d="M214,54 L214,98" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
    <circle cx="214" cy="104" r="7" />
    <path
      d="M208,108 L206,124 M214,110 L214,126 M220,108 L222,124"
      stroke="currentColor"
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Capa de fondo persistente (z-0):
 *  - Cielo nocturno con estrellas que titilan
 *  - Resplandores dorado/azul a la deriva
 *  - Confeti dorado/plateado cayendo
 *  - Birretes que se lanzan hacia arriba y regresan (lanzamiento de graduación)
 * Todo animado con @keyframes CSS (ver styles/highschool-grad.css).
 */
export default function Decorations() {
  const { stars, confetti, caps } = useMemo(() => {
    const r = seeded(2026);

    // Máximo 15 partículas móviles simultáneas (10 confetis + 5 birretes) + 12 estrellas para 60fps
    const stars = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: `${(r() * 100).toFixed(2)}%`,
      y: `${(r() * 100).toFixed(2)}%`,
      s: `${(1.2 + r() * 2.2).toFixed(1)}px`,
      dur: `${(2.5 + r() * 4).toFixed(1)}s`,
      delay: `${(-r() * 6).toFixed(1)}s`
    }));

    const confetti = Array.from({ length: 10 }, (_, i) => ({
      id: i,
      x: `${(r() * 100).toFixed(2)}%`,
      w: `${(5 + r() * 5).toFixed(0)}px`,
      h: `${(9 + r() * 8).toFixed(0)}px`,
      c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dur: `${(7 + r() * 6).toFixed(1)}s`,
      delay: `${(-r() * 12).toFixed(1)}s`,
      sway: `${((r() - 0.5) * 120).toFixed(0)}px`
    }));

    const caps = Array.from({ length: 5 }, (_, i) => ({
      id: i,
      x: `${(8 + i * 19 + r() * 4).toFixed(1)}%`,
      size: `${(26 + r() * 20).toFixed(0)}px`,
      dur: `${(8 + r() * 4).toFixed(1)}s`,
      delay: `${(i * 1.9).toFixed(1)}s`,
      drift: `${((r() - 0.5) * 90).toFixed(0)}px`,
      spin: `${(r() > 0.5 ? 1 : -1) * (360 + Math.round(r() * 360))}deg`,
      c: i % 2 === 0 ? '#F5C84C' : '#D5DBEC'
    }));

    return { stars, confetti, caps };
  }, []);

  return (
    <div className="hsg-decor" aria-hidden="true">
      <div className="hsg-glow hsg-glow--a" />
      <div className="hsg-glow hsg-glow--b" />

      {stars.map((s) => (
        <span
          key={s.id}
          className="hsg-star"
          style={{ '--x': s.x, '--y': s.y, '--s': s.s, '--dur': s.dur, '--delay': s.delay }}
        />
      ))}

      {confetti.map((c) => (
        <i
          key={c.id}
          className="hsg-confetti"
          style={{
            '--x': c.x,
            '--w': c.w,
            '--h': c.h,
            '--c': c.c,
            '--dur': c.dur,
            '--delay': c.delay,
            '--sway': c.sway
          }}
        />
      ))}

      {caps.map((cap) => (
        <CapIcon
          key={cap.id}
          className="hsg-cap"
          style={{
            '--x': cap.x,
            '--size': cap.size,
            '--dur': cap.dur,
            '--delay': cap.delay,
            '--drift': cap.drift,
            '--spin': cap.spin,
            '--c': cap.c
          }}
        />
      ))}
    </div>
  );
}
