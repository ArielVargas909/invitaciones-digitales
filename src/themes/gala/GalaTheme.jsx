import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import config from './data/config.json';
import { useClientSlides, useThemeConfig } from '../themeContent';
import { useExtraSlides } from '../ExtraSection';
import Hero from './components/Hero';
import Logistics from './components/Logistics';
import Gallery from './components/Gallery';
import Itinerary from './components/Itinerary';
import Location from './components/Location';
import './styles/gala.css';

// Silueta vectorial de Quinceañera sosteniendo el vestido de gala (basada en la imagen de referencia)
const QuinceaneraSilhouette = ({ className }) => (
  <svg viewBox="0 0 400 500" fill="currentColor" className={className}>
    {/* Moño alto y peinado con mechones sueltos */}
    <circle cx="182" cy="34" r="18" />
    <path d="M166,26 C160,16 175,10 186,16" stroke="currentColor" strokeWidth="2" fill="none" />
    <path d="M174,48 C166,52 165,60 170,64" stroke="currentColor" strokeWidth="1.8" fill="none" />
    {/* Cabeza de perfil mirando ligeramente a la derecha */}
    <path d="M180,30 C202,28 218,40 218,56 C218,62 221,66 219,70 C217,74 218,78 215,82 C212,86 205,86 201,85 L202,98 L178,98 L180,76 C173,70 170,56 174,42 Z" />
    {/* Mechón fino en la frente */}
    <path d="M214,42 C222,48 223,58 218,64" stroke="currentColor" strokeWidth="1.5" fill="none" />

    {/* Cuello, hombros, brazos extendidos y torso/corsé */}
    <path d="
      M178,95
      C168,100 152,102 142,108
      C132,115 124,138 114,156
      C102,175 76,184 56,196
      L48,206
      L64,204
      C86,194 114,184 128,166
      C138,150 146,130 154,122
      C156,142 164,162 168,180
      L232,180
      C236,162 244,142 246,122
      C254,130 262,150 272,166
      C286,184 314,194 336,204
      L352,206
      L344,196
      C324,184 298,175 286,156
      C276,138 268,115 258,108
      C248,102 232,100 222,95
      Z
    " />

    {/* Gran falda de gala sostenida por ambas manos con caída ondulada */}
    <path d="
      M168,178
      C150,202 132,248 110,252
      C88,255 72,226 54,200
      L10,335
      C14,348 34,355 32,374
      C30,396 42,415 58,430
      C76,448 92,462 104,468
      L102,478
      C128,486 154,490 182,484
      C212,480 250,488 286,478
      L284,468
      C300,448 320,425 342,398
      C362,374 374,358 370,342
      C366,332 356,326 358,318
      C362,312 378,320 392,314
      L346,200
      C328,226 312,255 290,252
      C268,248 250,202 232,178
      Z
    " />

    {/* Tacones en la base inferior */}
    <path d="M168,480 L172,496 L186,496 L188,482 Z" />
    <path d="M192,482 L192,498 L195,498 L196,482 Z" />
    <path d="M200,482 L201,498 L204,498 L204,482 Z" />
    <path d="M206,482 L210,498 L226,498 L222,480 Z" />

    {/* Líneas de luz / pliegues del vestido y espalda */}
    <path d="M188,124 C185,136 186,148 190,156" stroke="var(--theme-bg)" strokeWidth="1.8" fill="none" opacity="0.85" />
    <path d="M210,124 C213,136 212,148 208,156" stroke="var(--theme-bg)" strokeWidth="1.8" fill="none" opacity="0.85" />
    <path d="M82,240 C94,264 112,272 130,266" stroke="var(--theme-bg)" strokeWidth="2" fill="none" opacity="0.85" />
    <path d="M86,274 C100,290 118,292 132,282" stroke="var(--theme-bg)" strokeWidth="1.8" fill="none" opacity="0.85" />
    <path d="M262,248 C282,272 304,276 322,268" stroke="var(--theme-bg)" strokeWidth="2" fill="none" opacity="0.85" />
    <path d="M242,262 C264,296 292,312 318,310" stroke="var(--theme-bg)" strokeWidth="2" fill="none" opacity="0.85" />
  </svg>
);

// Ramillete de Rosas Rosadas/Fucsias con hojas y filigrana dorada para las esquinas
const PinkRosesCorner = ({ className }) => (
  <svg viewBox="0 0 260 260" fill="none" className={className}>
    <path d="M90,18 C135,10 165,45 140,70 C120,90 95,65 115,45" stroke="#D4AF37" strokeWidth="1.8" fill="none" opacity="0.8" />
    <path d="M18,125 C10,165 40,195 65,170 C82,152 60,130 42,148" stroke="#D4AF37" strokeWidth="1.8" fill="none" opacity="0.8" />

    <path d="M95,45 C135,35 155,55 135,80 C110,95 85,75 95,45 Z" fill="#3F6212" />
    <path d="M35,115 C55,155 35,185 12,165 C0,140 15,105 35,115 Z" fill="#4D7C0F" />
    <path d="M115,95 C150,95 165,120 140,138 C115,148 95,120 115,95 Z" fill="#65A30D" opacity="0.85" />

    <g transform="translate(58, 56)">
      <circle cx="0" cy="0" r="54" fill="#F472B6" />
      <circle cx="-4" cy="-4" r="44" fill="#EC4899" />
      <path d="M-32,-10 C-20,-38 25,-38 35,-8 C42,20 12,38 -15,32 C-38,25 -40,2 -32,-10 Z" fill="#F9A8D4" />
      <circle cx="-2" cy="-2" r="26" fill="#DB2777" />
      <path d="M-18,-6 C-8,-22 16,-20 20,-3 C22,12 5,22 -10,18 C-22,12 -22,0 -18,-6 Z" fill="#F472B6" />
      <circle cx="0" cy="0" r="12" fill="#BE185D" />
      <path d="M-6,-2 C-2,-8 6,-8 8,-1 C8,5 2,8 -4,6 Z" fill="#FBCFE8" />
    </g>

    <g transform="translate(128, 30) scale(0.58)">
      <circle cx="0" cy="0" r="42" fill="#F9A8D4" />
      <circle cx="0" cy="0" r="30" fill="#EC4899" />
      <circle cx="0" cy="0" r="16" fill="#BE185D" />
      <circle cx="-2" cy="-2" r="7" fill="#FBCFE8" />
    </g>

    <g transform="translate(30, 128) scale(0.62)">
      <circle cx="0" cy="0" r="42" fill="#F472B6" />
      <circle cx="0" cy="0" r="30" fill="#DB2777" />
      <circle cx="0" cy="0" r="16" fill="#9D174D" />
      <circle cx="-2" cy="-2" r="7" fill="#F9A8D4" />
    </g>

    <g transform="translate(24, 192) scale(0.48)">
      <circle cx="0" cy="0" r="40" fill="#FBCFE8" />
      <circle cx="0" cy="0" r="26" fill="#F472B6" />
      <circle cx="0" cy="0" r="13" fill="#DB2777" />
    </g>
  </svg>
);

const variantStyles = {
  'classic-gold': {
    wrapper: 'variant-classic-gold',
    frameBorder: 'border-[#D4AF37]/65',
    silhouetteColor: 'text-[#C58F2B]/30',
    navBtn: 'bg-white/90 border-[#D4AF37]/60 text-[#B8860B] hover:bg-pink-50',
    dotActive: 'bg-[#C58F2B]',
    dotInactive: 'bg-[#C58F2B]/35'
  },
  'neon-garden': {
    wrapper: 'variant-neon-garden',
    frameBorder: 'border-pink-500/45',
    silhouetteColor: 'text-pink-500/30',
    navBtn: 'bg-zinc-900/90 border-pink-500/40 text-pink-400 hover:bg-zinc-800',
    dotActive: 'bg-pink-500',
    dotInactive: 'bg-pink-500/35'
  },
  'starry-night': {
    wrapper: 'variant-starry-night',
    frameBorder: 'border-[#D4AF37]/45',
    silhouetteColor: 'text-[#D4AF37]/30',
    navBtn: 'bg-[#1C2541]/90 border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#27345B]',
    dotActive: 'bg-[#D4AF37]',
    dotInactive: 'bg-[#D4AF37]/35'
  }
};

const ALL_SLIDES = [Hero, Logistics, Gallery, Itinerary, Location];
const SLIDE_KEYS = ['hero', 'logistics', 'gallery', 'itinerary', 'location'];

export default function GalaTheme() {
  const [currentSlide, setCurrentSlide] = useState(0);
  // Invitación de un cliente: se omiten las secciones sin datos (en la demo se ven todas)
  // Las secciones extra del cliente se suman antes de Ubicación
  const slides = useExtraSlides(useClientSlides(ALL_SLIDES, SLIDE_KEYS, useThemeConfig(config)), 'gala');
  const slideCount = useRef(slides.length);
  slideCount.current = slides.length;
  const variant = config.variant || 'classic-gold';
  const currentStyle = variantStyles[variant] || variantStyles['classic-gold'];
  const CurrentSlideComponent = slides[currentSlide] || slides[0];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slideCount.current);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slideCount.current - 1 : prev - 1));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount.current);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`gala-theme relative h-[100dvh] w-full overflow-hidden font-serif ${currentStyle.wrapper}`}>
      {/* Capa estática inferior (z-0): Marco dorado, silueta de quinceañera al centro y rosas en esquinas */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden flex items-center justify-center">
        {/* Silueta de Quinceañera de fondo */}
        <QuinceaneraSilhouette
          className={`w-[340px] h-[420px] md:w-[440px] md:h-[540px] transition-colors duration-500 ${currentStyle.silhouetteColor}`}
        />

        {/* Marco lineal dorado lateral */}
        <div className={`absolute inset-3 md:inset-5 border-2 rounded-xl ${currentStyle.frameBorder}`} />
        <div className={`absolute inset-4 md:inset-6 border rounded-lg opacity-50 ${currentStyle.frameBorder}`} />

        {/* Rosas esquina superior izquierda */}
        <PinkRosesCorner className="absolute -top-3 -left-3 w-52 h-52 md:w-64 md:h-64 drop-shadow-md" />

        {/* Rosas esquina inferior derecha */}
        <PinkRosesCorner className="absolute -bottom-3 -right-3 w-52 h-52 md:w-64 md:h-64 transform rotate-180 drop-shadow-md" />
      </div>

      {/* Diapositivas en capa superior (z-10) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, x: 80 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -80 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="relative z-10 h-full w-full overflow-y-auto pb-20 flex items-center justify-center"
        >
          <CurrentSlideComponent />
        </motion.div>
      </AnimatePresence>

      {/* Flechas laterales de navegación manual */}
      <button
        onClick={prevSlide}
        aria-label="Anterior"
        className={`fixed left-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-20 p-2.5 rounded-full border shadow-md transition ${currentStyle.navBtn}`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Siguiente"
        className={`fixed right-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-20 p-2.5 rounded-full border shadow-md transition ${currentStyle.navBtn}`}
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
    </div>
  );
}
