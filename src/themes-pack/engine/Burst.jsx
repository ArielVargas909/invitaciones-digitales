import { useCallback, useEffect, useRef, useState } from 'react';

const PIECES = Array.from({ length: 30 }, (_, i) => {
  const angle = (i / 30) * Math.PI * 2 + (i % 3) * 0.2;
  const dist = 70 + ((i * 53) % 100);
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist) - 70}px`,
    rot: `${(i % 2 ? 1 : -1) * (240 + ((i * 41) % 360))}deg`,
    w: `${6 + (i % 3) * 2}px`,
    h: `${10 + (i % 4) * 2}px`,
    d: `${(i % 5) * 25}ms`,
    round: i % 4 === 0
  };
});

/** Hook: [bursts, fire]. fire(x, y) lanza confeti en esas coordenadas de pantalla. */
export function useBurst() {
  const [bursts, setBursts] = useState([]);
  const idRef = useRef(0);
  const timers = useRef([]);

  const fire = useCallback((x, y) => {
    const id = ++idRef.current;
    setBursts((list) => [...list, { id, x, y }]);
    timers.current.push(setTimeout(() => setBursts((list) => list.filter((b) => b.id !== id)), 2100));
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return [bursts, fire];
}

export function BurstLayer({ bursts, colors }) {
  return (
    <div className="eng-burst-layer" aria-hidden="true">
      {bursts.map((b) => (
        <div key={b.id} className="eng-burst" style={{ left: b.x, top: b.y }}>
          <span className="eng-burst-ring" />
          {PIECES.map((p, i) => (
            <i
              key={i}
              className="eng-piece"
              style={{
                '--dx': p.dx,
                '--dy': p.dy,
                '--rot': p.rot,
                '--w': p.w,
                '--h': p.h,
                '--d': p.d,
                '--c': colors[i % colors.length],
                borderRadius: p.round ? '50%' : '2px'
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
