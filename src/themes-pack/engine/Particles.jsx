import { useMemo } from 'react';
import { useReducedMotion } from '../../lib/motion.js';

// Generador pseudo-aleatorio determinista (render puro y estable)
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const BIG = ['balloons', 'petals', 'confetti', 'hearts', 'notes', 'bubbles', 'clouds', 'pixels', 'leaves'];

/** Efectos con cantidad y tamaño propios: [cantidad, tamaño mínimo px, variación px, duración mínima s, variación s]. */
const CUSTOM = {
  aurora: [5, 200, 160, 14, 10],
  orbs: [12, 22, 46, 10, 10],
  rain: [30, 2, 1, 1.4, 1.6],
  grid: [14, 3, 3, 6, 5]
};

/**
 * Capa de partículas a pantalla completa. Reutiliza las clases "tp-*" de las vistas previas
 * (landing-options/shared/shared.css), con tamaños en px para que no crezcan en pantallas grandes.
 */
export default function Particles({ t }) {
  const prefersReducedMotion = useReducedMotion();
  const { motif, colors } = t.look;

  const items = useMemo(() => {
    const seed = [...t.slug].reduce((acc, ch) => acc + ch.charCodeAt(0), 11);
    const r = seeded(seed);
    const custom = CUSTOM[motif];
    const count = custom ? custom[0] : motif === 'clouds' ? 6 : motif === 'stars' || motif === 'fireflies' ? 26 : 22;
    const big = BIG.includes(motif);

    return Array.from({ length: count }, (_, i) => {
      const px = custom ? custom[1] + r() * custom[2] : big ? 7 + r() * 9 : 3 + r() * 5;
      const customDur = custom ? custom[3] + r() * custom[4] : null;
      return {
        id: i,
        x: `${(r() * 94 + 2).toFixed(1)}%`,
        y: `${(r() * 88 + 4).toFixed(1)}%`,
        s: `${px.toFixed(1)}px`,
        dur: `${(customDur ?? (motif === 'stars' || motif === 'fireflies' ? 3 + r() * 4 : motif === 'clouds' ? 22 + r() * 14 : 9 + r() * 9)).toFixed(1)}s`,
        delay: `${(-r() * 14).toFixed(1)}s`,
        dx: `${((r() - 0.5) * 120).toFixed(0)}px`,
        pc: colors[i % colors.length]
      };
    });
  }, [t.slug, motif, colors]);

  if (prefersReducedMotion) return null;

  return (
    <div className={`tp tp--${motif} eng-particles`} aria-hidden="true">
      {items.map((p) => (
        <i
          key={p.id}
          className="tp-p"
          style={{ '--x': p.x, '--y': p.y, '--s': p.s, '--dur': p.dur, '--delay': p.delay, '--dx': p.dx, '--pc': p.pc }}
        />
      ))}
    </div>
  );
}
