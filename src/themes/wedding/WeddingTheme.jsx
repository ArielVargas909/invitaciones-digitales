import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import baseConfig from './data/config.json';
import { useClientSlides, useThemeConfig } from '../themeContent';
import { useExtraSlides } from '../ExtraSection';
import Decorations from './components/Decorations';
import Hero from './components/Hero';
import Logistics from './components/Logistics';
import Gallery from './components/Gallery';
import Itinerary from './components/Itinerary';
import Location from './components/Location';
import './styles/wedding.css';

const ALL_SLIDES = [
  { id: 'hero', label: 'Portada', Component: Hero },
  { id: 'logistics', label: 'Detalles', Component: Logistics },
  { id: 'gallery', label: 'Galería', Component: Gallery },
  { id: 'itinerary', label: 'Itinerario', Component: Itinerary },
  { id: 'location', label: 'Ubicación', Component: Location }
];
// Nombre de cada sección para decidir si tiene datos (Detalles trae cuenta regresiva y brindis: siempre se ve)
const SLIDE_KEYS = ['hero', 'logistics', 'gallery', 'itinerary', 'location'];

// Secciones extra del cliente con el formato de diapositiva de este diseño
const toWeddingSlide = (Component, i, section) => ({ id: `extra-${i}`, label: section.title, Component });
const KEEP = ['logistics'];

// Curva de inercia física: cubic-bezier(0.22, 1, 0.36, 1)
const INERTIA_EASE = [0.22, 1, 0.36, 1];

// Carrusel de Profundidad (Scale-Fade):
// La vista saliente se encoge (scale: 0.95) y se desvanece (opacity: 0),
// mientras la nueva vista se desliza suavemente desde abajo superponiéndose (zIndex superior).
const depthVariants = {
  enter: (direction) => ({
    opacity: 0,
    y: direction >= 0 ? 72 : -56,
    scale: 1,
    zIndex: 20
  }),
  center: {
    opacity: 1,
    y: 0,
    scale: 1,
    zIndex: 20
  },
  exit: {
    opacity: 0,
    y: 0,
    scale: 0.95,
    zIndex: 10
  }
};

export default function WeddingTheme() {
  const config = useThemeConfig(baseConfig, 'wedding');
  // Invitación de un cliente: se omiten las secciones sin datos (en la demo se ven todas)
  const SLIDES = useExtraSlides(useClientSlides(ALL_SLIDES, SLIDE_KEYS, config, KEEP), 'wedding', toWeddingSlide);
  const slideCount = useRef(SLIDES.length);
  slideCount.current = SLIDES.length;
  const [[currentSlide, direction], setSlideState] = useState([0, 1]);
  const touchStartRef = useRef(null);

  const paginate = useCallback((step) => {
    setSlideState(([prev]) => [
      (prev + step + slideCount.current) % slideCount.current,
      step
    ]);
  }, []);

  const goToSlide = (targetIndex) => {
    setSlideState(([prev]) => [
      targetIndex,
      targetIndex >= prev ? 1 : -1
    ]);
  };

  // Soporte de navegación con teclado (Flechas)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') paginate(1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') paginate(-1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paginate]);

  // Soporte táctil para móviles
  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      paginate(dx < 0 ? 1 : -1);
    }
  };

  const activeSlide = SLIDES[currentSlide] || SLIDES[0];
  const ActiveSlideComponent = activeSlide.Component;

  return (
    <div
      className="wedding-theme"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Capa de Fondo Orgánico: Lluvia de pétalos CSS, encaje botánico y siluetas de aves */}
      <Decorations />

      {/* Escenario del Carrusel de Profundidad (Scale-Fade con superposición) */}
      <div className="wedding-stage relative z-10">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={activeSlide.id}
            custom={direction}
            variants={depthVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: 0.72,
              ease: INERTIA_EASE
            }}
            className="wedding-slide-layer pb-24 pt-12"
          >
            <ActiveSlideComponent data={config} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controles laterales con inercia cubic-bezier(0.22, 1, 0.36, 1) */}
      <button
        type="button"
        onClick={() => paginate(-1)}
        aria-label="Sección anterior"
        className="wedding-nav-btn fixed left-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-30 p-2.5 sm:p-3 rounded-full"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => paginate(1)}
        aria-label="Siguiente sección"
        className="wedding-nav-btn fixed right-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-30 p-2.5 sm:p-3 rounded-full"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Indicadores inferiores de sección */}
      <nav
        aria-label="Secciones de la invitación"
        className="fixed bottom-5 left-0 right-0 z-30 flex items-center justify-center gap-3 px-4"
      >
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#FFFDF9]/85 border border-[#C5A059]/35 shadow-md backdrop-blur-md">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Ir a ${slide.label}`}
              data-active={idx === currentSlide}
              className="wedding-dot w-2.5"
            />
          ))}
        </div>
      </nav>
    </div>
  );
}
