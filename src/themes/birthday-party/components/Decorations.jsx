import { useMemo } from 'react';

// Generador pseudo-aleatorio determinista (render puro y estable).
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const PARTY_COLORS = ['#ff4f8b', '#ffc93c', '#19c6c0', '#8e5cff', '#ff8a3d', '#4ea8ff'];

// Banderines: 4 curvas tipo "swag" en un viewBox de 300x30. Cada banderín sigue la curva.
const SWAGS = 4;
const SWAG_W = 300 / SWAGS;
const WIRE_PATH =
  'M0,2 ' +
  Array.from({ length: SWAGS }, (_, k) => `Q${k * SWAG_W + SWAG_W / 2},26 ${(k + 1) * SWAG_W},2`).join(' ');

/**
 * Capa de fondo persistente (z-0):
 *  - Guirnalda de banderines que se mecen en la parte superior
 *  - Confeti de colores cayendo suavemente
 *  - Destellos que titilan
 */
export default function Decorations() {
  const { flags, confetti, sparkles } = useMemo(() => {
    const r = seeded(808);

    const flags = [];
    for (let k = 0; k < SWAGS; k++) {
      [0.12, 0.37, 0.62, 0.87].forEach((t, j) => {
        const x = k * SWAG_W + t * SWAG_W;
        const y = 2 + 48 * t * (1 - t);
        const idx = flags.length;
        flags.push({
          id: `${k}-${j}`,
          left: `${((x / 300) * 100).toFixed(2)}%`,
          top: `${y.toFixed(1)}px`,
          c: PARTY_COLORS[idx % PARTY_COLORS.length],
          d: `${((idx * 0.23) % 1.6).toFixed(2)}s`
        });
      });
    }

    // Máximo 15 partículas de confeti cayendo simultáneamente para 60fps en móvil
    const confetti = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: `${(r() * 100).toFixed(2)}%`,
      w: `${(6 + r() * 6).toFixed(0)}px`,
      h: `${(10 + r() * 8).toFixed(0)}px`,
      c: PARTY_COLORS[i % PARTY_COLORS.length],
      dur: `${(8 + r() * 7).toFixed(1)}s`,
      delay: `${(-r() * 14).toFixed(1)}s`,
      sway: `${((r() - 0.5) * 120).toFixed(0)}px`,
      round: i % 4 === 0
    }));

    const sparkles = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: `${(r() * 96).toFixed(1)}%`,
      y: `${(10 + r() * 85).toFixed(1)}%`,
      s: `${(10 + r() * 14).toFixed(0)}px`,
      dur: `${(2.2 + r() * 3).toFixed(1)}s`,
      delay: `${(-r() * 5).toFixed(1)}s`,
      c: PARTY_COLORS[(i + 2) % PARTY_COLORS.length]
    }));

    return { flags, confetti, sparkles };
  }, []);

  return (
    <div className="bp-decor" aria-hidden="true">
      {sparkles.map((s) => (
        <span
          key={s.id}
          className="bp-sparkle"
          style={{ '--x': s.x, '--y': s.y, '--s': s.s, '--dur': s.dur, '--delay': s.delay, '--c': s.c }}
        />
      ))}

      {confetti.map((c) => (
        <i
          key={c.id}
          className="bp-fall"
          style={{
            '--x': c.x,
            '--w': c.w,
            '--h': c.h,
            '--c': c.c,
            '--dur': c.dur,
            '--delay': c.delay,
            '--sway': c.sway,
            borderRadius: c.round ? '50%' : '2px'
          }}
        />
      ))}

      <div className="bp-bunting">
        <svg viewBox="0 0 300 30" preserveAspectRatio="none" className="bp-bunting-wire">
          <path d={WIRE_PATH} fill="none" stroke="#7a5b8c" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        {flags.map((f) => (
          <i key={f.id} className="bp-flag" style={{ left: f.left, top: f.top, '--c': f.c, '--d': f.d }} />
        ))}
      </div>
    </div>
  );
}
