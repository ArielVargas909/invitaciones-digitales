import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCcw, Sparkles, Pause, Play } from 'lucide-react';
import { BRAND_LOGO, BRAND_LOGO_2X, BRAND_LOGO_SRCSET } from '../shared/contact';
import { TEMPLATES } from '../shared/templates';

// Importación diferida de las invitaciones REALES completas para mostrarlas en vivo en el video
const WeddingTheme = lazy(() => import('../../themes/wedding/WeddingTheme'));
const GalaTheme = lazy(() => import('../../themes/gala/GalaTheme'));
const HighschoolGradTheme = lazy(() => import('../../themes/highschool-grad/HighschoolGradTheme'));
const ChristmasTheme = lazy(() => import('../../themes/christmas/ChristmasTheme'));
const BotanicalTheme = lazy(() => import('../../themes/botanical/BotanicalTheme'));
const AcademicTheme = lazy(() => import('../../themes/academic/AcademicTheme'));

const LIVE_INVITATIONS = [
  {
    id: 'wedding',
    badge: 'Bodas · Marfil & Palo Rosa',
    title: 'Camila & Sebastián',
    Component: WeddingTheme,
    props: {}
  },
  {
    id: 'gala',
    badge: '15 Años · Gala Rosa & Oro',
    title: 'Mis 15 Años · Valentina',
    Component: GalaTheme,
    props: {}
  },
  {
    id: 'highschool-grad',
    badge: 'Graduación · Promoción',
    title: 'Promoción 2026',
    Component: HighschoolGradTheme,
    props: {}
  },
  {
    id: 'christmas',
    badge: 'Navidad · Luces & Nieve',
    title: 'Noche de Navidad',
    Component: ChristmasTheme,
    props: {}
  },
  {
    id: 'botanical-boda',
    badge: 'Bodas · Estilo Botánico',
    title: 'Boda Botánica',
    Component: BotanicalTheme,
    props: { tipoEvento: 'boda' }
  },
  {
    id: 'academic-grad',
    badge: 'Graduación · Art Déco Dorado',
    title: 'Gala de Graduación',
    Component: AcademicTheme,
    props: {}
  }
];

/**
 * Componente temporal e independiente para grabar pantalla en formato 9:16 (TikTok / Reels).
 * Renderiza la VISTA PREVIA REAL de las invitaciones completas (con su portada, partículas,
 * cuenta regresiva y transición automática a su segunda sección) en lugar de la tarjeta del catálogo.
 */
export default function VideoPresentation({ open, onClose }) {
  // step 0 = Intro | step 1..LIVE_INVITATIONS.length = Invitaciones Reales | último step = Outro
  const totalSteps = LIVE_INVITATIONS.length + 2;
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const stageRef = useRef(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Gestión accesible del diálogo (Escape, focus trap y retorno de foco)
  useEffect(() => {
    if (!open) return undefined;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusTimer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el instanceof HTMLElement && el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  // Avance automático entre etapas de la presentación
  useEffect(() => {
    if (!open) {
      setStep(0);
      setPaused(false);
      return undefined;
    }

    if (paused || step >= totalSteps - 1) return undefined;

    // 2.5s para la portada inicial y 3.8s para cada invitación real (para ver Portada + cambio de sección)
    const duration = step === 0 ? 2500 : 3800;
    const timer = setTimeout(() => {
      setStep((s) => Math.min(s + 1, totalSteps - 1));
    }, duration);

    return () => clearTimeout(timer);
  }, [open, step, paused, totalSteps, runKey]);

  // A mitad de cada invitación real (1.85s), avanza automáticamente a su 2da diapositiva
  // para que en el video de TikTok/Reels se vea también la transición interna de la invitación.
  useEffect(() => {
    if (!open || paused || step === 0 || step >= totalSteps - 1) return undefined;

    const slideTimer = setTimeout(() => {
      const nextBtn = stageRef.current?.querySelector('button[aria-label*="Siguiente"]');
      if (nextBtn) {
        nextBtn.click();
      }
    }, 1850);

    return () => clearTimeout(slideTimer);
  }, [open, step, paused, totalSteps, runKey]);

  if (!open) return null;

  const isIntro = step === 0;
  const isOutro = step === totalSteps - 1;
  const currentInvite = !isIntro && !isOutro ? LIVE_INVITATIONS[step - 1] : null;
  const ActiveInviteComponent = currentInvite?.Component;

  const restart = () => {
    setStep(0);
    setPaused(false);
    setRunKey((k) => k + 1);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Presentación promocional en modo video"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0d0818] overflow-hidden"
    >
      {/* Controles discretos en esquina superior derecha (semi-transparentes para no estorbar la grabación) */}
      <div className="fixed top-3 right-3 z-[220] flex items-center gap-2 opacity-35 hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          title={paused ? 'Reanudar recorrido' : 'Pausar en esta invitación'}
          className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md"
        >
          {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{paused ? 'Seguir' : 'Pausar'}</span>
        </button>
        <button
          type="button"
          onClick={restart}
          title="Reiniciar presentación"
          className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Repetir</span>
        </button>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          title="Salir del modo video"
          aria-label="Salir del modo video"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Lienzo Vertical 9:16 centrado (formato TikTok / Reels) */}
      <div className="relative h-full w-full max-w-[430px] max-h-[932px] sm:aspect-[9/16] sm:h-[94dvh] sm:rounded-[36px] sm:border-4 sm:border-[#1b1230] overflow-hidden bg-[#fff8f1] shadow-2xl flex flex-col">
        {/* Barra superior de progreso estilo Reel/Story */}
        <div className="absolute top-2.5 left-4 right-4 z-[150] flex gap-1.5 pointer-events-none">
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div key={idx} className="h-1 flex-1 overflow-hidden rounded-full bg-white/35 shadow-sm">
              <div
                className={`h-full rounded-full bg-[#ff5c7a] transition-all duration-500 ${
                  idx <= step ? 'w-full' : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* 1. PORTADA CON LOGO Y NOMBRE */}
          {isIntro && (
            <motion.div
              key="video-intro"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center bg-gradient-to-b from-[#fff1f4] via-[#fff8f1] to-[#ffe8ef]"
            >
              <div className="relative mb-6">
                <div className="absolute -inset-3 rounded-full bg-[#ffc93c] blur-xl opacity-60 animate-pulse" />
                <img
                  src={BRAND_LOGO_2X}
                  width={128}
                  height={128}
                  decoding="async"
                  alt="Eventos & Papel"
                  draggable="false"
                  className="relative h-32 w-32 rounded-full border-4 border-[#1b1230] object-cover shadow-[6px_6px_0_#7c5cff]"
                />
              </div>

              <span className="ff-tag mb-4">
                <Sparkles className="h-3.5 w-3.5" /> Invitaciones Digitales
              </span>

              <h1 className="font-serif text-4xl font-extrabold leading-tight text-[#1b1230]">
                EVENTOS <span className="text-[#ff5c7a]">&amp;</span> PAPEL
              </h1>

              <p className="mt-3 max-w-xs text-base font-medium text-[#5d5470]">
                Invitaciones interactivas que se sienten como una{' '}
                <span className="font-bold text-[#7c5cff]">fiesta</span>
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-2">
                {['Bodas', '15 Años', 'Cumpleaños', 'Graduación', 'Navidad'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border-2 border-[#1b1230] bg-white px-3.5 py-1 text-xs font-extrabold text-[#1b1230] shadow-[2px_2px_0_#ffc93c]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* 2. VISTA PREVIA EN VIVO DE LA INVITACIÓN REAL COMPLETA */}
          {currentInvite && ActiveInviteComponent && (
            <motion.div
              key={`live-invite-${currentInvite.id}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-full overflow-hidden"
            >
              {/* Etiqueta flotante superior con la categoría de la invitación real */}
              <div className="pointer-events-none absolute top-6 left-0 right-0 z-[140] flex justify-center px-4">
                <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-white/95 px-3.5 py-1 shadow-[3px_3px_0_#1b1230]">
                  <img
                    src={BRAND_LOGO}
                    srcSet={BRAND_LOGO_SRCSET}
                    width={20}
                    height={20}
                    decoding="async"
                    alt="Eventos & Papel"
                    className="h-5 w-5 rounded-full border border-[#1b1230] object-cover"
                  />
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1b1230]">
                    {currentInvite.badge}
                  </span>
                </div>
              </div>

              {/* Contenedor con transform: translateZ(0) para encapsular todos los elementos fixed de la invitación real dentro del marco 9:16 */}
              <div
                ref={stageRef}
                style={{ transform: 'translateZ(0)' }}
                className="relative h-full w-full overflow-hidden"
              >
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center bg-neutral-950 text-[#F9E498] text-xs uppercase tracking-widest">
                      Cargando invitación...
                    </div>
                  }
                >
                  <ActiveInviteComponent {...currentInvite.props} />
                </Suspense>
              </div>
            </motion.div>
          )}

          {/* 3. CIERRE PROMOCIONAL */}
          {isOutro && (
            <motion.div
              key="video-outro"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-[#7c5cff] via-[#6944ff] to-[#ff5c7a] text-white"
            >
              <img
                src={BRAND_LOGO_2X}
                width={112}
                height={112}
                decoding="async"
                alt="Eventos & Papel"
                draggable="false"
                className="mb-5 h-28 w-28 rounded-full border-4 border-[#ffc93c] object-cover shadow-[6px_6px_0_#1b1230]"
              />

              <span className="rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1b1230] shadow-[3px_3px_0_#1b1230]">
                +{TEMPLATES.length} Diseños Exclusivos
              </span>

              <h2 className="mt-5 font-serif text-4xl font-extrabold leading-tight drop-shadow-sm">
                eventosypapel.com
              </h2>

              <p className="mt-2 text-xl font-bold text-[#ffe699]">
                Cotiza la tuya hoy mismo ✨
              </p>

              <p className="mt-4 max-w-xs text-sm text-white/90">
                Envíos al instante por WhatsApp · 100% personalizadas para tu evento
              </p>

              <div className="mt-8 rounded-full border-2 border-[#1b1230] bg-white px-6 py-3 text-sm font-extrabold text-[#1b1230] shadow-[5px_5px_0_#1b1230]">
                📲 WhatsApp: 62138948
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
