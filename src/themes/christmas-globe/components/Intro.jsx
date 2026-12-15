import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import { ConfettiLayer, useConfetti } from './Confetti';

// Luces del árbol: [x, y, color]
const LIGHTS = [
  [120, 62, '#fff4d6'], [100, 92, '#ff3b4e'], [140, 96, '#f2c14e'],
  [86, 124, '#3ddc84'], [120, 118, '#fff4d6'], [156, 128, '#ff3b4e'],
  [70, 152, '#f2c14e'], [104, 156, '#ff3b4e'], [138, 160, '#3ddc84'], [172, 154, '#fff4d6'],
  [54, 188, '#ff3b4e'], [88, 196, '#fff4d6'], [122, 190, '#f2c14e'], [156, 198, '#3ddc84'], [190, 190, '#ff3b4e'],
  [40, 230, '#f2c14e'], [78, 238, '#3ddc84'], [116, 232, '#ff3b4e'], [158, 240, '#fff4d6'], [196, 232, '#f2c14e']
];

const BALLS = [
  [108, 104, '#ff3b4e'], [132, 140, '#f2c14e'], [96, 176, '#f2c14e'], [146, 178, '#ff3b4e'],
  [66, 216, '#ff3b4e'], [112, 214, '#fff4d6'], [172, 216, '#f2c14e'], [138, 244, '#ff3b4e']
];

function BigTree() {
  return (
    <svg viewBox="0 0 240 300" className="cg-tree-svg" aria-hidden="true">
      <defs>
        <linearGradient id="cgTreeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a9d63" />
          <stop offset="1" stopColor="#0b4a2c" />
        </linearGradient>
      </defs>
      <rect x="104" y="250" width="32" height="30" rx="3" fill="#6b3e1f" />
      <polygon points="120,126 224,254 16,254" fill="url(#cgTreeGrad)" stroke="#f2c14e" strokeOpacity="0.5" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="120,78 198,178 42,178" fill="url(#cgTreeGrad)" stroke="#f2c14e" strokeOpacity="0.5" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="120,38 172,112 68,112" fill="url(#cgTreeGrad)" stroke="#f2c14e" strokeOpacity="0.5" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Guirnalda dorada */}
      <path d="M72,108 Q120,132 168,108" stroke="#f2c14e" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.85" />
      <path d="M52,172 Q120,204 188,172" stroke="#f2c14e" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.85" />
      <path d="M28,244 Q120,284 212,244" stroke="#f2c14e" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.85" />
      {/* Nieve sobre las ramas */}
      <path d="M92,98 q8,-8 16,0 q8,-8 16,0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
      {BALLS.map(([cx, cy, c], i) => (
        <circle key={`b${i}`} cx={cx} cy={cy} r="7" fill={c} stroke="#fff" strokeOpacity="0.45" strokeWidth="1" />
      ))}
      {LIGHTS.map(([cx, cy, c], i) => (
        <circle
          key={`l${i}`}
          className="cg-tree-light"
          cx={cx}
          cy={cy}
          r="3.6"
          fill={c}
          style={{ '--c': c, '--d': `${((i * 0.23) % 1.8).toFixed(2)}s` }}
        />
      ))}
      <polygon
        className="cg-tree-star"
        points="120,2 126.5,19 144,20 130,31 135,48 120,38 105,48 110,31 96,20 113.5,19"
        fill="#f2c14e"
      />
    </svg>
  );
}

const GIFTS = [
  { id: 'a', left: '1%', w: '27%', c1: '#c8102e', rb: '#f2c14e', rot: '-5deg' },
  { id: 'b', left: '25%', w: '20%', c1: '#14803c', rb: '#ff3b4e', rot: '4deg' },
  { id: 'c', left: '53%', w: '24%', c1: '#f2c14e', rb: '#c8102e', rot: '-3deg' },
  { id: 'd', left: '76%', w: '21%', c1: '#2a6fdb', rb: '#fff4d6', rot: '5deg' }
];

export default function Intro({ onOpen, onTreeTap }) {
  const [bursts, fire] = useConfetti();
  const [opened, setOpened] = useState({});
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(null);
  const { intro } = useThemeConfig(config);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleGift = (e, id) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setOpened((o) => ({ ...o, [id]: true }));
    fire(rect.left + rect.width / 2, rect.top + rect.height * 0.25);
  };

  const handleTree = (e) => {
    if (leaving) return;
    setLeaving(true);
    const rect = e.currentTarget.getBoundingClientRect();
    fire(rect.left + rect.width / 2, rect.top + rect.height * 0.12);
    onTreeTap?.(); // se llama dentro del toque para que el navegador permita iniciar la música
    timer.current = setTimeout(onOpen, 950);
  };

  return (
    <motion.div
      className="cg-intro"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <p className="cg-intro-title cg-rise" style={{ '--d': '100ms' }}>
        {intro?.title}
      </p>

      <div className="cg-tree-stage">
        <button
          type="button"
          className={`cg-tree-btn ${leaving ? 'is-leaving' : ''}`}
          onClick={handleTree}
          aria-label="Toca el árbol para abrir la invitación"
        >
          <BigTree />
        </button>

        <div className={`cg-gifts ${leaving ? 'is-leaving' : ''}`}>
          {GIFTS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`cg-gift ${opened[g.id] ? 'is-open' : ''}`}
              style={{ left: g.left, width: g.w, '--c1': g.c1, '--rb': g.rb, '--rot': g.rot }}
              onClick={(e) => handleGift(e, g.id)}
              aria-label="Abrir regalo"
            >
              <span className="cg-gift-glow" />
              <span className="cg-gift-lid" />
              <span className="cg-gift-box" />
            </button>
          ))}
        </div>
      </div>

      <p className="cg-intro-hint cg-rise" style={{ '--d': '600ms' }}>
        <Gift className="h-4 w-4" />
        <span>{intro?.hint}</span>
        <Sparkles className="h-4 w-4" />
      </p>

      <ConfettiLayer bursts={bursts} />
    </motion.div>
  );
}
