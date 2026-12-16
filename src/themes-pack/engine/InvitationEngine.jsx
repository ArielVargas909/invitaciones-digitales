import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import '../../landing-options/shared/shared.css';
import './engine.css';
import './engine-future.css';
import Particles from './Particles';
import { CornerDecor } from './Scenes';
import { Hero, Logistics, Gallery, Itinerary, Location, extraSlide, FamilySection, SponsorsSection } from './Sections';
import { INTROS } from './Intros';
import { FUTURE_INTROS } from './IntrosFuture';
import { SCENE_INTROS } from './IntrosScene';
import { TRANSITIONS } from './transitions';
import { buildVars } from './defaults';

const ALL_SLIDES = [Hero, Logistics, Gallery, Itinerary, Location];
const ALL_INTROS = { ...INTROS, ...FUTURE_INTROS, ...SCENE_INTROS };

/**
 * Motor genérico de invitación. Recibe una definición de tema (ver themes-pack/themes/*)
 * y construye: apertura (sobre / telón / regalo / sello) → invitación de 5 secciones
 * con transiciones, partículas, tarjetas y marco según el estilo del tema.
 */
export default function InvitationEngine({ theme, guestPass = null, liveSlug = null, watermark = false }) {
  const vars = useMemo(() => buildVars(theme), [theme]);
  const Intro = ALL_INTROS[theme.intro.type];

  const [revealed, setRevealed] = useState(!Intro);
  const [introDone, setIntroDone] = useState(!Intro);
  // Invitación de un cliente: las secciones sin datos no se muestran (para no ver solo el título).
  // Portada y Ubicación se muestran siempre (Ubicación trae el formulario de confirmación).
  const SLIDES = useMemo(() => {
    if (!theme.custom) return ALL_SLIDES;
    const c = theme.content;
    const l = c.logistics || {};
    const hasData = new Map([
      [Logistics, Boolean(l.dress || l.rules?.length || l.gifts || l.parking || l.hashtag || l.wifi)],
      [Gallery, Boolean(c.gallery?.length || c.honorees?.length)],
      [Itinerary, Boolean(c.timeline?.length || c.music?.length || c.games?.length)],
    ]);
    const visible = ALL_SLIDES.filter((S) => hasData.get(S) ?? true);
    // Familia y Padrinos (solo si tienen personas): justo después de la portada
    const people = [c.family?.people?.length && FamilySection, c.sponsors?.people?.length && SponsorsSection].filter(Boolean);
    visible.splice(1, 0, ...people);
    // Secciones que agregó el cliente: van antes de Ubicación (que cierra con la confirmación)
    const extras = (c.extraSections || []).map((_, i) => extraSlide(i));
    return [...visible.slice(0, -1), ...extras, visible[visible.length - 1]];
  }, [theme]);
  const [[current, dir], setPage] = useState([0, 0]);
  const [playing, setPlaying] = useState(false);
  const touchStart = useRef(null);
  const audioRef = useRef(null);

  const paginate = useCallback(
    (step) => {
      if (!revealed) return;
      setPage(([prev]) => [(prev + step + SLIDES.length) % SLIDES.length, step]);
    },
    [revealed, SLIDES.length]
  );
  const goTo = (i) => setPage(([prev]) => [i, i >= prev ? 1 : -1]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') paginate(1);
      if (e.key === 'ArrowLeft') paginate(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paginate]);

  // La música (si el tema define "music") arranca con el primer toque de la apertura
  const handleReveal = () => {
    // La música debe arrancar dentro del toque; el armado pesado de la invitación se hace sin bloquear la animación
    audioRef.current?.play().catch(() => {});
    startTransition(() => setRevealed(true));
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

  const variants = TRANSITIONS[theme.look.transition] ?? TRANSITIONS.rise;
  const CurrentSlide = SLIDES[current] ?? SLIDES[0];

  return (
    <main
      className={`eng-root eng-card--${theme.look.card}`}
      style={vars}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <Particles t={theme} />
      <CornerDecor t={theme} />
      {theme.look.frame !== 'none' && <div className={`eng-frame eng-frame--${theme.look.frame}`} aria-hidden="true" />}

      {theme.music && (
        <>
          <audio
            ref={audioRef}
            src={theme.music}
            loop
            preload="auto"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          <button
            type="button"
            className="eng-music"
            aria-label={playing ? 'Silenciar música' : 'Reproducir música'}
            onClick={() => (audioRef.current?.paused ? audioRef.current.play().catch(() => {}) : audioRef.current?.pause())}
          >
            {playing ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </>
      )}

      {revealed && (
        <>
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={current}
              custom={dir}
              variants={variants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="eng-view"
            >
              <CurrentSlide t={theme} guestPass={guestPass} liveSlug={liveSlug} />
            </motion.div>
          </AnimatePresence>

          <button type="button" onClick={() => paginate(-1)} aria-label="Anterior" className="eng-nav-btn eng-nav-btn--l">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => paginate(1)} aria-label="Siguiente" className="eng-nav-btn eng-nav-btn--r">
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="eng-dots">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir a la sección ${i + 1}`}
                data-active={i === current}
                className="eng-dot"
              />
            ))}
          </div>
        </>
      )}

      {Intro && !introDone && (
        <Intro
          t={theme}
          guestName={guestPass?.name ?? null}
          onReveal={handleReveal}
          onDone={() => setIntroDone(true)}
        />
      )}

      {watermark && (
        <div className="eng-watermark" aria-label="Vista previa en borrador sin pago">
          <span>BORRADOR · SIN PAGO · EVENTOS &amp; PAPEL</span>
          <span>BORRADOR · SIN PAGO · EVENTOS &amp; PAPEL</span>
          <span>BORRADOR · SIN PAGO · EVENTOS &amp; PAPEL</span>
        </div>
      )}
    </main>
  );
}
