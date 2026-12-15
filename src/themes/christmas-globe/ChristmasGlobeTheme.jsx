import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Snowflake } from 'lucide-react';
import config from './data/config.json';
import { useClientSlides, useThemeConfig } from '../themeContent';
import { useExtraSlides } from '../ExtraSection';
import Decorations, { GlobeSnow } from './components/Decorations';
import Intro from './components/Intro';
import MusicPlayer from './components/MusicPlayer';
import Hero from './components/Hero';
import Logistics from './components/Logistics';
import Gallery from './components/Gallery';
import Itinerary from './components/Itinerary';
import Location from './components/Location';
import './styles/christmas-globe.css';

const ALL_SLIDES = [Hero, Logistics, Gallery, Itinerary, Location];
const SLIDE_KEYS = ['hero', 'logistics', 'gallery', 'itinerary', 'location'];

// Una transición distinta para cada sector de la invitación
const P = 900;
const sectionMotion = [
  // 0 · Inicio: zoom mágico acelerado por GPU (sin filter: blur)
  {
    initial: { opacity: 0, scale: 0.65 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.2 }
  },
  // 1 · Detalles: desliza desde la derecha con giro
  {
    initial: { opacity: 0, x: 90, rotate: 7 },
    animate: { opacity: 1, x: 0, rotate: 0 },
    exit: { opacity: 0, x: -90, rotate: -7 }
  },
  // 2 · Galería: volteo 3D
  {
    initial: { opacity: 0, rotateY: 90, transformPerspective: P },
    animate: { opacity: 1, rotateY: 0, transformPerspective: P },
    exit: { opacity: 0, rotateY: -90, transformPerspective: P }
  },
  // 3 · Cronograma: sube desde abajo
  {
    initial: { opacity: 0, y: 80 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -80 }
  },
  // 4 · Ubicación: cae desde arriba como un copo
  {
    initial: { opacity: 0, y: -80, scale: 0.9 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 80, scale: 0.9 }
  }
];

export default function ChristmasGlobeTheme() {
  const [phase, setPhase] = useState('intro'); // 'intro' | 'invite'
  const [current, setCurrent] = useState(0);
  // Invitación de un cliente: se omiten las secciones sin datos (en la demo se ven todas)
  // Las secciones extra del cliente se suman antes de Ubicación
  const slides = useExtraSlides(useClientSlides(ALL_SLIDES, SLIDE_KEYS, useThemeConfig(config)), 'christmas-globe');
  const slideCount = useRef(slides.length);
  slideCount.current = slides.length;
  const [shaking, setShaking] = useState(false);
  const musicRef = useRef(null);
  const touchStart = useRef(null);
  const shakeTimer = useRef(null);
  const music = useThemeConfig(config).music;

  const paginate = useCallback(
    (step) => {
      if (phase !== 'invite') return;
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

  useEffect(() => () => clearTimeout(shakeTimer.current), []);

  const shake = () => {
    setShaking(true);
    clearTimeout(shakeTimer.current);
    shakeTimer.current = setTimeout(() => setShaking(false), 2000);
  };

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
      className="cg-theme relative h-[100dvh] w-full overflow-hidden font-sans"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <Decorations />

      <MusicPlayer ref={musicRef} src={music?.src} volume={music?.volume} loop={music?.loop} />

      <AnimatePresence mode="wait">
        {phase === 'intro' ? (
          <Intro key="intro" onTreeTap={() => musicRef.current?.play()} onOpen={() => setPhase('invite')} />
        ) : (
          <motion.div
            key="invite"
            className="cg-invite"
            initial={{ opacity: 0, y: -60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Cinta de la que cuelga la esfera */}
            <div className="cg-string" aria-hidden="true" />

            <div className={`cg-bauble ${shaking ? 'is-shaking' : ''}`}>
              <div className="cg-cap" aria-hidden="true">
                <span className="cg-cap-ring" />
              </div>

              <div className="cg-globe">
                <GlobeSnow />
                <div className="cg-globe-hills" aria-hidden="true" />

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current}
                    className="cg-globe-content"
                    initial={sectionMotion[current % sectionMotion.length].initial}
                    animate={sectionMotion[current % sectionMotion.length].animate}
                    exit={sectionMotion[current % sectionMotion.length].exit}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <CurrentSlide />
                  </motion.div>
                </AnimatePresence>

                <div className="cg-globe-shine" aria-hidden="true" />
              </div>
            </div>

            {/* Navegación */}
            <div className="cg-nav">
              <button type="button" onClick={() => paginate(-1)} aria-label="Anterior" className="cg-nav-btn">
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="cg-dots">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={`Ir a la sección ${i + 1}`}
                    data-active={i === current}
                    data-tone={i % 2 === 0 ? 'red' : 'gold'}
                    className="cg-dot"
                  />
                ))}
              </div>

              <button type="button" onClick={() => paginate(1)} aria-label="Siguiente" className="cg-nav-btn">
                <ChevronRight className="h-5 w-5" />
              </button>

              <button type="button" onClick={shake} aria-label="Agitar la esfera" className="cg-nav-btn cg-shake-btn">
                <Snowflake className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
