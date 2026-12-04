import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Sparkles,
  MapPin,
  Send,
  Clock,
  Music,
  Images,
  ArrowUpRight,
  ArrowDown,
  Heart,
  Crown,
  Cake,
  GraduationCap,
  TreePine,
  Briefcase,
  Gem,
  Baby,
  Smile,
  Bell,
  Music as MusicIcon,
  Palette,
  PenLine,
  Share2,
  Layers
} from 'lucide-react';
import { BRAND_LOGO, BRAND_LOGO_SRCSET, TIKTOK_URL, whatsappUrl, whatsappForTemplate } from '../shared/contact';
import { CATEGORIES, TEMPLATES, categoryLabel } from '../shared/templates';
import TemplatePreview, { SCENES } from '../shared/TemplatePreview';
import Reveal from '../shared/Reveal';
import { WhatsAppIcon, TikTokIcon } from '../shared/Icons';
import useContentProtection from '../shared/useContentProtection';
import '../shared/shared.css';
import './landing-fiesta.css';

// Carga diferida de modales pesados (solo se descargan cuando el usuario los abre)
const QuickSampleModal = lazy(() => import('./QuickSampleModal'));
// VideoPresentation también queda listo para carga diferida sin entrar al bundle inicial:
// const VideoPresentation = lazy(() => import('./VideoPresentation'));

const CATALOG_STORAGE_KEY = 'eventos_catalog_state';

function readCatalogState() {
  try {
    const raw = sessionStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeCatalogState(nextState) {
  try {
    const prev = readCatalogState() || {};
    sessionStorage.setItem(
      CATALOG_STORAGE_KEY,
      JSON.stringify({ ...prev, ...nextState })
    );
  } catch {
    // Ignorar si sessionStorage no está disponible
  }
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

// Generador pseudo-aleatorio determinista (render puro)
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const SHAPE_COLORS = ['#ff5c7a', '#7c5cff', '#14b8a6', '#ffc93c'];
const SHAPE_KINDS = ['', 'ff-shape--ring', 'ff-shape--tri', 'ff-shape--sq'];

// Ícono de cada categoría (la escena del mosaico sale de la primera plantilla de esa categoría)
const CATEGORY_ICONS = {
  bodas: Heart,
  aniversario: Gem,
  quince: Crown,
  familia: Baby,
  infantil: Smile,
  cumpleanos: Cake,
  graduacion: GraduationCap,
  tematica: MusicIcon,
  festividades: Bell,
  navidad: TreePine,
  corporativo: Briefcase
};

// Plantillas que rotan en el teléfono del hero (variadas a propósito)
const SHOWCASE_IDS = [
  'boda-cortina', 'quince-gala', 'cumpleanos-party', 'navidad-esfera',
  'unicornio', 'graduacion-secundaria', 'halloween', 'corp-tecnologia'
];

const PAGE_SIZE = 12;

const CHIPS = [
  { icon: Clock, text: 'Cuenta regresiva', cls: 'ff-chip--1' },
  { icon: MapPin, text: 'Ubicación GPS', cls: 'ff-chip--2' },
  { icon: Music, text: 'Música', cls: 'ff-chip--3' },
  { icon: Images, text: 'Galería', cls: 'ff-chip--4' }
];

/* ------------------------------------------------------------------ */
/* Teléfono que va mostrando las plantillas una a una (Memoizado)      */
/* ------------------------------------------------------------------ */
const PhoneShowcase = memo(function PhoneShowcase({ active = true }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const showcase = useMemo(() => {
    const picked = TEMPLATES.filter((t) => SHOWCASE_IDS.includes(t.id));
    return picked.length >= 3 ? picked : TEMPLATES.slice(0, 8);
  }, []);

  useEffect(() => {
    if (!active || reducedMotion) return undefined;
    const id = setInterval(() => setIndex((n) => (n + 1) % showcase.length), 3200);
    return () => clearInterval(id);
  }, [active, reducedMotion, showcase.length]);

  const current = showcase[index];

  return (
    <div className="ff-showcase">
      <div className="ff-phone-wrap">
        <div className="ff-phone">
          <span className="ff-phone-notch" />
          <div className="ff-phone-screen">
            <AnimatePresence initial={false}>
              <motion.div
                key={current.id}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
              >
                <TemplatePreview scene={current.scene} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {CHIPS.map((c) => (
          <span key={c.text} className={`ff-chip ${c.cls}`}>
            <c.icon className="h-3.5 w-3.5" />
            {c.text}
          </span>
        ))}
      </div>

      <p className="ff-showcase-label" aria-live="polite">
        {current.title}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-1.5" aria-hidden="true">
        {showcase.map((t, i) => (
          <span key={t.id} className={`ff-dot ${i === index ? 'is-active' : ''}`} />
        ))}
      </div>
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Tarjeta individual del Catálogo envuelta en React.memo             */
/* ------------------------------------------------------------------ */
const CatalogCard = memo(function CatalogCard({ t, onOpenDemo }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.4 }}
      className="ff-card"
    >
      <Link
        to={t.route}
        onClick={onOpenDemo}
        className="ff-card-media"
        aria-label={`Ver demo: ${t.title}`}
      >
        <TemplatePreview scene={t.scene} />
        {t.isNew && <span className="ff-new">¡Nuevo!</span>}
        <span className="ff-card-open">
          Ver demo <ArrowUpRight className="h-4 w-4" />
        </span>
      </Link>

      <div className="ff-card-body">
        <span className="ff-pill">{categoryLabel(t.category)}</span>
        <h3 className="mt-2 font-serif text-xl font-bold leading-snug">{t.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5d5470]">{t.description}</p>

        <div className="mt-4 flex items-center gap-2">
          <Link
            to={t.route}
            onClick={onOpenDemo}
            className="ff-btn !px-4 !py-2 !text-xs"
          >
            <span>Ver demo</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <a
            href={whatsappForTemplate(t.title)}
            target="_blank"
            rel="noopener noreferrer"
            className="ff-btn ff-btn--green !px-4 !py-2 !text-xs"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            <span>La quiero</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
});

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */
export default function LandingFiesta() {
  useContentProtection();

  const [category, setCategory] = useState(() => {
    const saved = readCatalogState();
    return saved?.category && CATEGORIES.some((c) => c.id === saved.category)
      ? saved.category
      : 'todos';
  });

  const [shown, setShown] = useState(() => {
    const saved = readCatalogState();
    return typeof saved?.shown === 'number' && saved.shown >= PAGE_SIZE
      ? saved.shown
      : PAGE_SIZE;
  });

  const [quickSampleOpen, setQuickSampleOpen] = useState(false);

  const heroRef = useRef(null);
  const [heroInView, setHeroInView] = useState(true);

  // Pausar animaciones del Hero cuando el usuario baja al catálogo
  useEffect(() => {
    const node = heroRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { rootMargin: '100px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Guardar categoría y cantidad de diseños visibles cuando cambian
  useEffect(() => {
    writeCatalogState({ category, shown });
  }, [category, shown]);

  // Restaurar la posición exacta del scroll al regresar desde una demo y limpiar scrollY después
  useEffect(() => {
    const saved = readCatalogState();
    if (typeof saved?.scrollY === 'number' && saved.scrollY > 0) {
      const targetY = saved.scrollY;
      // Limpiamos scrollY para que una recarga manual (F5) no deje atrapado al usuario
      writeCatalogState({ scrollY: null });

      let timerId;
      const rafId = requestAnimationFrame(() => {
        timerId = setTimeout(() => {
          window.scrollTo({ top: targetY, left: 0, behavior: 'auto' });
        }, 40);
      });

      return () => {
        cancelAnimationFrame(rafId);
        if (timerId) clearTimeout(timerId);
      };
    }
    return undefined;
  }, []);

  const handleOpenDemo = useCallback(() => {
    writeCatalogState({
      category,
      shown,
      scrollY: window.scrollY
    });
  }, [category, shown]);

  const shapes = useMemo(() => {
    const r = seeded(909);
    return Array.from({ length: 16 }, (_, i) => ({
      id: i,
      x: `${(r() * 96).toFixed(1)}%`,
      y: `${(r() * 92).toFixed(1)}%`,
      s: `${(14 + r() * 26).toFixed(0)}px`,
      c: SHAPE_COLORS[i % SHAPE_COLORS.length],
      kind: SHAPE_KINDS[i % SHAPE_KINDS.length],
      dur: `${(4 + r() * 5).toFixed(1)}s`,
      delay: `${(-r() * 6).toFixed(1)}s`
    }));
  }, []);

  const pickCategories = CATEGORIES.filter((c) => c.id !== 'todos' && TEMPLATES.some((t) => t.category === c.id));
  const filtered = category === 'todos' ? TEMPLATES : TEMPLATES.filter((t) => t.category === category);
  const visible = filtered.slice(0, shown);
  const remaining = filtered.length - visible.length;

  const choose = (id) => {
    setCategory(id);
    setShown(PAGE_SIZE);
    scrollToId('catalogo');
  };

  const steps = [
    { icon: Palette, title: 'Elige tu diseño', text: 'Abre las demos y prueba cada animación desde tu celular.' },
    { icon: PenLine, title: 'La personalizamos', text: 'Nombres, fecha, fotos, ubicación con GPS, itinerario y música.' },
    { icon: Share2, title: 'Compártela', text: 'Un solo enlace listo para enviar por WhatsApp a todos tus invitados.' }
  ];

  return (
    <div className="ff-root eyp-protect min-h-screen overflow-x-clip font-sans">
      <a href="#contenido-principal" className="sr-skip-link">
        Saltar al contenido principal
      </a>

      {/* ---------- Barra flotante ---------- */}
      <header className="ff-nav">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
          className="flex items-center gap-2.5"
        >
          <img
            src={BRAND_LOGO}
            srcSet={BRAND_LOGO_SRCSET}
            width={36}
            height={36}
            decoding="async"
            alt="Logo Eventos & Papel"
            draggable="false"
            className="h-9 w-9 rounded-full border-2 border-[#1b1230] object-cover"
          />
          <span className="font-serif text-sm font-bold tracking-wide sm:text-base">
            EVENTOS <span className="text-[var(--coral)]">&amp;</span> PAPEL
          </span>
        </button>

        <nav aria-label="Navegación principal" className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <button type="button" onClick={() => scrollToId('eventos')} className="ff-link">Tu evento</button>
          <button type="button" onClick={() => scrollToId('catalogo')} className="ff-link">Catálogo</button>
          <button type="button" onClick={() => scrollToId('como-funciona')} className="ff-link">Cómo funciona</button>
        </nav>

        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="ff-btn ff-btn--green !px-4 !py-2 !text-xs">
          <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
          <span>Cotizar</span>
        </a>
      </header>

      <main id="contenido-principal">
      {/* ---------- Hero ---------- */}
      <section ref={heroRef} className={`ff-hero ${heroInView ? '' : 'is-offscreen'}`}>
        <div className="ff-blob ff-blob--a" aria-hidden="true" />
        <div className="ff-blob ff-blob--b" aria-hidden="true" />
        <div className="ff-blob ff-blob--c" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {shapes.map((s) => (
            <i
              key={s.id}
              className={`ff-shape ${s.kind}`}
              style={{ '--x': s.x, '--y': s.y, '--s': s.s, '--c': s.c, '--dur': s.dur, '--delay': s.delay }}
            />
          ))}
        </div>

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-28 lg:grid-cols-[1.1fr_0.9fr] lg:pt-32">
          <div className="text-center lg:text-left">
            <span className="ff-tag">
              <Sparkles className="h-3.5 w-3.5" /> Invitaciones digitales interactivas
            </span>
            <h1 className="mt-5 font-serif text-[2.6rem] font-extrabold leading-[1.05] sm:text-6xl lg:text-7xl">
              Invitaciones que se sienten como una{' '}
              <span className="ff-hl">
                <em>fiesta</em>
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#5d5470] sm:text-lg lg:mx-0">
              Sorprende a tus invitados desde el primer toque: animaciones, música, ubicación y cuenta
              regresiva en un solo enlace. Sin papel y listo para WhatsApp.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <button type="button" onClick={() => scrollToId('catalogo')} className="ff-btn">
                <span>Ver catálogo</span>
                <ArrowDown className="h-4 w-4" />
              </button>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="ff-btn ff-btn--green">
                <WhatsAppIcon className="h-4 w-4" />
                <span>Cotizar por WhatsApp</span>
              </a>
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#5d5470]">
              {TEMPLATES.length} diseños · bodas · XV · baby shower · infantiles · graduaciones · corporativo
            </p>
          </div>

          <PhoneShowcase active={heroInView} />
        </div>
      </section>

      {/* ---------- Elige tu evento ---------- */}
      <section id="eventos" className="px-5 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-10 text-center">
            <p className="ff-eyebrow">¿Qué vas a celebrar?</p>
            <h2 className="mt-2 font-serif text-3xl font-extrabold md:text-5xl">Elige tu tipo de evento</h2>
          </Reveal>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {pickCategories.map((c, i) => {
              const inCategory = TEMPLATES.filter((t) => t.category === c.id);
              const scene = SCENES[inCategory[0].scene];
              const CatIcon = CATEGORY_ICONS[c.id] ?? Sparkles;
              const count = inCategory.length;
              return (
                <Reveal key={c.id} delay={i * 0.06}>
                  <button
                    type="button"
                    onClick={() => choose(c.id)}
                    className="ff-tile"
                    style={{ background: scene.bg, color: scene.ink, '--rot': `${i % 2 ? 1.5 : -1.5}deg` }}
                  >
                    <span className="ff-tile-ico" style={{ color: scene.accent }}>
                      <CatIcon className="h-6 w-6" />
                    </span>
                    <span className="font-serif text-lg font-bold leading-tight">{c.label}</span>
                    <span className="text-[11px] font-semibold uppercase tracking-widest opacity-75">
                      {count} {count === 1 ? 'diseño' : 'diseños'}
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- Beneficios (bento) ---------- */}
      <section className="px-5 pb-16 md:pb-24">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          <Reveal className="md:col-span-2">
            <div className="ff-bento ff-bento--violet">
              <Sparkles className="h-8 w-8" />
              <h3 className="mt-4 font-serif text-2xl font-extrabold md:text-3xl">Interactivas</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/95 md:text-base">
                Animaciones envolventes, aperturas dinámicas y música para emocionar desde el primer toque.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['Confeti', 'Pétalos', 'Nieve', 'Globos', 'Regalos'].map((t) => (
                  <span key={t} className="ff-bento-chip">{t}</span>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="ff-bento ff-bento--teal">
              <MapPin className="h-8 w-8" aria-hidden="true" />
              <h3 className="mt-4 font-serif text-2xl font-extrabold">Todo en un link</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/95">
                Ubicaciones con GPS en vivo, galería fotográfica, itinerario y cuenta regresiva.
              </p>
            </div>
          </Reveal>

          <Reveal className="md:col-span-3" delay={0.05}>
            <div className="ff-bento ff-bento--coral flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
              <div>
                <Send className="h-8 w-8" aria-hidden="true" />
                <h3 className="mt-4 font-serif text-2xl font-extrabold md:text-3xl">Ecológico y rápido</h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/95 md:text-base">
                  Sin impresiones costosas ni esperas. Comparte tu invitación al instante por WhatsApp.
                </p>
              </div>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="ff-btn ff-btn--light shrink-0">
                <WhatsAppIcon className="h-4 w-4" />
                <span>Quiero la mía</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Catálogo ---------- */}
      <section id="catalogo" className="ff-catalog px-5 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-8 text-center">
            <p className="ff-eyebrow">Colección interactiva</p>
            <h2 className="mt-2 font-serif text-3xl font-extrabold md:text-5xl">Explora las plantillas</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#5d5470] md:text-base">
              Toca cualquiera para probar la demostración tal como la verán tus invitados.
            </p>
          </Reveal>

          <div className="mb-8 flex flex-wrap items-center justify-center gap-3 text-sm font-semibold">
            <span>
              Mostrando: <b className="text-[var(--violet)]">{categoryLabel(category)}</b>
            </span>
            {category !== 'todos' && (
              <button
                type="button"
                onClick={() => {
                  setCategory('todos');
                  setShown(PAGE_SIZE);
                }}
                className="ff-reset"
              >
                Ver todos
              </button>
            )}
            <button
              type="button"
              onClick={() => setQuickSampleOpen(true)}
              className="ff-btn !bg-[#ffc93c] !text-[#1b1230] !px-4 !py-2 !text-xs !shadow-[3px_3px_0_#1b1230]"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Muestra rápida</span>
            </button>
          </div>

          <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((t) => (
                <CatalogCard key={t.id} t={t} onOpenDemo={handleOpenDemo} />
              ))}
            </AnimatePresence>
          </motion.div>

          {remaining > 0 && (
            <div className="mt-12 text-center">
              <button type="button" onClick={() => setShown((n) => n + PAGE_SIZE)} className="ff-btn">
                <span>Ver más diseños ({remaining})</span>
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ---------- Cómo funciona ---------- */}
      <section id="como-funciona" className="px-5 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-12 text-center">
            <p className="ff-eyebrow">Así de fácil</p>
            <h2 className="mt-2 font-serif text-3xl font-extrabold md:text-5xl">Tres pasos y listo</h2>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12}>
                <div className="ff-step">
                  <span className="ff-step-num">{i + 1}</span>
                  <s.icon className="h-7 w-7 text-[#7c5cff]" />
                  <h3 className="mt-3 font-serif text-xl font-bold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5d5470]">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Cierre ---------- */}
      <section className="px-5 pb-20">
        <Reveal>
          <div className="ff-final mx-auto max-w-4xl text-center">
            <h2 className="font-serif text-3xl font-extrabold md:text-5xl">¿Lista tu próxima celebración?</h2>
            <p className="mx-auto mt-3 max-w-lg text-base text-white/95">
              Cuéntanos qué vas a celebrar y te preparamos una cotización por WhatsApp.
            </p>
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="ff-btn ff-btn--light mt-7">
              <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
              <span>Cotizar mi invitación</span>
            </a>
          </div>
        </Reveal>
      </section>
      </main>

      {/* ---------- Modal de Muestra Rápida (Paquetes de 5 plantillas, carga diferida) ---------- */}
      {quickSampleOpen && (
        <Suspense fallback={null}>
          <QuickSampleModal
            open={quickSampleOpen}
            onClose={() => setQuickSampleOpen(false)}
            onOpenDemo={handleOpenDemo}
          />
        </Suspense>
      )}

      {/* ---------- WhatsApp flotante ---------- */}
      <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="Cotizar por WhatsApp" className="ff-wa">
        <WhatsAppIcon className="h-6 w-6" />
        <span className="hidden sm:inline">Cotizar Invitación</span>
      </a>

      {/* ---------- Pie de página ---------- */}
      <footer className="ff-footer px-5 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-3.5 sm:flex-row">
            <img
              src={BRAND_LOGO}
              srcSet={BRAND_LOGO_SRCSET}
              width={48}
              height={48}
              loading="lazy"
              decoding="async"
              alt="Logo Eventos & Papel"
              draggable="false"
              className="h-12 w-12 rounded-full border-2 border-[#ffc93c] object-cover"
            />
            <div>
              <p className="font-serif text-lg font-bold tracking-wide">
                EVENTOS <span className="text-[#ff5c7a]">&amp;</span> PAPEL
              </p>
              <p className="mt-1 text-xs opacity-60">
                © {new Date().getFullYear()} Eventos &amp; Papel. Todos los derechos reservados.
              </p>
            </div>
          </div>

          <a
            href={TIKTOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition hover:bg-white/10"
          >
            <TikTokIcon className="h-4 w-4 text-[#ffc93c]" />
            <span>Síguenos en TikTok</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
