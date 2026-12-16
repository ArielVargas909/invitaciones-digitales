import { memo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Navigation, Clock, Music, Users, Gift, Car, Wifi } from 'lucide-react';
import botanicalConfig from '../botanical/data/config.json';
import { joinTitle, useClientSlides, useThemeConfig } from '../themeContent';
import { ClientSlide, useExtraSlides } from '../ExtraSection';
import ClientGallery, { useIsClientInvitation } from '../ClientGallery';

const SLIDE_IDS = [0, 1, 2, 3];
// Secciones extra del cliente: ids 'extra-0', 'extra-1'… antes de Ubicaciones
const toExtraId = (_, key) => `extra-${key}`;
const SLIDE_KEYS = ['hero', 'itinerary', 'gallery', 'location'];
import TheaterCurtain from './TheaterCurtain';

// SVG detallado y vistoso de Ave / Paloma Dorada en vuelo con plumas y brillo
const BirdSilhouetteSVG = ({ className, idSuffix = '1' }) => (
  <svg viewBox="0 0 140 110" fill="none" className={className}>
    <defs>
      <linearGradient id={`goldBirdGrad-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF6D1" />
        <stop offset="40%" stopColor="#E5C158" />
        <stop offset="75%" stopColor="#C59B27" />
        <stop offset="100%" stopColor="#8C6D46" />
      </linearGradient>
    </defs>
    {/* Ala trasera */}
    <path
      d="M 68,52 C 58,26 36,10 10,6 C 18,22 30,36 44,48 C 32,46 18,46 6,52 C 20,56 36,58 52,58 Z"
      fill={`url(#goldBirdGrad-${idSuffix})`}
      stroke="#8C6D46"
      strokeWidth="1.5"
    />
    {/* Cuerpo y cola elegante */}
    <path
      d="M 48,60 C 32,68 18,80 8,96 C 24,90 40,84 56,78 C 60,88 68,96 80,100 C 74,88 70,78 68,70 C 86,62 104,52 118,44 C 124,41 128,42 132,44 C 127,37 120,35 112,38 C 98,42 82,50 66,54 Z"
      fill={`url(#goldBirdGrad-${idSuffix})`}
      stroke="#8C6D46"
      strokeWidth="1.8"
    />
    {/* Ala principal delantera desplegada con plumas */}
    <path
      d="M 70,56 C 84,28 106,12 134,4 C 126,22 114,34 100,44 C 112,42 122,42 132,46 C 116,52 98,54 84,56 C 96,58 108,62 116,68 C 100,68 84,64 70,56 Z"
      fill={`url(#goldBirdGrad-${idSuffix})`}
      stroke="#7A5C32"
      strokeWidth="1.8"
    />
    {/* Detalles de plumas interiores */}
    <path
      d="M 76,48 C 92,32 108,22 124,14 M 78,52 C 94,40 108,34 122,30"
      stroke="#FFFDF7"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.85"
    />
    {/* Destello estelar junto al ave */}
    <path
      d="M 28,24 L 31,32 L 39,35 L 31,38 L 28,46 L 25,38 L 17,35 L 25,32 Z"
      fill="#FFF6D1"
    />
  </svg>
);

// SVG de Ramillete Floral Crema y Dorado para las esquinas del fondo de la invitación
const FloralCornerSVG = ({ className }) => (
  <svg viewBox="0 0 260 260" fill="none" className={className}>
    <path
      d="M 10,240 C 35,150 95,85 220,25"
      stroke="#C5A059"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M 55,165 C 30,135 28,98 48,72 C 68,98 72,135 55,165 Z"
      fill="#E9DEC8"
      stroke="#C5A059"
      strokeWidth="1.5"
    />
    <path
      d="M 115,105 C 95,72 102,40 128,22 C 142,48 138,82 115,105 Z"
      fill="#E9DEC8"
      stroke="#C5A059"
      strokeWidth="1.5"
    />
    <path
      d="M 92,140 C 128,155 162,148 188,125 C 160,110 124,115 92,140 Z"
      fill="#F3E9D7"
      stroke="#C5A059"
      strokeWidth="1.5"
    />
    <path
      d="M 42,205 C 78,220 115,212 142,188 C 115,172 75,180 42,205 Z"
      fill="#F3E9D7"
      stroke="#C5A059"
      strokeWidth="1.5"
    />

    <g transform="translate(75, 75)">
      <circle cx="0" cy="0" r="34" fill="#FAF3E3" stroke="#D4AF37" strokeWidth="1.8" />
      <path
        d="M -22,-10 C -10,-28 15,-28 24,-8 C 30,12 12,28 -8,25 C -26,22 -30,4 -16,-12 C -4,-22 14,-16 16,0 C 18,14 2,18 -8,12 C -16,6 -12,-8 0,-8"
        stroke="#C5A059"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="#FFFDF9"
      />
      <circle cx="0" cy="0" r="4" fill="#D4AF37" />
    </g>

    <g transform="translate(36, 145)">
      <circle cx="0" cy="0" r="22" fill="#FDF9F0" stroke="#D4AF37" strokeWidth="1.5" />
      <path
        d="M -14,-6 C -6,-18 10,-18 15,-5 C 18,8 8,18 -5,16 C -16,14 -18,2 -10,-8 C -2,-14 9,-10 10,0"
        stroke="#C5A059"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r="3" fill="#D4AF37" />
    </g>

    <g transform="translate(148, 42)">
      <circle cx="0" cy="0" r="20" fill="#FDF9F0" stroke="#D4AF37" strokeWidth="1.5" />
      <path
        d="M -12,-5 C -5,-16 8,-16 13,-4 C 16,7 7,16 -4,14 C -14,12 -16,2 -8,-7"
        stroke="#C5A059"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r="2.8" fill="#D4AF37" />
    </g>

    <circle cx="190" cy="65" r="5" fill="#F5E6C4" stroke="#C5A059" strokeWidth="1.2" />
    <circle cx="65" cy="195" r="5" fill="#F5E6C4" stroke="#C5A059" strokeWidth="1.2" />
    <circle cx="130" cy="128" r="3.5" fill="#D4AF37" opacity="0.6" />
    <circle cx="38" cy="95" r="3" fill="#D4AF37" opacity="0.6" />
  </svg>
);

// SVG de Torta de Bodas de 3 pisos más notoria y detallada para el fondo
const WeddingCakeWatermarkSVG = ({ className }) => (
  <svg
    viewBox="0 0 320 380"
    fill="none"
    stroke="#A68246"
    strokeWidth="3.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {/* Base y Pedestal Imperial */}
    <ellipse cx="160" cy="332" rx="130" ry="10" fill="#F4E8CE" stroke="#A68246" strokeWidth="3" />
    <path d="M 95,338 L 118,365 L 202,365 L 225,338" fill="#EFE0BE" stroke="#A68246" strokeWidth="3" />
    <line x1="75" y1="365" x2="245" y2="365" strokeWidth="4" />

    {/* Piso 1 (Inferior) */}
    <rect x="55" y="232" width="210" height="96" rx="10" fill="#FAF2E1" stroke="#A68246" strokeWidth="3.5" />
    {/* Guirnaldas / Glaseado Piso 1 */}
    <path d="M 55,256 Q 81,278 107,256 T 160,256 T 212,256 T 265,256" stroke="#C59B27" strokeWidth="3" />
    <path d="M 55,318 Q 81,304 107,318 T 160,318 T 212,318 T 265,318" stroke="#C59B27" strokeWidth="2.5" />
    <circle cx="107" cy="286" r="5" fill="#D4AF37" />
    <circle cx="160" cy="286" r="5" fill="#D4AF37" />
    <circle cx="212" cy="286" r="5" fill="#D4AF37" />

    {/* Piso 2 (Medio) */}
    <rect x="85" y="148" width="150" height="84" rx="8" fill="#FDF8ED" stroke="#A68246" strokeWidth="3.5" />
    {/* Guirnaldas / Glaseado Piso 2 */}
    <path d="M 85,170 Q 110,190 135,170 T 185,170 T 235,170" stroke="#C59B27" strokeWidth="3" />
    <circle cx="122" cy="198" r="4.5" fill="#D4AF37" />
    <circle cx="160" cy="198" r="4.5" fill="#D4AF37" />
    <circle cx="198" cy="198" r="4.5" fill="#D4AF37" />

    {/* Piso 3 (Superior) */}
    <rect x="115" y="76" width="90" height="72" rx="8" fill="#FFFDF8" stroke="#A68246" strokeWidth="3.5" />
    <path d="M 115,96 Q 137,114 160,96 T 205,96" stroke="#C59B27" strokeWidth="2.8" />
    <circle cx="142" cy="122" r="4" fill="#D4AF37" />
    <circle cx="178" cy="122" r="4" fill="#D4AF37" />

    {/* Flores decorativas en la torta */}
    <circle cx="85" cy="232" r="10" fill="#F5E1B8" stroke="#A68246" strokeWidth="2.2" />
    <circle cx="205" cy="148" r="9" fill="#F5E1B8" stroke="#A68246" strokeWidth="2.2" />

    {/* Corazón / Topper Superior */}
    <path
      d="M 160,64 C 160,64 136,46 136,30 C 136,18 148,14 160,26 C 172,14 184,18 184,30 C 184,46 160,64 160,64 Z"
      fill="#F5E1B8"
      stroke="#A68246"
      strokeWidth="3.2"
    />
  </svg>
);

// Componente de Cuenta Regresiva en Crema Dorado aislado con React.memo
const CurtainCountdown = memo(function CurtainCountdown({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  function calculateTimeLeft(dateStr) {
    const difference = +new Date(dateStr) - +new Date();
    if (difference <= 0) return {};
    return {
      Días: Math.floor(difference / (1000 * 60 * 60 * 24)),
      Horas: Math.floor((difference / (1000 * 60 * 60)) % 24),
      Minutos: Math.floor((difference / 1000 / 60) % 60),
      Segundos: Math.floor((difference / 1000) % 60)
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const entries = Object.entries(timeLeft);

  return (
    <div className="curtain-glass-card py-3.5 px-5 rounded-2xl w-full max-w-xs mx-auto mt-3">
      {entries.length > 0 ? (
        <div className="grid grid-cols-4 gap-2 text-center">
          {entries.map(([label, value]) => (
            <div key={label} className="flex flex-col items-center">
              <span className="font-serif text-xl md:text-2xl text-[#8C6D46] font-semibold">
                {value}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-stone-500 mt-0.5">
                {label}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center font-serif text-lg text-[#8C6D46]">¡El gran día ha llegado!</p>
      )}
    </div>
  );
});

export default function CurtainTheme({ tipoEvento = 'boda' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);

  const eventData = useThemeConfig(botanicalConfig[tipoEvento] || botanicalConfig.boda || botanicalConfig, 'botanical');
  const { event, locations = [], timeline = [], entertainment = {}, honorees = [], gallery = [], protocol = {}, extras } = eventData;
  const client = useIsClientInvitation();

  // Secciones: 0 portada, 1 itinerario, 2 galería, 3 ubicación. En la invitación de un cliente
  // se omiten las que quedaron sin datos (en la demo se ven todas).
  const visibleSlides = useExtraSlides(useClientSlides(SLIDE_IDS, SLIDE_KEYS, eventData), 'curtain', toExtraId);
  const totalSlides = visibleSlides.length;
  const slideCount = useRef(totalSlides);
  slideCount.current = totalSlides;
  const activeSlide = visibleSlides[currentSlide] ?? 0;
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slideCount.current);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slideCount.current - 1 : prev - 1));

  useEffect(() => {
    if (!isOpen) return;
    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount.current);
    }, 6000);
    return () => clearInterval(slideTimer);
  }, [isOpen]);

  useEffect(() => {
    if (!gallery.length) return;
    const photoTimer = setInterval(() => {
      setPhotoIndex((prev) => (prev + 1) % gallery.length);
    }, 3500);
    return () => clearInterval(photoTimer);
  }, [gallery.length]);

  const dateObj = new Date(event.date);
  const formattedDate = dateObj.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="curtain-theme-root relative h-[100dvh] w-full overflow-hidden bg-[#FDFBF7] text-stone-800 font-sans">
      <style>{`
        /* Vuelo vistoso y más grande de las aves al abrir la cortina (sobre el telón z-60) */
        @keyframes birdGrandLeft {
          0% {
            opacity: 0;
            transform: translate(0, 4vh) scale(0.4) rotate(-18deg);
          }
          15% {
            opacity: 1;
            transform: translate(-8vw, -6vh) scale(1.15) rotate(-22deg);
          }
          75% {
            opacity: 0.95;
            transform: translate(-32vw, -34vh) scale(1.45) rotate(-15deg);
          }
          100% {
            opacity: 0;
            transform: translate(-48vw, -52vh) scale(1.6) rotate(-25deg);
          }
        }

        @keyframes birdGrandRight {
          0% {
            opacity: 0;
            transform: translate(0, 4vh) scale(0.4) scaleX(-1) rotate(-18deg);
          }
          15% {
            opacity: 1;
            transform: translate(8vw, -6vh) scale(1.15) scaleX(-1) rotate(-22deg);
          }
          75% {
            opacity: 0.95;
            transform: translate(32vw, -34vh) scale(1.45) scaleX(-1) rotate(-15deg);
          }
          100% {
            opacity: 0;
            transform: translate(48vw, -52vh) scale(1.6) scaleX(-1) rotate(-25deg);
          }
        }

        @keyframes birdGrandCenter {
          0% {
            opacity: 0;
            transform: translate(0, 6vh) scale(0.45) rotate(-5deg);
          }
          18% {
            opacity: 1;
            transform: translate(3vw, -8vh) scale(1.25) rotate(6deg);
          }
          75% {
            opacity: 0.95;
            transform: translate(12vw, -38vh) scale(1.55) rotate(-4deg);
          }
          100% {
            opacity: 0;
            transform: translate(20vw, -55vh) scale(1.7) rotate(8deg);
          }
        }

        @keyframes birdGrandLowerLeft {
          0% {
            opacity: 0;
            transform: translate(-2vw, 8vh) scale(0.35) rotate(-12deg);
          }
          20% {
            opacity: 1;
            transform: translate(-14vw, -2vh) scale(1.05) rotate(-18deg);
          }
          100% {
            opacity: 0;
            transform: translate(-44vw, -36vh) scale(1.35) rotate(-24deg);
          }
        }

        @keyframes birdGrandLowerRight {
          0% {
            opacity: 0;
            transform: translate(2vw, 8vh) scale(0.35) scaleX(-1) rotate(-12deg);
          }
          20% {
            opacity: 1;
            transform: translate(14vw, -2vh) scale(1.05) scaleX(-1) rotate(-18deg);
          }
          100% {
            opacity: 0;
            transform: translate(44vw, -36vh) scale(1.35) scaleX(-1) rotate(-24deg);
          }
        }

        .bird-diag-1 {
          animation: birdGrandLeft 3.4s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards;
        }
        .bird-diag-2 {
          animation: birdGrandRight 3.6s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards;
        }
        .bird-diag-3 {
          animation: birdGrandCenter 3.8s cubic-bezier(0.22, 1, 0.36, 1) 0.15s forwards;
        }
        .bird-diag-4 {
          animation: birdGrandLowerLeft 3.5s cubic-bezier(0.22, 1, 0.36, 1) 0.35s forwards;
        }
        .bird-diag-5 {
          animation: birdGrandLowerRight 3.7s cubic-bezier(0.22, 1, 0.36, 1) 0.4s forwards;
        }

        .curtain-glass-card {
          background: rgba(255, 253, 249, 0.92);
          border: 1px solid rgba(212, 175, 55, 0.42);
        }
      `}</style>

      {/* 1. FLORES DECORATIVAS EN EL FONDO DE LA INVITACIÓN (4 ESQUINAS + MARCO DORADO) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <FloralCornerSVG className="absolute -top-3 -left-3 w-48 h-48 md:w-64 md:h-64 opacity-80" />
        <FloralCornerSVG className="absolute -top-3 -right-3 w-48 h-48 md:w-64 md:h-64 scale-x-[-1] opacity-80" />
        <FloralCornerSVG className="absolute -bottom-3 -left-3 w-48 h-48 md:w-64 md:h-64 scale-y-[-1] opacity-80" />
        <FloralCornerSVG className="absolute -bottom-3 -right-3 w-48 h-48 md:w-64 md:h-64 scale-x-[-1] scale-y-[-1] opacity-80" />
        <div className="fixed inset-4 md:inset-7 border border-[#D4AF37]/40 rounded-3xl" />
      </div>

      {/* 2. FONDO FIJO DE TORTA DE 3 PISOS MÁS NOTORIO Y DETALLADO (opacidad 0.22) */}
      <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center">
        <WeddingCakeWatermarkSVG className="w-80 h-80 md:w-[430px] md:h-[430px] opacity-[0.22]" />
      </div>

      {/* 3. ANIMACIÓN VISTOSA DE AVES DORADAS AL ABRIR EL TELÓN (z-[60] por encima del telón para verse desde el primer instante) */}
      {isOpen && (
        <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden">
          <BirdSilhouetteSVG
            idSuffix="1"
            className="bird-diag-1 absolute w-14 h-14 md:w-32 md:h-32 drop-shadow-[0_8px_18px_rgba(190,150,39,0.65)]"
          />
          <BirdSilhouetteSVG
            idSuffix="2"
            className="bird-diag-2 absolute w-14 h-14 md:w-32 md:h-32 drop-shadow-[0_8px_18px_rgba(190,150,39,0.65)]"
          />
          <BirdSilhouetteSVG
            idSuffix="3"
            className="bird-diag-3 absolute w-14 h-14 md:w-36 md:h-36 drop-shadow-[0_10px_22px_rgba(190,150,55,0.75)]"
          />
          <BirdSilhouetteSVG
            idSuffix="4"
            className="bird-diag-4 absolute w-14 h-14 md:w-24 md:h-24 drop-shadow-[0_6px_14px_rgba(190,150,39,0.55)]"
          />
          <BirdSilhouetteSVG
            idSuffix="5"
            className="bird-diag-5 absolute w-14 h-14 md:w-24 md:h-24 drop-shadow-[0_6px_14px_rgba(190,150,39,0.55)]"
          />
        </div>
      )}

      {/* 4. TELÓN EN COLOR CREMA DORADO (TheaterCurtain.jsx) */}
      <TheaterCurtain
        title={event.title}
        subtitle="Toca el sello para abrir"
        onOpen={() => setIsOpen(true)}
      />

      {/* 5. CONTENIDO PRINCIPAL DE LA INVITACIÓN */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, x: 70 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -70 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="relative z-10 h-full w-full overflow-y-auto py-16 flex items-center justify-center px-6 md:px-16"
        >
          {activeSlide === 0 && (
            <div className="flex flex-col items-center justify-center max-w-sm w-full text-center py-4">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#9A7B2C] font-semibold mb-1">
                Estás invitado a nuestra {event.type}
              </span>

              <h1 className="font-script text-5xl md:text-6xl text-[#8C6D46] mb-2">
                {event.title}
              </h1>

              {gallery.length > 0 && (
                <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-4 border-[#D4AF37]/75 shadow-xl my-2">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={photoIndex}
                      src={gallery[photoIndex]}
                      alt={event.title}
                      initial={{ opacity: 0, scale: 1.08 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7 }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                </div>
              )}

              <p className="whitespace-pre-line font-serif italic text-stone-600 text-xs md:text-sm max-w-xs my-1.5">
                "{event.message}"
              </p>

              <p className="font-serif text-sm md:text-base capitalize font-semibold text-[#8C6D46] tracking-wide mt-1">
                {formattedDate}
              </p>

              <CurtainCountdown targetDate={event.date} />
            </div>
          )}

          {activeSlide === 1 && (
            <div className="flex flex-col justify-center max-w-sm w-full py-4">
              <div className="text-center mb-4">
                <p className="text-xs uppercase tracking-[0.25em] text-[#9A7B2C]">Programa</p>
                <h2 className="font-script text-4xl md:text-5xl text-[#8C6D46]">Itinerario</h2>
              </div>

              <div className="space-y-2.5 mb-4">
                {timeline.map((item, idx) => (
                  <div key={idx} className="curtain-glass-card p-3.5 rounded-xl shadow-sm">
                    {item.time && (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#8C6D46] uppercase mb-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.time}</span>
                      </div>
                    )}
                    <h3 className="font-serif font-semibold text-sm md:text-base">{item.activity}</h3>
                    {item.description && <p className="text-xs text-stone-600 mt-0.5">{item.description}</p>}
                  </div>
                ))}
              </div>

              {entertainment?.music && (
                <div className="curtain-glass-card p-3.5 rounded-xl shadow-sm">
                  <div className="flex items-center gap-2 text-[#8C6D46] mb-1.5">
                    <Music className="w-4 h-4" />
                    <span className="font-serif font-semibold text-xs uppercase tracking-wider">Música & Fiesta</span>
                  </div>
                  <ul className="text-xs text-stone-600 space-y-1 pl-5 list-disc">
                    {entertainment.music.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeSlide === 2 && (
            <div className="flex flex-col justify-center max-w-sm w-full py-4">
              <div className="text-center mb-4">
                <p className="text-xs uppercase tracking-[0.25em] text-[#9A7B2C]">Recuerdos & Familia</p>
                <h2 className="font-script text-4xl md:text-5xl text-[#8C6D46]">{joinTitle(' & ', [honorees.length > 0, 'Padrinos'], [gallery.length > 0, 'Galería'])}</h2>
              </div>

              {honorees.length > 0 && (
                <div className="curtain-glass-card p-4 rounded-2xl shadow-sm mb-4 text-center">
                  <div className="flex items-center justify-center gap-2 text-[#8C6D46] mb-2">
                    <Users className="w-4 h-4" />
                    <h3 className="font-serif text-sm uppercase tracking-widest">Corte de Honor</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {honorees.map((h, i) => (
                      <li key={i} className="border-b border-[#D4AF37]/25 last:border-0 pb-1 last:pb-0 font-serif">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {client ? (
                <ClientGallery styleKey="curtain" photos={gallery} />
              ) : (
              <div className="eyp-gallery grid grid-cols-2 gap-2.5">
                {gallery.map((img, i) => (
                  <div key={i} className="h-32 rounded-xl overflow-hidden curtain-glass-card shadow-sm">
                    <img src={img} alt={`Foto ${i + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              )}
            </div>
          )}

          {typeof activeSlide === 'string' && (
            <ClientSlide slideKey={activeSlide.replace('extra-', '')} styleKey="curtain" />
          )}

          {activeSlide === 3 && (
            <div className="flex flex-col justify-center max-w-sm w-full py-4 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-[#9A7B2C]">Dónde nos vemos</p>
              <h2 className="font-script text-4xl md:text-5xl text-[#8C6D46] mb-4">Ubicaciones</h2>

              <div className="space-y-3 mb-4">
                {locations.map((loc, idx) => (
                  <div key={idx} className="curtain-glass-card p-4 rounded-2xl shadow-sm flex flex-col items-center">
                    <h3 className="font-serif text-base font-semibold text-[#8C6D46]">{loc.name}</h3>
                    <p className="text-xs text-stone-600 my-1 flex items-center gap-1 [overflow-wrap:anywhere]">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-[#8C6D46]" />
                      {loc.address}{loc.time ? ` (${loc.time})` : ''}
                    </p>
                    {loc.mapsUrl && (
                      <a
                        href={loc.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center px-4 py-1.5 rounded-full bg-[#8C6D46] text-white text-xs font-semibold shadow-sm hover:opacity-90"
                      >
                        <Navigation className="w-3.5 h-3.5 mr-1.5" />
                        Ver en Google Maps
                      </a>
                    )}
                  </div>
                ))}
              </div>

              {protocol?.gifts && (
                <div className="curtain-glass-card p-3.5 rounded-xl text-xs text-stone-600 flex items-center justify-center gap-2">
                  <Gift className="w-4 h-4 text-[#8C6D46] shrink-0" />
                  <span>{protocol.gifts}</span>
                </div>
              )}
              {[
                [Car, protocol?.accommodations],
                [Wifi, extras?.wifi],
              ].filter(([, text]) => text).map(([Icon, text]) => (
                <div key={text} className="curtain-glass-card p-3.5 rounded-xl text-xs text-stone-600 flex items-center justify-center gap-2 [overflow-wrap:anywhere]">
                  <Icon className="w-4 h-4 text-[#8C6D46] shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Flechas laterales de navegación manual */}
      <button
        onClick={prevSlide}
        aria-label="Anterior"
        className="fixed left-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-30 p-2 rounded-full bg-white/90 border border-[#D4AF37]/50 text-[#8C6D46] shadow-md hover:bg-white transition"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Siguiente"
        className="fixed right-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-30 p-2 rounded-full bg-white/90 border border-[#D4AF37]/50 text-[#8C6D46] shadow-md hover:bg-white transition"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Indicadores inferiores (puntos) */}
      <div className="fixed bottom-4 left-0 right-0 z-30 flex justify-center items-center gap-2">
        {Array.from({ length: totalSlides }).map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Ir a diapositiva ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-[#8C6D46]' : 'w-2 bg-[#8C6D46]/35'
              }`}
          />
        ))}
      </div>
    </div>
  );
}
