import { useMemo } from 'react';

// Generador pseudo-aleatorio determinista (render puro y estable).
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Nieve que cae DENTRO de la esfera (se recorta con el círculo de la esfera).
 * Es el mismo sistema de 100% CSS que la nieve exterior, a menor escala.
 */
export function GlobeSnow() {
  const flakes = useMemo(() => {
    const r = seeded(777);
    // Máximo 14 copos dentro de la esfera para fluidez de 60fps en móvil
    return Array.from({ length: 14 }, (_, i) => {
      const layer = i % 2;
      const dur = [9, 6][layer] + r() * 4;
      return {
        id: i,
        x: `${(r() * 100).toFixed(1)}%`,
        size: `${([3, 5][layer] + r() * 2).toFixed(1)}px`,
        dur: `${dur.toFixed(1)}s`,
        delay: `${(-r() * dur).toFixed(1)}s`,
        sx: `${((r() - 0.5) * 120).toFixed(0)}px`,
        op: [0.6, 0.95][layer]
      };
    });
  }, []);

  return (
    <div className="cg-gsnow" aria-hidden="true">
      {flakes.map((f) => (
        <i
          key={f.id}
          className="cg-gflake"
          style={{
            '--x': f.x,
            '--size': f.size,
            '--dur': f.dur,
            '--delay': f.delay,
            '--sx': f.sx,
            '--op': f.op
          }}
        />
      ))}
    </div>
  );
}

/**
 * Capa de fondo persistente (z-0):
 *  - Cielo nocturno con estrellas que titilan y una aurora suave
 *  - Nieve cayendo alrededor de la esfera (3 capas de profundidad, 100% CSS)
 *  - Colinas nevadas al pie de la pantalla
 */
export default function Decorations() {
  const { stars, flakes } = useMemo(() => {
    const r = seeded(1224);

    const stars = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: `${(r() * 100).toFixed(2)}%`,
      y: `${(r() * 70).toFixed(2)}%`,
      s: `${(1.2 + r() * 2).toFixed(1)}px`,
      dur: `${(2.5 + r() * 4).toFixed(1)}s`,
      delay: `${(-r() * 6).toFixed(1)}s`
    }));

    // Máximo 15 copos exteriores simultáneos para 60fps en móvil
    const flakes = Array.from({ length: 15 }, (_, i) => {
      const layer = i % 3; // 0 lejos · 1 medio · 2 cerca
      const dur = [18, 12, 8][layer] + r() * [6, 4, 3][layer];
      return {
        id: i,
        x: `${(r() * 100).toFixed(2)}%`,
        size: `${([3.5, 5.5, 8][layer] + r() * [2, 3, 4][layer]).toFixed(1)}px`,
        dur: `${dur.toFixed(1)}s`,
        delay: `${(-r() * dur).toFixed(1)}s`,
        drift: `${((r() - 0.5) * 90).toFixed(0)}px`,
        sway: (8 + r() * 18).toFixed(0),
        swayDur: `${(2 + r() * 3).toFixed(1)}s`,
        op: [0.45, 0.72, 0.95][layer]
      };
    });

    return { stars, flakes };
  }, []);

  return (
    <div className="cg-decor" aria-hidden="true">
      <div className="cg-aurora" />

      {stars.map((s) => (
        <span
          key={s.id}
          className="cg-star"
          style={{ '--x': s.x, '--y': s.y, '--s': s.s, '--dur': s.dur, '--delay': s.delay }}
        />
      ))}

      <svg className="cg-hills" viewBox="0 0 400 120" preserveAspectRatio="none">
        <path d="M0,70 C60,40 120,60 190,48 C260,36 330,66 400,44 L400,120 L0,120 Z" fill="#dfeaf5" opacity="0.22" />
        <path d="M0,92 C70,66 140,86 210,74 C280,62 340,90 400,72 L400,120 L0,120 Z" fill="#f4f8ff" opacity="0.4" />
      </svg>

      {flakes.map((f) => (
        <span
          key={f.id}
          className="cg-flake"
          style={{
            '--x': f.x,
            '--size': f.size,
            '--dur': f.dur,
            '--delay': f.delay,
            '--drift': f.drift,
            '--op': f.op
          }}
        >
          <i style={{ '--sway': f.sway, '--sway-dur': f.swayDur, '--blur': f.blur }} />
        </span>
      ))}
    </div>
  );
}
