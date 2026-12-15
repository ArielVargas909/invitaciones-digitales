import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../lib/motion.js';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import config from './data/config.json';
import { useClientSlides, useThemeConfig } from '../themeContent';
import { useExtraSlides } from '../ExtraSection';
import Decorations from './components/Decorations';
import Hero from './components/Hero';
import Logistics from './components/Logistics';
import Gallery from './components/Gallery';
import Itinerary from './components/Itinerary';
import Location from './components/Location';
import './styles/botanical.css';

const variantStyles = {
  crystal: {
    wrapper: 'variant-crystal text-[#1F2421]',
    navBtn: 'bg-white/90 text-[#5C7457] border-[#5C7457]/30',
    dotActive: 'bg-[#5C7457]',
    dotInactive: 'bg-[#5C7457]/35'
  },
  velvet: {
    wrapper: 'variant-velvet bg-[#0D1627] text-slate-100',
    navBtn: 'bg-[#14213B]/90 text-[#D4AF37] border-[#D4AF37]/40',
    dotActive: 'bg-[#D4AF37]',
    dotInactive: 'bg-[#D4AF37]/35'
  },
  minimalist: {
    wrapper: 'variant-minimalist bg-[#F4F3F0] text-stone-800',
    navBtn: 'bg-white text-[#C26D53] border-[#C26D53]/30',
    dotActive: 'bg-[#C26D53]',
    dotInactive: 'bg-[#C26D53]/35'
  }
};

const ALL_SLIDES = [Hero, Logistics, Gallery, Itinerary, Location];
const SLIDE_KEYS = ['hero', 'logistics', 'gallery', 'itinerary', 'location'];

export default function BotanicalTheme({ tipoEvento = 'boda' }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  // Selecciona dinámicamente los datos según la prop tipoEvento ('boda' | '15-anos' | 'graduacion' | 'cumpleanos')
  const eventData = useThemeConfig(config[tipoEvento] || config.boda, 'botanical');
  // Invitación de un cliente: se omiten las secciones sin datos (en la demo se ven todas)
  // Las secciones extra del cliente se suman antes de Ubicación
  const slides = useExtraSlides(useClientSlides(ALL_SLIDES, SLIDE_KEYS, eventData), 'botanical');
  const slideCount = useRef(slides.length);
  slideCount.current = slides.length;
  const variant = eventData.variant || 'crystal';
  const currentStyle = variantStyles[variant] || variantStyles.crystal;
  const CurrentSlideComponent = slides[currentSlide] || slides[0];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slideCount.current);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slideCount.current - 1 : prev - 1));

  // Reinicia a la primera diapositiva cuando cambia la ruta / tipoEvento
  useEffect(() => {
    setCurrentSlide(0);
  }, [tipoEvento]);

  // Carrusel automático cada 6 segundos (se desactiva si el usuario prefiere reducir movimiento)
  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount.current);
    }, 6000);
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  // Navegación con flechas del teclado
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') setCurrentSlide((prev) => (prev + 1) % slideCount.current);
      if (e.key === 'ArrowLeft') setCurrentSlide((prev) => (prev === 0 ? slideCount.current - 1 : prev - 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main className={`botanical-theme relative h-[100dvh] w-full overflow-hidden font-sans ${currentStyle.wrapper}`}>
      {/* Capa de decoraciones estáticas al fondo (z-0) */}
      <Decorations tipoEvento={tipoEvento} />

      {/* Diapositivas en capa superior (z-10) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${tipoEvento}-${currentSlide}`}
          initial={{ opacity: 0, x: 80 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -80 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="relative z-10 h-full w-full overflow-y-auto pb-20 flex items-center justify-center"
        >
          <CurrentSlideComponent data={eventData} tipoEvento={tipoEvento} />
        </motion.div>
      </AnimatePresence>

      {/* Flechas laterales de navegación manual */}
      <button
        onClick={prevSlide}
        aria-label="Anterior"
        className={`fixed left-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-20 p-2.5 rounded-full backdrop-blur-sm border shadow-md transition ${currentStyle.navBtn}`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Siguiente"
        className={`fixed right-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-20 p-2.5 rounded-full backdrop-blur-sm border shadow-md transition ${currentStyle.navBtn}`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Indicadores inferiores (puntos) */}
      <div className="fixed bottom-5 left-0 right-0 z-20 flex justify-center items-center gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Ir a diapositiva ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === currentSlide ? `w-8 ${currentStyle.dotActive}` : `w-2 ${currentStyle.dotInactive}`
            }`}
          />
        ))}
      </div>
    </main>
  );
}
