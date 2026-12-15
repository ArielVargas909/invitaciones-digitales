import { useCallback, useEffect, useRef, useState } from 'react';
import config from './data/config.json';
import { useClientSlides, useThemeConfig } from '../themeContent';
import { useExtraSlides } from '../ExtraSection';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Decorations from './components/Decorations';
import Hero from './components/Hero';
import Logistics from './components/Logistics';
import Gallery from './components/Gallery';
import Itinerary from './components/Itinerary';
import Location from './components/Location';
import './styles/highschool-grad.css';

const ALL_SLIDES = [Hero, Logistics, Gallery, Itinerary, Location];
const SLIDE_KEYS = ['hero', 'logistics', 'gallery', 'itinerary', 'location'];
// Se muestra siempre aunque no tenga datos (trae un juego o el formulario de asistencia)
const KEEP = ['logistics'];

// Transición dinámica acelerada por GPU (transform y opacity, sin filter: blur)
const slideVariants = {
  enter: (dir) => ({
    x: dir >= 0 ? 90 : -90,
    opacity: 0,
    scale: 0.92,
    rotateY: dir >= 0 ? 14 : -14,
    transformPerspective: 900
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    rotateY: 0,
    transformPerspective: 900
  },
  exit: (dir) => ({
    x: dir >= 0 ? -90 : 90,
    opacity: 0,
    scale: 0.92,
    rotateY: dir >= 0 ? -14 : 14,
    transformPerspective: 900
  })
};

export default function HighschoolGradTheme() {
  const [[current, direction], setPage] = useState([0, 0]);
  // Invitación de un cliente: se omiten las secciones sin datos (en la demo se ven todas)
  // Las secciones extra del cliente se suman antes de Ubicación
  const slides = useExtraSlides(useClientSlides(ALL_SLIDES, SLIDE_KEYS, useThemeConfig(config), KEEP), 'highschool-grad');
  const slideCount = useRef(slides.length);
  slideCount.current = slides.length;
  const touchStart = useRef(null);

  const paginate = useCallback((step) => {
    setPage(([prev]) => [(prev + step + slideCount.current) % slideCount.current, step]);
  }, []);

  const goTo = (index) => setPage(([prev]) => [index, index >= prev ? 1 : -1]);

  // Navegación con teclado
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') paginate(1);
      if (e.key === 'ArrowLeft') paginate(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paginate]);

  // Gesto de deslizar en móvil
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
      className="hsg-theme relative h-[100dvh] w-full overflow-hidden font-sans"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <Decorations />

      {/* Destello dorado que cruza la pantalla en cada cambio de diapositiva */}
      {current >= 0 && direction !== 0 && <div key={`sweep-${current}`} className="hsg-sweep" aria-hidden="true" />}

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={current}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex h-full w-full overflow-y-auto pb-20 pt-12"
        >
          <CurrentSlide />
        </motion.div>
      </AnimatePresence>

      <button
        type="button"
        onClick={() => paginate(-1)}
        aria-label="Anterior"
        className="hsg-nav fixed left-2 bottom-3 sm:bottom-auto sm:top-1/2 z-20 sm:-translate-y-1/2 rounded-full p-2.5"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => paginate(1)}
        aria-label="Siguiente"
        className="hsg-nav fixed right-2 bottom-3 sm:bottom-auto sm:top-1/2 z-20 sm:-translate-y-1/2 rounded-full p-2.5"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="fixed bottom-6 left-0 right-0 z-20 flex items-center justify-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Ir a la diapositiva ${i + 1}`}
            data-active={i === current}
            className="hsg-dot"
          />
        ))}
      </div>
    </div>
  );
}
