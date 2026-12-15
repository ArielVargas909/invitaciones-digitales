import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import Countdown from './Countdown';
import { QuinceaneraSilhouetteSVG } from '../../botanical/components/InteractiveExperience';

// Mariposa delicada en tonos rosa pastel y oro rosa
const ButterflySVG = ({ className }) => (
  <svg viewBox="0 0 80 70" fill="none" className={className}>
    <path
      d="M38,38 C20,8 2,12 6,32 C9,44 24,46 38,42 Z"
      fill="#FBCFE8"
      stroke="#9D5C63"
      strokeWidth="1.5"
    />
    <path
      d="M42,38 C60,8 78,12 74,32 C71,44 56,46 42,42 Z"
      fill="#FCE7F3"
      stroke="#9D5C63"
      strokeWidth="1.5"
    />
    <path
      d="M38,42 C24,46 14,58 22,64 C30,68 37,56 39,45 Z"
      fill="#F9A8D4"
      stroke="#9D5C63"
      strokeWidth="1.2"
    />
    <path
      d="M42,42 C56,46 66,58 58,64 C50,68 43,56 41,45 Z"
      fill="#FBCFE8"
      stroke="#9D5C63"
      strokeWidth="1.2"
    />
    <line x1="40" y1="28" x2="40" y2="52" stroke="#6B3A3E" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export default function Hero() {
  const { event, locations } = useThemeConfig(config);
  const mainLocation = locations && locations[1] ? locations[1] : locations?.[0];

  const dressColors = [
    { name: 'Dorado Real', color: '#C58F2B' },
    { name: 'Rosa Princesa', color: '#DB2777' },
    { name: 'Silueta Clásica', color: '#27272A' },
    { name: 'Azul Estelar', color: '#2563EB' }
  ];
  const [dressIdx, setDressIdx] = useState(0);
  const [magicSparks, setMagicSparks] = useState([]);

  const handleSilhouetteClick = () => {
    setDressIdx((prev) => (prev + 1) % dressColors.length);
    const sparks = Array.from({ length: 7 }).map((_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 200 - 100,
      y: -(Math.random() * 140 + 40),
      emoji: i % 2 === 0 ? '🦋' : '✨'
    }));
    setMagicSparks((prev) => [...prev, ...sparks]);
    setTimeout(() => {
      setMagicSparks((prev) => prev.slice(sparks.length));
    }, 1600);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-8 text-center max-w-lg mx-auto w-full">
      {/* Silueta Interactiva de Quinceañera (claramente visible y animada al tocar) */}
      <div
        onClick={handleSilhouetteClick}
        className="relative cursor-pointer flex flex-col items-center mb-2 group"
        title="Toca para cambiar el color del vestido y liberar mariposas"
      >
        <motion.div
          key={dressIdx}
          initial={{ scale: 0.93 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          className="drop-shadow-[0_10px_20px_rgba(197,143,43,0.3)]"
        >
          <QuinceaneraSilhouetteSVG
            className="w-44 h-56 md:w-52 md:h-64 transition-transform duration-300 group-hover:scale-105"
            dressColor={dressColors[dressIdx].color}
            foldColor="#FFFFFF"
          />
        </motion.div>

        <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-sans uppercase tracking-wider px-3 py-1 rounded-full gala-card gala-accent font-semibold shadow-sm">
          <Sparkles className="w-3 h-3" />
          Toca el vestido ({dressColors[dressIdx].name})
        </span>

        <AnimatePresence>
          {magicSparks.map((s) => (
            <motion.span
              key={s.id}
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
              animate={{ opacity: 0, x: s.x, y: s.y, scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="pointer-events-none absolute top-1/2 left-1/2 text-xl"
            >
              {s.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Tipografía Dorada 3D "Mis 15 años" con mariposa lateral */}
      <div className="relative flex flex-col items-center my-1">
        <ButterflySVG className="absolute -left-16 top-1/2 -translate-y-1/2 w-12 h-12 transform rotate-12 drop-shadow-sm" />
        <span className="font-script gala-gold-3d-text text-5xl md:text-6xl leading-tight px-2">
          Mis
        </span>
        <span className="font-serif italic gala-gold-3d-text text-5xl md:text-6xl font-bold leading-none my-0.5 px-2">
          15
        </span>
        <span className="font-script gala-gold-3d-text text-5xl md:text-6xl leading-tight -mt-1 px-2">
          años
        </span>
      </div>

      {/* Nombre de la Quinceañera y lugar */}
      <h1 className="font-serif text-2xl md:text-3xl tracking-[0.2em] uppercase gala-accent font-semibold mt-1 mb-1">
        {event.title}
      </h1>
      {mainLocation && (
        <p className="font-sans text-xs tracking-widest uppercase opacity-80 mb-3">
          {mainLocation.name} • {mainLocation.time}
        </p>
      )}

      {/* Contador compacto */}
      <div className="w-full max-w-sm">
        <Countdown />
      </div>
    </div>
  );
}
