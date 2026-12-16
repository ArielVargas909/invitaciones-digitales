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

/**
 * Universo 3D de Flores en Canvas (basado en tu código de ejemplo):
 * - Genera las texturas de flores con pétalos elípticos y centro brillante (genTexture).
 * - Renderiza estrellas parpadeantes y cientos de flores orbitando en 3D.
 * - Al hacer clic o tocar la pantalla, todas las flores reciben velocidad radial (vx, vy, vz)
 *   y se dispersan de forma explosiva en 3D hacia los bordes mientras se revela la invitación.
 */
function FlowerUniverseOverlay({ quinceName, onDisperseComplete }) {
  const canvasRef = useRef(null);
  const [isDispersing, setIsDispersing] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const stateRef = useRef({
    dispersing: false,
    disperseProgress: 0
  });

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');

    let w = window.innerWidth;
    let h = window.innerHeight;
    let cx = w / 2;
    let cy = h / 2;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      cvs.width = w;
      cvs.height = h;
      cx = w / 2;
      cy = h / 2;
    };
    resize();
    window.addEventListener('resize', resize);

    // 1. Generación de texturas de flores en tonos Celestes, Azules y Blanco Perla
    const textures = [];
    const cols = [
      ['#60a5fa', '#dbeafe'], // Celeste brillante y hielo
      ['#3b82f6', '#bfdbfe'], // Azul real suave y celeste claro
      ['#93c5fd', '#eff6ff'], // Celeste pastel y blanco azulado
      ['#2563eb', '#93c5fd'], // Cobalto y celeste cielo
      ['#bae6fd', '#ffffff'], // Azul cristal y blanco puro
      ['#7dd3fc', '#f0f9ff']  // Celeste agua y nieve
    ];

    for (let i = 0; i < 18; i++) {
      const t = document.createElement('canvas');
      const s = 60;
      t.width = s * 2;
      t.height = s * 2;
      const tc = t.getContext('2d');
      const c = cols[i % cols.length];
      const p = Math.floor(Math.random() * 4) + 5; // 5 a 8 pétalos

      tc.translate(s, s);
      for (let j = 0; j < p; j++) {
        tc.rotate((Math.PI * 2) / p);
        tc.beginPath();
        tc.ellipse(0, -s / 2.5, s / 4, s / 2, 0, 0, Math.PI * 2);
        tc.fillStyle = c[0];
        tc.fill();

        tc.beginPath();
        tc.ellipse(0, -s / 2.5, s / 5, s / 2.5, 0, 0, Math.PI * 2);
        tc.fillStyle = c[1];
        tc.fill();
      }
      // Centro plateado/dorado suave de cada flor
      tc.beginPath();
      tc.arc(0, 0, s / 5, 0, Math.PI * 2);
      tc.fillStyle = '#fef08a';
      tc.fill();

      tc.beginPath();
      tc.arc(0, 0, s / 8, 0, Math.PI * 2);
      tc.fillStyle = '#eab308';
      tc.fill();

      textures.push(t);
    }

    // 2. Inicializar destellos blancos/celestes de fondo (reducidos en móvil para 60fps)
    const isMobile = w < 768;
    const starCount = isMobile ? 45 : 140;
    const stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * 2 - 1,
        y: Math.random() * 2 - 1,
        z: Math.random() * 2 - 1,
        s: Math.random() * 1.8 + 0.6
      });
    }

    // 3. Inicializar las flores cayendo lentamente como lluvia celeste por toda la pantalla
    const flowers = [];
    const totalFlowers = isMobile ? 110 : 240;
    for (let i = 0; i < totalFlowers; i++) {
      const fx = (Math.random() - 0.5) * 3600;
      const fy = (Math.random() - 0.5) * 3200;
      const fz = (Math.random() - 0.5) * 2200;

      // Caída más lenta y delicada
      const fallSpeed = 1.0 + Math.random() * 1.8;
      const swayPhase = Math.random() * Math.PI * 2;

      // Dispersión más suave y pausada al tocar la pantalla
      const angle = Math.atan2(fy, fx) + (Math.random() - 0.5) * 0.5;
      const burstSpeed = 10 + Math.random() * 18;

      flowers.push({
        x: fx,
        y: fy,
        z: fz,
        fallSpeed,
        swayPhase,
        vx: Math.cos(angle) * burstSpeed,
        vy: Math.sin(angle) * burstSpeed - 3,
        vz: (Math.random() - 0.3) * 18,
        tex: textures[Math.floor(Math.random() * textures.length)],
        s: Math.random() * 0.55 + 0.45
      });
    }

    let camY = 0;
    let camX = 0;
    let zoom = 1050;
    let time = 0;
    let animId;

    const reducedMotion = false;

    const loop = () => {
      if (!reducedMotion) {
        animId = requestAnimationFrame(loop);
      }

      const { dispersing } = stateRef.current;

      // Fondo celeste suave acorde con la página de 15 años (se desvanece lentamente al dispersar)
      ctx.clearRect(0, 0, w, h);
      const bgAlpha = dispersing
        ? Math.max(0, 1 - stateRef.current.disperseProgress * 1.05)
        : 1;

      ctx.fillStyle = `rgba(235, 245, 255, ${bgAlpha})`;
      ctx.fillRect(0, 0, w, h);

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h));
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.85 * bgAlpha})`);
      grad.addColorStop(0.55, `rgba(219, 234, 254, ${0.88 * bgAlpha})`);
      grad.addColorStop(1, `rgba(186, 230, 253, ${0.92 * bgAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      time += 0.012;

      if (dispersing) {
        // Avance más lento de la transición de dispersión
        stateRef.current.disperseProgress += 0.0075;
      }

      const cY = Math.cos(camY);
      const sY = Math.sin(camY);
      const cX = Math.cos(camX);
      const sX = Math.sin(camX);

      // Dibujar destellos blancos/azulados
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      for (const s of stars) {
        const px = s.x * 2000;
        const py = s.y * 2000;
        const pz = s.z * 2000;
        const x1 = px * cY - pz * sY;
        const z1 = px * sY + pz * cY;
        const y2 = py * cX - z1 * sX;
        const z2 = py * sX + z1 * cX;
        const z = z2 + 2000;
        if (z > 100) {
          const scale = zoom / z;
          const fx = cx + x1 * scale;
          const fy = cy + y2 * scale;
          if (fx > 0 && fx < w && fy > 0 && fy < h) {
            ctx.beginPath();
            const tw = (Math.sin(time * 2 + s.x * 100) + 1) / 2;
            ctx.globalAlpha = (0.35 + tw * 0.65) * bgAlpha;
            ctx.arc(fx, fy, s.s * scale, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Actualizar y proyectar las flores cayendo lentamente
      const projFlowers = [];
      const flowerAlpha = dispersing
        ? Math.max(0, 1 - Math.pow(stateRef.current.disperseProgress, 1.25))
        : 1;

      for (const f of flowers) {
        if (dispersing) {
          // Dispersión suave y más lenta hacia los bordes
          f.x += f.vx;
          f.y += f.vy;
          f.z += f.vz;
          f.vx *= 1.015;
          f.vy *= 1.015;
          f.vz *= 1.015;
        } else {
          // Caída lenta tipo lluvia con brisa suave
          f.y += f.fallSpeed;
          f.x += Math.sin(time + f.swayPhase) * 0.7;

          if (f.y > 1600) {
            f.y = -1600;
            f.x = (Math.random() - 0.5) * 3600;
          }
        }

        const x1 = f.x * cY - f.z * sY;
        const z1 = f.x * sY + f.z * cY;
        const y2 = f.y * cX - z1 * sX;
        const z2 = f.y * sX + z1 * cX;
        const z = z2 + 2200;

        if (z > 80) {
          const scale = zoom / z;
          const fx = cx + x1 * scale;
          const fy = cy + y2 * scale;
          const fs = f.s * scale * 95;
          if (fx + fs > 0 && fx - fs < w && fy + fs > 0 && fy - fs < h) {
            projFlowers.push({ z: z2, px: fx, py: fy, ps: fs, tex: f.tex });
          }
        }
      }

      projFlowers.sort((a, b) => b.z - a.z);
      ctx.globalAlpha = flowerAlpha;
      for (const f of projFlowers) {
        ctx.drawImage(f.tex, f.px - f.ps, f.py - f.ps, f.ps * 2, f.ps * 2);
      }
      ctx.globalAlpha = 1;
    };

    if (reducedMotion) {
      loop();
    } else {
      animId = requestAnimationFrame(loop);
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleTriggerDisperse = () => {
    if (stateRef.current.dispersing) return;
    stateRef.current.dispersing = true;
    setIsDispersing(true);
    if (onDisperseComplete) onDisperseComplete();

    const reducedMotion = false;

    // Ocultar el overlay tras completarse la dispersión (inmediato si reduce movimiento)
    setTimeout(() => {
      setIsHidden(true);
    }, reducedMotion ? 100 : 2800);
  };

  if (isHidden) return null;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Abrir invitación de 15 años"
      onClick={handleTriggerDisperse}
      onTouchStart={handleTriggerDisperse}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTriggerDisperse();
        }
      }}
      className={`fixed inset-0 z-50 cursor-pointer transition-opacity duration-1000 ${isDispersing ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
    >
      {/* Canvas 3D de Flores Celestes y Destellos */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* Contenido Central de Bienvenida en tonos Celeste y Azul Real acorde con la página */}
      <div
        className={`relative z-10 w-full h-full flex flex-col items-center justify-between p-6 text-[#1E3A8A] text-center transition-all duration-1000 ${isDispersing ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
          }`}
      >
        <div className="w-full flex justify-between text-xs md:text-sm tracking-[0.2em] uppercase text-[#1E3A8A]/80 font-semibold">
          <span>Mis 15 Años</span>
        </div>

        <div className="flex flex-col items-center justify-center my-auto px-4">
          <p className="text-xs md:text-sm tracking-[0.35em] uppercase text-[#2563EB] font-semibold mb-2">
            Hoy Celebramos Tu Luz
          </p>
          <h1 className="font-serif text-4xl md:text-6xl font-normal leading-tight text-[#1E3A8A] drop-shadow-[0_2px_12px_rgba(255,255,255,0.9)]">
            Mis 15 Años
            <span className="font-script text-6xl md:text-8xl text-[#2563EB] block mt-1 mb-4 drop-shadow-[0_4px_16px_rgba(255,255,255,0.95)]">
              {quinceName}
            </span>
          </h1>

          <button
            type="button"
            onClick={handleTriggerDisperse}
            className="px-7 py-3 rounded-full bg-white/85 border border-[#60A5FA] text-[#1E3A8A] font-semibold text-xs md:text-sm uppercase tracking-[0.22em] backdrop-blur-md shadow-[0_8px_25px_rgba(37,99,235,0.2)] hover:bg-white hover:scale-105 transition animate-pulse"
          >
            ✨ Toca la pantalla para dispersar las flores ✨
          </button>
        </div>
      </div>
    </div>
  );
}

// Componente de Cuenta Regresiva Aislado con React.memo
const QuinceCountdown = memo(function QuinceCountdown({ targetDate }) {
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
    <div className="quince-glass-card py-3 px-4 rounded-2xl w-full max-w-xs mx-auto mt-2">
      {entries.length > 0 ? (
        <div className="grid grid-cols-4 gap-2 text-center">
          {entries.map(([label, value]) => (
            <div key={label} className="flex flex-col items-center">
              <span className="font-serif text-xl md:text-2xl text-[#1E3A8A] font-semibold">
                {value}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-slate-600 mt-0.5">
                {label}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center font-serif text-lg text-[#1E3A8A]">¡Hoy es mi gran noche!</p>
      )}
    </div>
  );
});

export default function QuinceTheme({ tipoEvento = '15-anos' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);

  const eventData = useThemeConfig(botanicalConfig[tipoEvento] || botanicalConfig['15-anos'] || botanicalConfig.boda, 'botanical');
  const { event, locations = [], timeline = [], entertainment = {}, honorees = [], gallery = [], protocol = {}, extras } = eventData;
  const client = useIsClientInvitation();

  const quinceName = event?.title?.replace(/Mis 15 Años/i, '').trim() || 'Sofía';

  // Secciones: 0 portada, 1 itinerario, 2 galería, 3 ubicación. En la invitación de un cliente
  // se omiten las que quedaron sin datos (en la demo se ven todas).
  const visibleSlides = useExtraSlides(useClientSlides(SLIDE_IDS, SLIDE_KEYS, eventData), 'quince', toExtraId);
  const totalSlides = visibleSlides.length;
  const slideCount = useRef(totalSlides);
  slideCount.current = totalSlides;
  const activeSlide = visibleSlides[currentSlide] ?? 0;
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slideCount.current);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slideCount.current - 1 : prev - 1));

  // Autoplay del carrusel principal cada 6 segundos (se activa tras dispersar las flores)
  useEffect(() => {
    if (!isOpen) return;
    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount.current);
    }, 6000);
    return () => clearInterval(slideTimer);
  }, [isOpen]);

  // Autoplay del carrusel de fotos en la portada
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
    <div
      className="quince-theme-root relative h-[100dvh] w-full overflow-hidden bg-[#F3F8FE] text-slate-800 font-sans"
      style={{
        backgroundImage: "url('/fondo-15-anos.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <style>{`
        .quince-glass-card {
          background: rgba(255, 255, 255, 0.92);
          border: 1px solid rgba(147, 197, 253, 0.65);
          box-shadow: 0 6px 18px rgba(30, 58, 138, 0.08);
        }
      `}</style>

      {/* 1. PANTALLA INICIAL: UNIVERSO DE FLORES 3D QUE SE DISPERSAN AL TOCAR */}
      <FlowerUniverseOverlay
        quinceName={quinceName}
        onDisperseComplete={() => setIsOpen(true)}
      />

      {/* 2. CONTENIDO PRINCIPAL DE LA INVITACIÓN SOBRE /fondo-15-anos.png */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, x: 70 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -70 }}
          transition={{ duration: 0.85, ease: 'easeInOut' }}
          className="relative z-10 h-full w-full overflow-y-auto py-16 flex items-center justify-center px-6 md:px-16"
        >
          {/* SLIDE 0: PORTADA CON TEXTO DINÁMICO SUPERPUESTO, CARRUSEL DE FOTOS Y CUENTA REGRESIVA */}
          {activeSlide === 0 && (
            <div className="flex flex-col items-center justify-center max-w-sm w-full text-center py-4">
              <span className="font-serif text-sm md:text-base uppercase tracking-[0.32em] text-[#1E3A8A] font-bold drop-shadow-[0_2px_8px_rgba(255,255,255,0.95)]">
                Mis 15 Años
              </span>

              <h1 className="font-script text-6xl md:text-7xl text-[#1E3A8A] leading-tight my-1 drop-shadow-[0_4px_12px_rgba(255,255,255,0.95)]">
                {quinceName}
              </h1>

              {gallery.length > 0 && (
                <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full p-1.5 bg-gradient-to-tr from-[#1E3A8A] via-[#93C5FD] to-white shadow-xl my-2">
                  <div className="w-full h-full rounded-full overflow-hidden border-2 border-white">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={photoIndex}
                        src={gallery[photoIndex]}
                        alt={quinceName}
                        initial={{ opacity: 0, scale: 1.08 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7 }}
                        className="w-full h-full object-cover"
                      />
                    </AnimatePresence>
                  </div>
                </div>
              )}

              <p className="whitespace-pre-line font-serif italic text-slate-700 text-xs md:text-sm max-w-xs my-1 px-3 py-1 rounded-full bg-white/70 backdrop-blur-sm">
                "{event.message}"
              </p>

              <p className="font-serif text-sm md:text-base capitalize font-bold text-[#1E3A8A] tracking-wide mt-1 drop-shadow-[0_2px_6px_rgba(255,255,255,0.95)]">
                {formattedDate}
              </p>

              <QuinceCountdown targetDate={event.date} />
            </div>
          )}

          {/* SLIDE 1: ITINERARIO & ENTRETENIMIENTO */}
          {activeSlide === 1 && (
            <div className="flex flex-col justify-center max-w-sm w-full py-4">
              <div className="text-center mb-4">
                <p className="text-xs uppercase tracking-[0.25em] text-[#2563EB] font-semibold">Programa</p>
                <h2 className="font-script text-4xl md:text-5xl text-[#1E3A8A] drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)]">
                  Itinerario
                </h2>
              </div>

              <div className="space-y-2.5 mb-4">
                {timeline.map((item, idx) => (
                  <div key={idx} className="quince-glass-card p-3.5 rounded-xl">
                    {item.time && (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#2563EB] uppercase mb-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.time}</span>
                      </div>
                    )}
                    <h3 className="font-serif font-semibold text-sm md:text-base text-[#1E3A8A]">
                      {item.activity}
                    </h3>
                    {item.description && <p className="text-xs text-slate-600 mt-0.5">{item.description}</p>}
                  </div>
                ))}
              </div>

              {entertainment?.music && (
                <div className="quince-glass-card p-3.5 rounded-xl">
                  <div className="flex items-center gap-2 text-[#1E3A8A] mb-1.5">
                    <Music className="w-4 h-4 text-[#2563EB]" />
                    <span className="font-serif font-semibold text-xs uppercase tracking-wider">
                      Música & Fiesta
                    </span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1 pl-5 list-disc">
                    {entertainment.music.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* SLIDE 2: GALERÍA & CORTE DE HONOR */}
          {activeSlide === 2 && (
            <div className="flex flex-col justify-center max-w-sm w-full py-4">
              <div className="text-center mb-4">
                <p className="text-xs uppercase tracking-[0.25em] text-[#2563EB] font-semibold">Recuerdos & Familia</p>
                <h2 className="font-script text-4xl md:text-5xl text-[#1E3A8A] drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)]">
                  {joinTitle(' & ', [honorees.length > 0, 'Padrinos'], [gallery.length > 0, 'Galería'])}
                </h2>
              </div>

              {honorees.length > 0 && (
                <div className="quince-glass-card p-4 rounded-2xl mb-4 text-center">
                  <div className="flex items-center justify-center gap-2 text-[#1E3A8A] mb-2">
                    <Users className="w-4 h-4 text-[#2563EB]" />
                    <h3 className="font-serif text-sm uppercase tracking-widest">Corte de Honor</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {honorees.map((h, i) => (
                      <li key={i} className="border-b border-[#93C5FD]/40 last:border-0 pb-1 last:pb-0 font-serif text-slate-700">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {client ? (
                <ClientGallery styleKey="quince" photos={gallery} />
              ) : (
              <div className="eyp-gallery grid grid-cols-2 gap-2.5">
                {gallery.map((img, i) => (
                  <div key={i} className="h-32 rounded-xl overflow-hidden quince-glass-card">
                    <img src={img} alt={`Foto ${i + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              )}
            </div>
          )}

          {/* SLIDE 3: UBICACIONES & DETALLES */}
          {typeof activeSlide === 'string' && (
            <ClientSlide slideKey={activeSlide.replace('extra-', '')} styleKey="quince" />
          )}

          {activeSlide === 3 && (
            <div className="flex flex-col justify-center max-w-sm w-full py-4 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-[#2563EB] font-semibold">Dónde nos vemos</p>
              <h2 className="font-script text-4xl md:text-5xl text-[#1E3A8A] mb-4 drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)]">
                Ubicaciones
              </h2>

              <div className="space-y-3 mb-4">
                {locations.map((loc, idx) => (
                  <div key={idx} className="quince-glass-card p-4 rounded-2xl flex flex-col items-center">
                    <h3 className="font-serif text-base font-semibold text-[#1E3A8A]">{loc.name}</h3>
                    <p className="text-xs text-slate-600 my-1 flex items-center gap-1 [overflow-wrap:anywhere]">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" />
                      {loc.address}{loc.time ? ` (${loc.time})` : ''}
                    </p>
                    {loc.mapsUrl && (
                      <a
                        href={loc.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center px-4 py-1.5 rounded-full bg-[#1E3A8A] text-white text-xs font-semibold shadow-sm hover:bg-[#2563EB] transition"
                      >
                        <Navigation className="w-3.5 h-3.5 mr-1.5" />
                        Ver en Google Maps
                      </a>
                    )}
                  </div>
                ))}
              </div>

              {protocol?.gifts && (
                <div className="quince-glass-card p-3.5 rounded-xl text-xs text-slate-600 flex items-center justify-center gap-2">
                  <Gift className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>{protocol.gifts}</span>
                </div>
              )}
              {[
                [Car, protocol?.accommodations],
                [Wifi, extras?.wifi],
              ].filter(([, text]) => text).map(([Icon, text]) => (
                <div key={text} className="quince-glass-card p-3.5 rounded-xl text-xs text-slate-600 flex items-center justify-center gap-2 [overflow-wrap:anywhere]">
                  <Icon className="w-4 h-4 text-[#2563EB] shrink-0" />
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
        className="fixed left-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-30 p-2 rounded-full bg-white/90 border border-[#93C5FD] text-[#1E3A8A] shadow-md hover:bg-white transition"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Siguiente"
        className="fixed right-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-30 p-2 rounded-full bg-white/90 border border-[#93C5FD] text-[#1E3A8A] shadow-md hover:bg-white transition"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Indicadores inferiores (puntos) */}
      <div className="fixed bottom-5 left-0 right-0 z-30 flex justify-center items-center gap-2">
        {Array.from({ length: totalSlides }).map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Ir a diapositiva ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-[#1E3A8A]' : 'w-2 bg-[#1E3A8A]/35'
              }`}
          />
        ))}
      </div>
    </div>
  );
}
