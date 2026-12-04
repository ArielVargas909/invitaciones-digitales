import { useMemo } from 'react';

// Generador pseudo-aleatorio determinista: el render es puro y estable entre recargas.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const BULB_COLORS = ['#ff3b4e', '#f2c14e', '#3ddc84', '#fff4d6'];

// Guirnalda: 6 curvas tipo "swag" en un viewBox de 300x30. Los focos siguen la curva.
const SWAGS = 6;
const SWAG_W = 300 / SWAGS;
const WIRE_PATH =
  'M0,2 ' +
  Array.from({ length: SWAGS }, (_, k) => `Q${k * SWAG_W + SWAG_W / 2},28 ${(k + 1) * SWAG_W},2`).join(' ');

// Árbol de Navidad con estrella y esferas que parpadean (usa clases de christmas.css)
export const ChristmasTree = ({ className }) => {
  const ornaments = [
    { cx: 80, cy: 62, c: '#ff3b4e' },
    { cx: 62, cy: 100, c: '#f2c14e' },
    { cx: 100, cy: 108, c: '#fff4d6' },
    { cx: 44, cy: 146, c: '#ff3b4e' },
    { cx: 84, cy: 142, c: '#f2c14e' },
    { cx: 118, cy: 150, c: '#ff3b4e' },
    { cx: 60, cy: 168, c: '#fff4d6' },
    { cx: 104, cy: 170, c: '#f2c14e' }
  ];

  return (
    <svg viewBox="0 0 160 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="xmasTreeGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#23895a" />
          <stop offset="1" stopColor="#0d4a2e" />
        </linearGradient>
      </defs>
      <polygon
        points="80,24 122,86 104,86 138,136 112,136 148,178 12,178 48,136 22,136 56,86 38,86"
        fill="url(#xmasTreeGradient)"
        stroke="#f2c14e"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="68" y="178" width="24" height="16" rx="2" fill="#6b3e1f" />
      {ornaments.map((o, i) => (
        <circle
          key={i}
          className="xmas-orn"
          cx={o.cx}
          cy={o.cy}
          r="6"
          fill={o.c}
          style={{ '--c': o.c, '--d': `${(i * 0.37).toFixed(2)}s` }}
        />
      ))}
      <polygon
        className="xmas-star-svg"
        points="80,2 85.5,15 100,16 89,25 92.5,39 80,31.5 67.5,39 71,25 60,16 74.5,15"
        fill="#f2c14e"
      />
    </svg>
  );
};

/**
 * Capa de fondo persistente (z-0):
 *  - Nieve cayendo en 3 capas de profundidad (100% CSS: solo @keyframes, sin canvas ni JS de animación)
 *  - Guirnalda superior con luces que parpadean (glow)
 *  - Destellos "bokeh" cálidos a la deriva
 */
export default function Decorations() {
  const { flakes, bulbs, bokeh } = useMemo(() => {
    const r = seeded(1224);

    // Máximo 15 copos de nieve simultáneos para mantener 60fps en móviles
    const flakes = Array.from({ length: 15 }, (_, i) => {
      const layer = i % 3; // 0 lejos · 1 medio · 2 cerca
      const dur = [18, 12, 8][layer] + r() * [6, 4, 3][layer];
      return {
        id: i,
        x: `${(r() * 100).toFixed(2)}%`,
        size: `${([3.5, 5.5, 8][layer] + r() * [2, 3, 4][layer]).toFixed(1)}px`,
        dur: `${dur.toFixed(1)}s`,
        delay: `${(-r() * dur).toFixed(1)}s`, // negativo: la nieve ya está cayendo al cargar
        drift: `${((r() - 0.5) * 90).toFixed(0)}px`,
        sway: (8 + r() * 18).toFixed(0),
        swayDur: `${(2 + r() * 3).toFixed(1)}s`,
        op: [0.45, 0.72, 0.95][layer]
      };
    });

    const bulbs = [];
    for (let k = 0; k < SWAGS; k++) {
      [0.2, 0.5, 0.8].forEach((t, j) => {
        const x = k * SWAG_W + t * SWAG_W;
        const y = 2 + 52 * t * (1 - t);
        const idx = bulbs.length;
        bulbs.push({
          id: `${k}-${j}`,
          left: `${((x / 300) * 100).toFixed(2)}%`,
          top: `${y.toFixed(1)}px`,
          c: BULB_COLORS[idx % BULB_COLORS.length],
          d: `${((idx * 0.29) % 2).toFixed(2)}s`
        });
      });
    }

    const bokeh = Array.from({ length: 4 }, (_, i) => ({
      id: i,
      x: `${(10 + i * 24 + r() * 6).toFixed(1)}%`,
      size: `${(90 + r() * 100).toFixed(0)}px`,
      dur: `${(14 + r() * 10).toFixed(1)}s`,
      delay: `${(-r() * 14).toFixed(1)}s`,
      c: i % 2 === 0 ? 'rgba(242,193,78,0.2)' : 'rgba(226,58,78,0.18)'
    }));

    return { flakes, bulbs, bokeh };
  }, []);

  return (
    <div className="xmas-decor" aria-hidden="true">
      {bokeh.map((b) => (
        <span
          key={b.id}
          className="xmas-bokeh"
          style={{ '--x': b.x, '--size': b.size, '--dur': b.dur, '--delay': b.delay, '--c': b.c }}
        />
      ))}

      {/* Guirnalda de luces */}
      <div className="xmas-garland">
        <svg viewBox="0 0 300 30" preserveAspectRatio="none" className="xmas-wire">
          <path d={WIRE_PATH} fill="none" stroke="#14532d" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        </svg>
        {bulbs.map((b) => (
          <i key={b.id} className="xmas-bulb" style={{ left: b.left, top: b.top, '--c': b.c, '--d': b.d }} />
        ))}
      </div>

      <div className="xmas-ground" />

      {/* Nieve */}
      {flakes.map((f) => (
        <span
          key={f.id}
          className="xmas-flake"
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
