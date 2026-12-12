import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion, prefersReducedMotion } from '../../lib/motion.js';
import {
  Sparkles,
  MapPin,
  Send,
  Clock,
  Music,
  Images,
  ArrowUpRight,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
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
  Layers,
  Check,
  Plus,
  QrCode,
  Tag
} from 'lucide-react';
import {
  BRAND_LOGO,
  BRAND_LOGO_SRCSET,
  TIKTOK_URL,
  whatsappUrl,
  whatsappForTemplate,
  whatsappForPackage
} from '../shared/contact';
import { CATEGORIES, STYLES, TEMPLATES, categoryLabel, styleLabel } from '../shared/templates';
import {
  PRICING_PACKAGES,
  PRICING_DISCLAIMER,
  LAUNCH_PRICE_LABEL,
  ORDER_SUMMARY,
  FAQ_ITEMS,
  formatPriceBs,
  EXCLUSIVE_NOTE
} from '../shared/pricing';
import { TESTIMONIALS } from '../shared/testimonials';
import { track } from '../shared/analytics';
import TemplatePreview, { SCENES } from '../shared/TemplatePreview';
import Reveal from '../shared/Reveal';
import RequestForm from './RequestForm';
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
const viewedTemplates = new Set();

const CatalogCard = memo(function CatalogCard({ t, onOpenDemo }) {
  const cardRef = useRef(null);

  useEffect(() => {
    const node = cardRef.current;
    if (!node || viewedTemplates.has(t.id) || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !viewedTemplates.has(t.id)) {
          viewedTemplates.add(t.id);
          track('ver_plantilla', { template_slug: t.id, category: t.category, placement: 'catalog' });
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [t.id, t.category]);

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="ff-card"
    >
      <Link
        to={t.route}
        onClick={() => {
          track('abrir_demo', { placement: 'catalog_card_media', template_slug: t.id, category: t.category });
          onOpenDemo();
        }}
        className="ff-card-media"
        aria-label={`Ver demo: ${t.title}`}
      >
        <TemplatePreview scene={t.scene} />
        {t.isNew && <span className="ff-new">¡Nuevo!</span>}
        {t.exclusive && <span className="ff-exclusive">Exclusivo</span>}
        <span className="ff-card-open">
          Ver demo <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Link>

      <div className="ff-card-body">
        <span className="ff-pill">{categoryLabel(t.category)}</span>
        <h3 className="mt-2 font-serif text-xl font-bold leading-snug">{t.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5d5470]">{t.description}</p>
        {t.exclusive && <p className="mt-1.5 text-xs font-bold text-[#6742f5]">{EXCLUSIVE_NOTE}</p>}

        <div className="mt-4 flex items-center gap-2">
          <Link
            to={t.route}
            onClick={() => {
              track('abrir_demo', { placement: 'catalog_card_button', template_slug: t.id, category: t.category });
              onOpenDemo();
            }}
            className="ff-btn !px-4 !py-2 !text-xs"
          >
            <span>Ver demo</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <a
            href={whatsappForTemplate(t.title, t.exclusive)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              track('clic_whatsapp', {
                placement: 'catalog_card',
                template_slug: t.id,
                category: t.category,
              })
            }
            className="ff-btn ff-btn--green !px-4 !py-2 !text-xs"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>La quiero</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
});

/* ------------------------------------------------------------------ */
/* Carrusel del Catálogo (scroll-snap nativo, sin librerías)           */
/* Solo se dibujan las tarjetas cercanas a la vista para no cargar     */
/* decenas de vistas previas animadas a la vez.                        */
/* ------------------------------------------------------------------ */
const AUTOPLAY_MS = 3800;
const IDLE_AFTER_TOUCH_MS = 7000;
const MOUNT_BEFORE = 2;
const MOUNT_AFTER = 5;

function CatalogCarousel({ items, onOpenDemo, initialIndex = 0 }) {
  const rootRef = useRef(null);
  const scrollerRef = useRef(null);
  const rafRef = useRef(0);
  const hoverRef = useRef(false);
  const inViewRef = useRef(false);
  const idleUntilRef = useRef(0);
  const [active, setActive] = useState(initialIndex);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [progress, setProgress] = useState(0);

  const getStep = () => {
    const el = scrollerRef.current;
    if (!el || el.children.length < 2) return el?.clientWidth || 320;
    return el.children[1].offsetLeft - el.children[0].offsetLeft || 320;
  };

  const update = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = getStep();
    setActive(Math.max(0, Math.round(el.scrollLeft / step)));
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  }, []);

  const onScroll = () => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      update();
    });
  };

  // Al montar, volver a la tarjeta donde se quedó el usuario
  useEffect(() => {
    const el = scrollerRef.current;
    if (el && initialIndex > 0) {
      el.scrollTo({ left: initialIndex * getStep(), behavior: 'instant' });
    }
    update();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update, items.length]);

  useEffect(() => {
    writeCatalogState({ carouselIndex: active });
  }, [active]);

  // Solo avanza solo mientras el carrusel está a la vista, sin cursor encima,
  // sin que el usuario lo haya tocado hace poco y con la pestaña activa.
  const markInteraction = useCallback(() => {
    idleUntilRef.current = Date.now() + IDLE_AFTER_TOUCH_MS;
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || items.length < 2) return undefined;
    const id = setInterval(() => {
      const el = scrollerRef.current;
      if (!el || document.hidden || hoverRef.current || !inViewRef.current) return;
      if (Date.now() < idleUntilRef.current) return;
      const step = getStep();
      const max = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= max - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [playing, items.length]);

  const page = (dir) => {
    markInteraction();
    const el = scrollerRef.current;
    if (!el) return;
    const step = getStep();
    const perPage = Math.max(1, Math.floor(el.clientWidth / step));
    track('catalog_carousel_nav', { direction: dir > 0 ? 'next' : 'prev' });
    el.scrollBy({ left: dir * step * perPage, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      page(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      page(-1);
    }
  };

  const total = items.length;
  const atStart = progress <= 0.001;
  const atEnd = progress >= 0.999;

  return (
    <div
      ref={rootRef}
      className="ff-carousel"
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      onTouchStart={markInteraction}
      onPointerDown={markInteraction}
      onFocus={markInteraction}
    >
      <div
        ref={scrollerRef}
        className="ff-carousel-track"
        role="region"
        aria-roledescription="carrusel"
        aria-label="Plantillas de invitaciones"
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      >
        {items.map((t, i) => {
          const near = i >= active - MOUNT_BEFORE && i <= active + MOUNT_AFTER;
          return (
            <div
              key={t.id}
              className="ff-carousel-slide"
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${total}`}
            >
              {near ? (
                <CatalogCard t={t} onOpenDemo={onOpenDemo} />
              ) : (
                <div className="ff-card ff-card--ghost" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      <div className="ff-carousel-bar">
        <button
          type="button"
          className="ff-carousel-btn"
          onClick={() => page(-1)}
          disabled={atStart}
          aria-label="Plantillas anteriores"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="ff-carousel-meta" aria-live="polite">
          <span className="ff-carousel-count">
            {Math.min(active + 1, total)} / {total}
          </span>
          <div className="ff-carousel-progress" aria-hidden="true">
            <span style={{ width: `${Math.max(6, progress * 100)}%` }} />
          </div>
        </div>
        <button
          type="button"
          className="ff-carousel-btn"
          onClick={() => page(1)}
          disabled={atEnd}
          aria-label="Más plantillas"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="ff-carousel-btn ff-carousel-btn--small"
          onClick={() => setPlaying((v) => !v)}
          aria-label={playing ? 'Pausar avance automático' : 'Reanudar avance automático'}
          aria-pressed={!playing}
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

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

  const [styleFilter, setStyleFilter] = useState(() => {
    const saved = readCatalogState();
    return saved?.styleFilter && STYLES.some((s) => s.id === saved.styleFilter)
      ? saved.styleFilter
      : 'todos';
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

  // Guardar categoría, estilo y cantidad de diseños visibles cuando cambian
  useEffect(() => {
    writeCatalogState({ category, styleFilter });
  }, [category, styleFilter]);

  // Restaurar la posición exacta del scroll al regresar desde una demo.
  // Reintenta hasta que la página tenga altura suficiente y solo borra el dato
  // al terminar (así sobrevive a la doble ejecución de efectos en desarrollo).
  useEffect(() => {
    const saved = readCatalogState();
    if (typeof saved?.scrollY !== 'number' || saved.scrollY <= 0) return undefined;
    const targetY = saved.scrollY;
    let tries = 0;
    let timerId;

    const finish = () => writeCatalogState({ scrollY: null });
    const tick = () => {
      window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
      tries += 1;
      if (Math.abs(window.scrollY - targetY) <= 2 || tries >= 25) {
        finish();
        return;
      }
      timerId = setTimeout(tick, 80);
    };
    timerId = setTimeout(tick, 40);

    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  const handleOpenDemo = useCallback(() => {
    writeCatalogState({
      category,
      styleFilter,
      scrollY: window.scrollY
    });
  }, [category, styleFilter]);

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
  const filtered = TEMPLATES.filter((t) => {
    const matchCategory = category === 'todos' || t.category === category;
    const matchStyle = styleFilter === 'todos' || t.style === styleFilter;
    return matchCategory && matchStyle;
  });
  const visible = filtered;

  const choose = (id) => {
    track('catalog_filter_category', { category: id });
    writeCatalogState({ carouselIndex: 0 });
    setCategory(id);
    scrollToId('catalogo');
  };

  const chooseStyle = (id) => {
    track('catalog_filter_style', { style: id });
    writeCatalogState({ carouselIndex: 0 });
    setStyleFilter(id);
  };

  const resetFilters = () => {
    writeCatalogState({ carouselIndex: 0 });
    setCategory('todos');
    setStyleFilter('todos');
  };

  const stepIcons = [Palette, PenLine, Share2];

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

        <nav aria-label="Navegación principal" className="hidden items-center gap-5 text-sm font-semibold md:flex">
          <button type="button" onClick={() => scrollToId('eventos')} className="ff-link">Tu evento</button>
          <button type="button" onClick={() => scrollToId('catalogo')} className="ff-link">Catálogo</button>
          <button type="button" onClick={() => scrollToId('precios')} className="ff-link">Precios</button>
          <button type="button" onClick={() => scrollToId('como-funciona')} className="ff-link">Cómo pedir</button>
          <button type="button" onClick={() => scrollToId('preguntas')} className="ff-link">Preguntas</button>
        </nav>

        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('clic_whatsapp', { placement: 'header' })}
          className="ff-btn ff-btn--green !px-4 !py-2 !text-xs"
        >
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
              <button
                type="button"
                onClick={() => {
                  track('cta_hero_catalog', { placement: 'hero' });
                  scrollToId('catalogo');
                }}
                className="ff-btn"
              >
                <span>Ver catálogo</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('clic_whatsapp', { placement: 'hero' })}
                className="ff-btn ff-btn--green"
              >
                <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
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
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('clic_whatsapp', { placement: 'bento_eco' })}
                className="ff-btn ff-btn--light shrink-0"
              >
                <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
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

          <div className="mb-5 flex flex-wrap items-center justify-center gap-3 text-sm font-semibold">
            <span>
              Mostrando: <b className="text-[var(--violet)]">{categoryLabel(category)}</b>
              {styleFilter !== 'todos' && (
                <>
                  {' '}· <b className="text-[var(--coral)]">{styleLabel(styleFilter)}</b>
                </>
              )}
              <span className="ml-1.5 text-xs font-bold text-[#5d5470]">({filtered.length})</span>
            </span>
            {(category !== 'todos' || styleFilter !== 'todos') && (
              <button
                type="button"
                onClick={resetFilters}
                className="ff-reset"
              >
                Ver todos
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                track('cta_quick_sample', { placement: 'catalog_header' });
                setQuickSampleOpen(true);
              }}
              className="ff-btn !bg-[#ffc93c] !text-[#1b1230] !px-4 !py-2 !text-xs !shadow-[3px_3px_0_#1b1230]"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Muestra rápida</span>
            </button>
          </div>

          {/* Filtro por estilo visual */}
          <div
            role="group"
            aria-label="Filtrar plantillas por estilo"
            className="mb-8 flex flex-wrap items-center justify-center gap-2"
          >
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={styleFilter === s.id}
                onClick={() => chooseStyle(s.id)}
                className={`ff-style-chip ${styleFilter === s.id ? 'is-active' : ''}`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="mx-auto max-w-md rounded-3xl border-2 border-[#1b1230] bg-white p-8 text-center shadow-[5px_5px_0_#1b1230]">
              <p className="font-serif text-lg font-bold">
                No hay plantillas en esta combinación de evento y estilo.
              </p>
              <p className="mt-2 text-sm text-[#5d5470]">
                Prueba otro estilo o restablece los filtros para ver toda la colección.
              </p>
              <button type="button" onClick={resetFilters} className="ff-btn mt-5 !px-5 !py-2.5 !text-xs">
                Mostrar todos los diseños
              </button>
            </div>
          ) : (
            <CatalogCarousel
              key={`${category}-${styleFilter}`}
              items={visible}
              onOpenDemo={handleOpenDemo}
              initialIndex={Math.min(readCatalogState()?.carouselIndex || 0, Math.max(0, visible.length - 1))}
            />
          )}
        </div>
      </section>

      {/* ---------- Precios (4 paquetes editables en shared/pricing.js) ---------- */}
      <section id="precios" className="px-5 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-12 text-center">
            <p className="ff-eyebrow">Paquetes claros</p>
            <h2 className="mt-2 font-serif text-3xl font-extrabold md:text-5xl">Elige tu paquete ideal</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#5d5470] md:text-base">
              Todas nuestras invitaciones se entregan listas para compartir por WhatsApp. Selecciona el paquete que necesitas y cotiza al instante.
            </p>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRICING_PACKAGES.map((pkg, i) => (
              <Reveal key={pkg.id} delay={i * 0.08}>
                <article className={`ff-price-card ${pkg.highlight ? 'ff-price-card--highlight' : ''}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="ff-pill">{pkg.badge}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5d5470]">
                      <Clock className="h-3.5 w-3.5 text-[var(--violet)]" aria-hidden="true" />
                      {pkg.deliveryTime}
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-2xl font-extrabold text-[#1b1230]">{pkg.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5d5470]">{pkg.tagline}</p>

                  <div className="mt-5 border-y-2 border-dashed border-[#1b1230]/20 py-4">
                    {pkg.listPriceBs && (
                      <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#5d5470]">
                        <s aria-label={`Precio normal ${formatPriceBs(pkg.listPriceBs)}`}>{formatPriceBs(pkg.listPriceBs)}</s>
                        <span className="rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#1b1230]">
                          {LAUNCH_PRICE_LABEL}
                        </span>
                      </p>
                    )}
                    <p className="font-serif text-2xl font-extrabold text-[#1b1230]">
                      {formatPriceBs(pkg.priceBs, { prefixDesde: true })}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#5d5470]">
                      {PRICING_DISCLAIMER}
                    </p>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#1b1230]">
                    {pkg.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#1b1230] bg-[#ffc93c] text-[#1b1230]"
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={whatsappForPackage(pkg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      track('clic_paquete', {
                        placement: 'pricing_section',
                        package_id: pkg.id,
                      })
                    }
                    className={`ff-btn mt-7 w-full ${pkg.highlight ? 'ff-btn--green' : ''}`}
                  >
                    <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
                    <span>{pkg.ctaLabel}</span>
                  </a>
                </article>
              </Reveal>
            ))}
          </div>

          <p className="mt-6 text-center text-xs font-semibold text-[#5d5470]">
            {PRICING_DISCLAIMER}
          </p>

          <RequestForm />
        </div>
      </section>

      {/* ---------- Qué incluye / Cómo pedir / Plazo ---------- */}
      <section id="como-funciona" className="ff-catalog px-5 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-12 text-center">
            <p className="ff-eyebrow">Así de fácil</p>
            <h2 className="mt-2 font-serif text-3xl font-extrabold md:text-5xl">
              {ORDER_SUMMARY.howToOrderTitle}
            </h2>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {ORDER_SUMMARY.howToOrderSteps.map((s, i) => {
              const StepIcon = stepIcons[i] ?? Sparkles;
              return (
                <Reveal key={s.title} delay={i * 0.1}>
                  <div className="ff-step">
                    <span className="ff-step-num">{i + 1}</span>
                    <StepIcon className="h-7 w-7 text-[var(--violet)]" aria-hidden="true" />
                    <h3 className="mt-3 font-serif text-xl font-bold">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5d5470]">{s.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="ff-info-box">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5 text-[var(--violet)]" aria-hidden="true" />
                  <h3 className="font-serif text-xl font-extrabold">{ORDER_SUMMARY.includesTitle}</h3>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-[#1b1230]">
                  {ORDER_SUMMARY.includesItems.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--teal)]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="ff-info-box flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <QrCode className="h-5 w-5 text-[var(--coral)]" aria-hidden="true" />
                    <h3 className="font-serif text-xl font-extrabold">{ORDER_SUMMARY.deliveryTitle}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#5d5470]">{ORDER_SUMMARY.deliveryNote}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#1b1230] font-semibold">
                    {ORDER_SUMMARY.paymentNote}
                  </p>
                </div>

                <div className="mt-5">
                  <a
                    href={whatsappUrl('Hola Eventos & Papel, quisiera confirmar plazo de entrega y el QR para hacer mi pedido.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track('clic_whatsapp', { placement: 'delivery_and_qr' })}
                    className="ff-btn ff-btn--green !px-5 !py-2.5 !text-xs"
                  >
                    <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
                    <span>Consultar plazo y QR</span>
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- Prueba social (alimentada por shared/testimonials.js; oculta si está vacía) ---------- */}
      {TESTIMONIALS.length > 0 && (
        <section id="testimonios" className="px-5 py-16 md:py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mb-10 text-center">
              <p className="ff-eyebrow">Clientes reales</p>
              <h2 className="mt-2 font-serif text-3xl font-extrabold md:text-5xl">
                Lo que dicen quienes ya celebraron
              </h2>
            </Reveal>

            <div className="grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((item, i) => (
                <Reveal key={item.id} delay={i * 0.08}>
                  <blockquote className="ff-info-box flex flex-col justify-between">
                    <p className="text-sm leading-relaxed text-[#1b1230]">“{item.quote}”</p>
                    <footer className="mt-4 border-t border-[#1b1230]/15 pt-3">
                      <p className="font-serif text-base font-bold text-[#1b1230]">{item.author}</p>
                      {item.event && <p className="text-xs font-semibold text-[#5d5470]">{item.event}</p>}
                    </footer>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Preguntas frecuentes (6 temas clave) ---------- */}
      <section id="preguntas" className="px-5 py-16 md:py-24">
        <div className="mx-auto max-w-4xl">
          <Reveal className="mb-10 text-center">
            <p className="ff-eyebrow">Resolvemos tus dudas</p>
            <h2 className="mt-2 font-serif text-3xl font-extrabold md:text-5xl">Preguntas frecuentes</h2>
          </Reveal>

          <div className="space-y-3.5">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.id}
                className="ff-faq-item"
                onToggle={(e) => {
                  if (e.currentTarget.open) {
                    track('faq_open', { questionId: item.id });
                  }
                }}
              >
                <summary className="ff-faq-summary">
                  <span>{item.question}</span>
                  <span className="ff-faq-icon" aria-hidden="true">
                    <Plus className="h-4 w-4" />
                  </span>
                </summary>
                <p className="ff-faq-answer">{item.answer}</p>
              </details>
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
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('clic_whatsapp', { placement: 'final_cta' })}
              className="ff-btn ff-btn--light mt-7"
            >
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

      {/* ---------- Barra CTA fija en móvil (visible sin scroll en 360x640) ---------- */}
      <div className="ff-mobile-bar" role="region" aria-label="Accesos rápidos de cotización">
        <button
          type="button"
          onClick={() => {
            track('cta_mobile_bar_prices', { placement: 'mobile_sticky_bar' });
            scrollToId('precios');
          }}
          className="ff-btn ff-btn--light flex-1 !px-3 !py-2.5 !text-xs !shadow-[3px_3px_0_#1b1230]"
        >
          <Tag className="h-4 w-4" aria-hidden="true" />
          <span>Precios</span>
        </button>
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('clic_whatsapp', { placement: 'mobile_sticky_bar' })}
          className="ff-btn ff-btn--green flex-[1.5] !px-3 !py-2.5 !text-xs !shadow-[3px_3px_0_#1b1230]"
        >
          <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
          <span>Cotizar por WhatsApp</span>
        </a>
      </div>

      {/* ---------- WhatsApp flotante (tablet y escritorio) ---------- */}
      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Cotizar por WhatsApp"
        onClick={() => track('clic_whatsapp', { placement: 'floating_desktop' })}
        className="ff-wa"
      >
        <WhatsAppIcon className="h-6 w-6" aria-hidden="true" />
        <span className="hidden sm:inline">Cotizar Invitación</span>
      </a>

      {/* ---------- Pie de página ---------- */}
      <footer className="ff-footer px-5 pb-24 pt-12 sm:py-12">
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
              <nav aria-label="Enlaces legales" className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs sm:justify-start">
                <Link to="/privacidad" className="underline opacity-80 hover:opacity-100">
                  Política de privacidad
                </Link>
                <span aria-hidden="true" className="opacity-40">·</span>
                <Link to="/terminos" className="underline opacity-80 hover:opacity-100">
                  Términos y condiciones
                </Link>
              </nav>
            </div>
          </div>

          <a
            href={TIKTOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('cta_tiktok', { placement: 'footer' })}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition hover:bg-white/10"
          >
            <TikTokIcon className="h-4 w-4 text-[#ffc93c]" aria-hidden="true" />
            <span>Síguenos en TikTok</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
