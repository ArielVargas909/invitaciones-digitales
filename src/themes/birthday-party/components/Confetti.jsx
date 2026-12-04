import { useCallback, useEffect, useRef, useState } from 'react';

const COLORS = ['#ff4f8b', '#ffc93c', '#19c6c0', '#8e5cff', '#ff8a3d', '#4ea8ff'];

// Piezas deterministas: la explosión se ve "aleatoria" pero el render es puro.
const PIECES = Array.from({ length: 30 }, (_, i) => {
  const angle = (i / 30) * Math.PI * 2 + (i % 3) * 0.2;
  const dist = 70 + ((i * 53) % 100);
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist) - 70}px`,
    rot: `${(i % 2 ? 1 : -1) * (240 + ((i * 41) % 360))}deg`,
    w: `${6 + (i % 3) * 2}px`,
    h: `${10 + (i % 4) * 2}px`,
    c: COLORS[i % COLORS.length],
    d: `${(i % 5) * 25}ms`,
    round: i % 4 === 0
  };
});

/**
 * Hook: devuelve [bursts, fire]. fire(x, y) crea una explosión de confeti en esas
 * coordenadas de pantalla (por ejemplo clientX / clientY) y la limpia sola a los 2 s.
 */
export function useConfetti() {
  const [bursts, setBursts] = useState([]);
  const idRef = useRef(0);
  const timers = useRef([]);

  const fire = useCallback((x, y) => {
    const id = ++idRef.current;
    setBursts((list) => [...list, { id, x, y }]);
    const t = setTimeout(() => setBursts((list) => list.filter((b) => b.id !== id)), 2100);
    timers.current.push(t);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return [bursts, fire];
}

export function ConfettiLayer({ bursts }) {
  return (
    <div className="bp-confetti-layer" aria-hidden="true">
      {bursts.map((b) => (
        <div key={b.id} className="bp-burst" style={{ left: b.x, top: b.y }}>
          <span className="bp-burst-ring" />
          {PIECES.map((p, i) => (
            <i
              key={i}
              className="bp-piece"
              style={{
                '--dx': p.dx,
                '--dy': p.dy,
                '--rot': p.rot,
                '--w': p.w,
                '--h': p.h,
                '--c': p.c,
                '--d': p.d,
                borderRadius: p.round ? '50%' : '2px'
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
