import { useCallback, useEffect, useRef, useState } from 'react';
import config from './data/config.json';
import { useClientSlides, useThemeConfig } from '../themeContent';
import { useExtraSlides } from '../ExtraSection';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Decorations from './components/Decorations';
import Balloons from './components/Balloons';
import Intro from './components/Intro';
import Hero from './components/Hero';
import Logistics from './components/Logistics';
import Gallery from './components/Gallery';
import Itinerary from './components/Itinerary';
import Location from './components/Location';
import './styles/birthday-party.css';

const ALL_SLIDES = [Hero, Logistics, Gallery, Itinerary, Location];
const SLIDE_KEYS = ['hero', 'logistics', 'gallery', 'itinerary', 'location'];
// Se muestra siempre aunque no tenga datos (trae un juego o el formulario de asistencia)
const KEEP = ['location'];

const bounce = { type: 'spring', stiffness: 220, damping: 16 };
const P = 900;

// Una transición juguetona distinta para cada sección
const sectionMotion = [
  // 0 · Inicio: aparece con rebote desde pequeño
  {
    initial: { opacity: 0, scale: 0.3, rotate: -8 },
    animate: { opacity: 1, scale: 1, rotate: 0, transition: bounce },
    exit: { opacity: 0, scale: 0.6, transition: { duration: 0.22 } }
  },
  // 1 · Detalles: entra girando desde la izquierda
  {
    initial: { opacity: 0, x: -120, rotate: -10 },
    animate: { opacity: 1, x: 0, rotate: 0, transition: bounce },
    exit: { opacity: 0, x: 120, rotate: 10, transition: { duration: 0.22 } }
  },
  // 2 · Galería: sube desde abajo como un resorte
  {
    initial: { opacity: 0, y: 160 },
    animate: { opacity: 1, y: 0, transition: bounce },
    exit: { opacity: 0, y: -120, transition: { duration: 0.22 } }
  },
  // 3 · Programa: volteo 3D
  {
    initial: { opacity: 0, rotateX: -80, transformPerspective: P },
    animate: { opacity: 1, rotateX: 0, transformPerspective: P, transition: bounce },
    exit: { opacity: 0, rotateX: 80, transformPerspective: P, transition: { duration: 0.22 } }
  },
  // 4 · Ubicación: cae desde arriba con rebote
  {
    initial: { opacity: 0, y: -160, scale: 0.9 },
    animate: { opacity: 1, y: 0, scale: 1, transition: bounce },
    exit: { opacity: 0, y: 140, scale: 0.9, transition: { duration: 0.22 } }
  }
];

const DOT_COLORS = ['#ff4f8b', '#ffc93c', '#19c6c0', '#8e5cff', '#ff8a3d'];

export default function BirthdayPartyTheme() {
  const [phase, setPhase] = useState('gift'); // 'gift' | 'party'
  const [current, setCurrent] = useState(0);
  // Invitación de un cliente: se omiten las secciones sin datos (en la demo se ven todas)
  // Las secciones extra del cliente se suman antes de Ubicación
  const slides = useExtraSlides(useClientSlides(ALL_SLIDES, SLIDE_KEYS, useThemeConfig(config), KEEP), 'birthday-party');
  const slideCount = useRef(slides.length);
  slideCount.current = slides.length;
  const touchStart = useRef(null);

  const paginate = useCallback(
    (step) => {
      if (phase !== 'party') return;
      setCurrent((prev) => (prev + step + slideCount.current) % slideCount.current);
    },
    [phase]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') paginate(1);
      if (e.key === 'ArrowLeft') paginate(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paginate]);

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) paginate(dx < 0 ? 1 : -1);
  };

  const CurrentSlide = slides[current] || slides[0];

  return (
    <div
      className="bp-theme relative h-[100dvh] w-full overflow-hidden font-sans"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <Decorations />

      <AnimatePresence mode="wait">
        {phase === 'gift' ? (
          <Intro key="gift" onOpen={() => setPhase('party')} />
        ) : (
          <motion.div
            key="party"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Globos: suben desde abajo y se quedan arriba; se pueden reventar */}
            <Balloons />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current}
                className="relative z-10 flex h-full w-full overflow-y-auto pb-24 pt-28"
                initial={sectionMotion[current % sectionMotion.length].initial}
                animate={sectionMotion[current % sectionMotion.length].animate}
                exit={sectionMotion[current % sectionMotion.length].exit}
              >
                <CurrentSlide />
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Anterior"
              className="bp-nav fixed left-2 bottom-3 sm:bottom-auto sm:top-1/2 z-20 sm:-translate-y-1/2 rounded-full p-2.5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Siguiente"
              className="bp-nav fixed right-2 bottom-3 sm:bottom-auto sm:top-1/2 z-20 sm:-translate-y-1/2 rounded-full p-2.5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="fixed bottom-6 left-0 right-0 z-20 flex items-center justify-center gap-2.5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={`Ir a la sección ${i + 1}`}
                  data-active={i === current}
                  className="bp-dot"
                  style={{ '--c': DOT_COLORS[i % DOT_COLORS.length] }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
