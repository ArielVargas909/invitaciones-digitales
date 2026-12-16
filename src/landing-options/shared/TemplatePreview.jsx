import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '../../lib/motion.js';
import {
  Flower2,
  Crown,
  Gem,
  GraduationCap,
  Cake,
  Briefcase,
  TreePine,
  Gift,
  PartyPopper,
  Sparkles
} from 'lucide-react';
import { PACK_SCENES } from '../../themes-pack/registry';
import SceneArt, { CornerArt } from '../../themes-pack/engine/Scenes';
import './shared.css';

/**
 * Vistas previas dibujadas (sin fotos): cada plantilla del catálogo se representa con
 * sus propios colores, partículas animadas (pétalos, nieve, confeti, globos, estrellas...)
 * y una mini invitación. El contenedor padre debe ser "relative" y tener tamaño definido.
 */
const BASE_SCENES = {
  'boda-marfil': {
    bg: 'linear-gradient(165deg,#fffdf9 0%,#f4e3e6 55%,#e5c98b 100%)',
    ink: '#4a2f36', accent: '#b67686', motif: 'petals',
    palette: ['#d8a7b1', '#f4e3e6', '#e5c98b', '#c5a059'],
    icon: Gem, kicker: 'Nuestra boda', name: 'Camila & Sebastián', date: '14 · 02 · 2027'
  },
  'boda-botanica': {
    bg: 'linear-gradient(165deg,#0e2a21 0%,#1c4a39 55%,#0a1814 100%)',
    ink: '#fbeee8', accent: '#f0b8c6', motif: 'petals',
    palette: ['#f0b8c6', '#e58fa6', '#f7d6dd', '#9bd0b0'],
    icon: Flower2, kicker: 'Nos casamos', name: 'Sofía & Mateo', date: '24 · 12 · 2026'
  },
  'boda-cortina': {
    bg: 'linear-gradient(165deg,#f6ecd6 0%,#e8d3a1 55%,#c9a45a 100%)',
    ink: '#3b2a10', accent: '#8a6a1f', motif: 'gold',
    palette: ['#d4af37', '#f9e498', '#fffdf9'],
    icon: Crown, kicker: 'Gran celebración', name: 'Ana & Luis', date: '12 · 03 · 2027'
  },
  'quince-magico': {
    bg: 'linear-gradient(165deg,#d7ecff 0%,#a9d2ff 55%,#7fb0f0 100%)',
    ink: '#173a66', accent: '#ffffff', motif: 'petals',
    palette: ['#ffffff', '#bfe0ff', '#8fc3ff', '#e8f3ff'],
    icon: Sparkles, kicker: 'Mis XV años', name: 'Valentina', date: '18 · 07 · 2027'
  },
  'quince-gala': {
    bg: 'linear-gradient(165deg,#fde2e8 0%,#f6b8c8 60%,#d9a37a 120%)',
    ink: '#5a2338', accent: '#b8862b', motif: 'gold',
    palette: ['#d4af37', '#f9e498', '#ffffff'],
    icon: Gem, kicker: 'Mis XV años', name: 'Camila', date: '05 · 09 · 2027'
  },
  'graduacion-academic': {
    bg: 'linear-gradient(165deg,#0b0b0b 0%,#1c1710 60%,#000 100%)',
    ink: '#f6e7b4', accent: '#d4af37', motif: 'gold',
    palette: ['#d4af37', '#f9e498', '#c59b27'],
    icon: GraduationCap, kicker: 'Graduación', name: 'Promoción 2026', date: '05 · 12 · 2026'
  },
  'cumpleanos-fiesta': {
    bg: 'linear-gradient(165deg,#fff3c4 0%,#ffd1e3 60%,#c9ecff 100%)',
    ink: '#3b1e54', accent: '#ff4f8b', motif: 'confetti',
    palette: ['#ff4f8b', '#ffc93c', '#19c6c0', '#8e5cff'],
    icon: Cake, kicker: '¡Estás invitado!', name: 'Mateo', date: '12 · 12 · 2026'
  },
  'corporativo-ejecutivo': {
    bg: 'linear-gradient(165deg,#0f1f33 0%,#1d3557 60%,#0a1424 100%)',
    ink: '#e8eef7', accent: '#c9a45a', motif: 'lines',
    palette: ['#c9a45a', '#5d7ea8'],
    icon: Briefcase, kicker: 'Cena de gala', name: 'Aniversario 25', date: '20 · 11 · 2026'
  },
  'graduacion-secundaria': {
    bg: 'linear-gradient(165deg,#04060f 0%,#131d4d 60%,#0a1030 100%)',
    ink: '#f4f6ff', accent: '#f5c84c', motif: 'stars',
    palette: ['#f5c84c', '#ffffff', '#c9d1e3'],
    icon: GraduationCap, kicker: 'Promoción 2026', name: 'Mateo', date: '05 · 12 · 2026'
  },
  navidad: {
    bg: 'linear-gradient(165deg,#0b2d1f 0%,#124d31 55%,#07150f 100%)',
    ink: '#fff6ea', accent: '#f2c14e', motif: 'snow',
    palette: ['#ffffff'],
    icon: TreePine, kicker: 'Fiesta Navideña', name: 'Noche de Navidad', date: '24 · 12 · 2026'
  },
  'navidad-esfera': {
    bg: 'linear-gradient(165deg,#060d1f 0%,#0a1a2e 55%,#2a0a14 100%)',
    ink: '#fff6ea', accent: '#e23a4e', motif: 'snow',
    palette: ['#ffffff'],
    icon: Gift, kicker: 'Posada de Navidad', name: 'Familia Quispe', date: '24 · 12 · 2026'
  },
  'cumpleanos-party': {
    bg: 'linear-gradient(165deg,#ffe3f0 0%,#fff4d6 55%,#d6f0ff 100%)',
    ink: '#3b1e54', accent: '#8e5cff', motif: 'balloons',
    palette: ['#ff4f8b', '#ffc93c', '#19c6c0', '#8e5cff', '#ff8a3d'],
    icon: PartyPopper, kicker: 'Fiesta de cumpleaños', name: 'Mateo', date: '12 · 12 · 2026'
  }
};

/** Escenas de las plantillas originales + las del paquete de temas (themes-pack). */
export const SCENES = { ...BASE_SCENES, ...PACK_SCENES };

// Generador pseudo-aleatorio determinista (render puro y estable)
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeParticles(sceneKey, scene) {
  const seed = [...sceneKey].reduce((acc, ch) => acc + ch.charCodeAt(0), 7);
  const r = seeded(seed);
  // Efectos con cantidad y tamaño propios (en cqw): [cantidad, tamaño mínimo, variación, duración mínima s, variación s]
  const custom = {
    aurora: [4, 45, 30, 12, 8],
    orbs: [8, 5, 8, 9, 8],
    rain: [16, 0.5, 0.3, 1.4, 1.4],
    grid: [8, 1, 1, 5, 4]
  }[scene.motif];
  const count = custom
    ? custom[0]
    : scene.motif === 'balloons' || scene.motif === 'hearts' || scene.motif === 'notes'
      ? 7
      : scene.motif === 'clouds'
        ? 4
        : scene.motif === 'stars' || scene.motif === 'fireflies'
          ? 14
          : 12;
  const big = ['balloons', 'petals', 'confetti', 'hearts', 'notes', 'bubbles', 'clouds', 'pixels', 'leaves'].includes(
    scene.motif
  );

  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: `${(r() * 92 + 2).toFixed(1)}%`,
    y: `${(r() * 88 + 4).toFixed(1)}%`,
    s: `${(custom ? custom[1] + r() * custom[2] : big ? 2.4 + r() * 2.6 : 1.2 + r() * 1.8).toFixed(1)}cqw`,
    dur: `${(custom ? custom[3] + r() * custom[4] : scene.motif === 'stars' || scene.motif === 'fireflies' ? 3 + r() * 4 : scene.motif === 'clouds' ? 16 + r() * 10 : 7 + r() * 7).toFixed(1)}s`,
    delay: `${(-r() * 10).toFixed(1)}s`,
    dx: `${((r() - 0.5) * 14).toFixed(1)}cqw`,
    pc: scene.palette[i % scene.palette.length]
  }));
}

const TemplatePreview = memo(function TemplatePreview({ scene: sceneKey, className = '' }) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  // Pausar animaciones CSS cuando la vista previa no está visible en pantalla
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scene = SCENES[sceneKey] ?? SCENES['boda-cortina'];
  const particles = useMemo(() => makeParticles(sceneKey, scene), [sceneKey, scene]);
  const Icon = scene.icon;

  return (
    <div
      ref={containerRef}
      className={`tp tp--${scene.motif} ${inView ? '' : 'is-paused'} ${className}`}
      style={{ background: scene.bg, '--ink': scene.ink, '--accent': scene.accent }}
      aria-hidden="true"
    >
      {inView &&
        !prefersReducedMotion &&
        particles.map((p) => (
          <i
            key={p.id}
            className="tp-p"
            style={{ '--x': p.x, '--y': p.y, '--s': p.s, '--dur': p.dur, '--delay': p.delay, '--dx': p.dx, '--pc': p.pc }}
          />
        ))}

      {scene.corners && <CornerArt type={scene.corners.type} col={scene.corners.col} />}

      <div className="tp-card">
        {scene.art ? (
          <span className="tp-scene">
            <SceneArt name={scene.art.name} col={scene.art.col} age={scene.art.age} paused={!inView || prefersReducedMotion} />
          </span>
        ) : (
          <span className="tp-ring">
            <Icon />
          </span>
        )}
        <span className="tp-kicker">{scene.kicker}</span>
        <span
          className="tp-name"
          style={
            scene.font
              ? { fontFamily: scene.font.family, textTransform: scene.font.transform, letterSpacing: scene.font.spacing, '--ns': scene.font.ns }
              : undefined
          }
        >
          {scene.name}
        </span>
        <span className="tp-date">{scene.date}</span>
      </div>
    </div>
  );
});

export default TemplatePreview;
