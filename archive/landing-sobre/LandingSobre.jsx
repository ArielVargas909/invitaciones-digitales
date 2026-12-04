import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MapPin, Send, ArrowDown, ExternalLink, Palette, PenLine, Share2 } from 'lucide-react';
import {
  BRAND_LOGO,
  BRAND_LOGO_SRCSET,
  TIKTOK_URL,
  whatsappUrl,
  whatsappForTemplate
} from '../shared/contact';
import { CATEGORIES, TEMPLATES, categoryLabel } from '../shared/templates';
import TemplatePreview from '../shared/TemplatePreview';
import Reveal from '../shared/Reveal';
import { WhatsAppIcon, TikTokIcon } from '../shared/Icons';
import useContentProtection from '../shared/useContentProtection';
import '../shared/shared.css';
import './landing-sobre.css';

const PAGE_SIZE = 12;

const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

// Generador pseudo-aleatorio determinista (render puro)
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ------------------------------------------------------------------ */
/* Sobre interactivo: se abre y deja salir una invitación de muestra   */
/* ------------------------------------------------------------------ */
function Envelope() {
  const [open, setOpen] = useState(false);
  const touched = useRef(false);

  // Se abre solo a los 3 s para mostrar el efecto, salvo que el visitante ya lo haya tocado
  useEffect(() => {
    const t = setTimeout(() => {
      if (!touched.current) setOpen(true);
    }, 3200);
    return () => clearTimeout(t);
  }, []);

  const toggle = () => {
    touched.current = true;
    setOpen((o) => !o);
  };

  return (
    <div className="sb-env-wrap">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={open}
        aria-label={open ? 'Cerrar el sobre' : 'Abrir el sobre'}
        className={`sb-env ${open ? 'is-open' : ''}`}
      >
        <span className="sb-env-back" />
        <span className="sb-flap" />
        <span className="sb-letter">
          <span className="sb-letter-eyebrow">Estás invitado</span>
          <span className="sb-letter-name">Sofía &amp; Mateo</span>
          <span className="sb-letter-line" />
          <span className="sb-letter-date">24 · Diciembre · 2026</span>
          <span className="sb-letter-note">Toca · Comparte · Celebra</span>
        </span>
        <span className="sb-pocket" />
        <span className="sb-seal">
          <b>E&amp;P</b>
        </span>
      </button>
      <p className="sb-env-hint">{open ? 'Toca para cerrar' : 'Toca el sobre para abrirlo'}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */
export default function LandingSobre() {
  useContentProtection();
  const [category, setCategory] = useState('todos');
  const [shown, setShown] = useState(PAGE_SIZE);

  const dust = useMemo(() => {
    const r = seeded(4242);
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: `${(r() * 100).toFixed(1)}%`,
      s: `${(2 + r() * 4).toFixed(1)}px`,
      dur: `${(9 + r() * 10).toFixed(1)}s`,
      delay: `${(-r() * 14).toFixed(1)}s`,
      dx: `${((r() - 0.5) * 80).toFixed(0)}px`
    }));
  }, []);

  const availableCategories = CATEGORIES.filter(
    (c) => c.id === 'todos' || TEMPLATES.some((t) => t.category === c.id)
  );
  const filtered = category === 'todos' ? TEMPLATES : TEMPLATES.filter((t) => t.category === category);
  const visible = filtered.slice(0, shown);
  const remaining = filtered.length - visible.length;

  const steps = [
    { icon: Palette, title: 'Elige tu diseño', text: 'Explora el catálogo, abre las demos y prueba cada animación desde tu celular.' },
    { icon: PenLine, title: 'La personalizamos', text: 'Nombres, fecha, fotos, ubicación con GPS, itinerario y música a tu medida.' },
    { icon: Share2, title: 'Compártela por WhatsApp', text: 'Recibes un solo enlace listo para enviar a todos tus invitados, al instante.' }
  ];

  const benefits = [
    { icon: Sparkles, title: 'Interactivas', text: 'Animaciones envolventes, aperturas dinámicas y música para emocionar desde el primer toque.' },
    { icon: MapPin, title: 'Todo en un link', text: 'Ubicaciones con GPS en vivo, galería fotográfica, itinerario y cuenta regresiva en un solo lugar.' },
    { icon: Send, title: 'Ecológico y rápido', text: 'Sin impresiones costosas ni esperas. Comparte tu invitación al instante por WhatsApp.' }
  ];

  const marquee = ['Bodas', '15 Años', 'Baby Shower', 'Bautizos', 'Cumpleaños', 'Fiestas Infantiles', 'Graduaciones', 'Navidad', 'Eventos Corporativos'];

  return (
    <div className="sb-root eyp-protect min-h-screen font-sans">
      {/* ---------- Encabezado ---------- */}
      <header className="sb-header">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3">
            <img
              src={BRAND_LOGO}
              srcSet={BRAND_LOGO_SRCSET}
              width={40}
              height={40}
              decoding="async"
              alt="Logo Eventos & Papel"
              draggable="false"
              className="h-10 w-10 rounded-full border border-[#D4AF37]/60 object-cover"
            />
            <span className="font-serif text-base font-semibold tracking-wider text-white md:text-lg">
              EVENTOS <span className="text-[#D4AF37]">&amp;</span> PAPEL
            </span>
          </button>

          <nav className="hidden items-center gap-8 text-[11px] uppercase tracking-[0.22em] text-neutral-300 md:flex">
            <button type="button" onClick={() => scrollToId('como-funciona')} className="transition hover:text-[#F9E498]">Cómo funciona</button>
            <button type="button" onClick={() => scrollToId('catalogo')} className="transition hover:text-[#F9E498]">Catálogo</button>
          </nav>

          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="sb-btn-gold !px-4 !py-2 !text-[10px]">
            <WhatsAppIcon className="h-4 w-4" />
            <span>Cotizar</span>
          </a>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="sb-hero">
        <div className="sb-hero-glow" aria-hidden="true" />
        <div className="sb-dust" aria-hidden="true">
          {dust.map((d) => (
            <i key={d.id} style={{ '--x': d.x, '--s': d.s, '--dur': d.dur, '--delay': d.delay, '--dx': d.dx }} />
          ))}
        </div>

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-6 px-5 pb-16 pt-10 lg:grid-cols-2 lg:gap-10 lg:pt-16">
          <div className="text-center lg:text-left">
            <p className="sb-eyebrow">Invitaciones digitales interactivas</p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Tu invitación,{' '}
              <span className="sb-gold-text block font-normal italic">una experiencia que se abre</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base font-light leading-relaxed text-neutral-300 sm:text-lg lg:mx-0">
              Sorprende a tus invitados, ahorra tiempo y olvídate del papel. Animaciones, música, ubicación y
              cuenta regresiva en un solo enlace.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <button type="button" onClick={() => scrollToId('catalogo')} className="sb-btn-gold">
                <span>Ver catálogo</span>
                <ArrowDown className="h-4 w-4" />
              </button>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="sb-btn-ghost">
                <WhatsAppIcon className="h-4 w-4" />
                <span>Cotizar por WhatsApp</span>
              </a>
            </div>

            <dl className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-4 lg:mx-0">
              {[
                [`${TEMPLATES.length}`, 'diseños'],
                ['100%', 'interactivas'],
                ['1', 'solo enlace']
              ].map(([n, label]) => (
                <div key={label} className="border-l border-[#D4AF37]/40 pl-3 text-left">
                  <dt className="font-serif text-2xl text-[#F9E498]">{n}</dt>
                  <dd className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <Envelope />
        </div>
      </section>

      {/* ---------- Cinta de eventos ---------- */}
      <div className="sb-marquee" aria-hidden="true">
        <div className="sb-marquee-track">
          {[...marquee, ...marquee, ...marquee, ...marquee].map((m, i) => (
            <span key={i} className="flex items-center gap-10">
              <span>{m}</span>
              <span className="text-[#D4AF37]">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ---------- Cómo funciona ---------- */}
      <section id="como-funciona" className="px-5 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-14 text-center">
            <p className="sb-eyebrow">Así de simple</p>
            <h2 className="mt-3 font-serif text-3xl text-white md:text-4xl">De la idea al enlace, en tres pasos</h2>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12}>
                <div className="sb-step">
                  <span className="sb-step-num">0{i + 1}</span>
                  <span className="sb-step-ico">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-serif text-xl text-white">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Beneficios ---------- */}
      <section className="px-5 pb-20 md:pb-28">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {benefits.map((b, i) => (
            <Reveal key={b.title} delay={i * 0.1}>
              <div className="sb-benefit">
                <b.icon className="h-6 w-6 text-[#D4AF37]" />
                <h3 className="mt-4 font-serif text-xl text-white">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">{b.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Catálogo ---------- */}
      <section id="catalogo" className="sb-catalog px-5 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-10 text-center">
            <p className="sb-eyebrow">Colección interactiva</p>
            <h2 className="mt-3 font-serif text-3xl text-white md:text-4xl">Explora nuestras plantillas</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-400 md:text-base">
              Toca cualquiera para vivir la demostración en tiempo real, como la verán tus invitados.
            </p>
          </Reveal>

          <div className="mb-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filtrar por tipo de evento">
            {availableCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={category === c.id}
                onClick={() => {
                  setCategory(c.id);
                  setShown(PAGE_SIZE);
                }}
                className={`sb-chip ${category === c.id ? 'is-active' : ''}`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            <AnimatePresence mode="popLayout">
              {visible.map((t) => (
                <motion.article
                  key={t.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.35 }}
                  className="sb-tpl"
                >
                  <Link to={t.route} className="sb-phone" aria-label={`Ver demo: ${t.title}`}>
                    <span className="sb-notch" />
                    <span className="sb-screen">
                      <TemplatePreview scene={t.scene} />
                    </span>
                    {t.isNew && <span className="sb-new">Nuevo</span>}
                  </Link>

                  <p className="sb-tpl-cat">{categoryLabel(t.category)}</p>
                  <h3 className="sb-tpl-title">{t.title}</h3>
                  <p className="sb-tpl-desc">{t.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Link to={t.route} className="sb-btn-gold !px-4 !py-2 !text-[10px]">
                      <span>Ver demo</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={whatsappForTemplate(t.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Cotizar ${t.title} por WhatsApp`}
                      className="sb-icon-btn"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                    </a>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>

          {remaining > 0 && (
            <div className="mt-12 text-center">
              <button type="button" onClick={() => setShown((n) => n + PAGE_SIZE)} className="sb-btn-ghost">
                <span>Ver más diseños ({remaining})</span>
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ---------- Cierre ---------- */}
      <section className="px-5 py-20 md:py-28">
        <Reveal>
          <div className="sb-final mx-auto max-w-4xl text-center">
            <p className="sb-eyebrow">¿Hablamos?</p>
            <h2 className="mt-3 font-serif text-3xl text-white md:text-5xl">
              Hagamos que tu evento <span className="sb-gold-text italic">empiece en la invitación</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-neutral-300">
              Cuéntanos qué vas a celebrar y te preparamos una cotización por WhatsApp.
            </p>
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="sb-btn-gold mt-8">
              <WhatsAppIcon className="h-5 w-5" />
              <span>Cotizar mi invitación</span>
            </a>
          </div>
        </Reveal>
      </section>

      {/* ---------- WhatsApp flotante ---------- */}
      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Cotizar por WhatsApp"
        className="sb-wa"
      >
        <WhatsAppIcon className="h-6 w-6" />
        <span className="hidden sm:inline">Cotizar Invitación</span>
      </a>

      {/* ---------- Pie de página ---------- */}
      <footer className="border-t border-white/10 px-5 py-12">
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
              className="h-12 w-12 rounded-full border border-[#D4AF37]/60 object-cover"
            />
            <div>
              <p className="font-serif text-lg font-semibold tracking-wider text-white">
                EVENTOS <span className="text-[#D4AF37]">&amp;</span> PAPEL
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                © {new Date().getFullYear()} Eventos &amp; Papel. Todos los derechos reservados.
              </p>
            </div>
          </div>

          <a
            href={TIKTOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-white/10"
          >
            <TikTokIcon className="h-4 w-4 text-[#D4AF37]" />
            <span>Síguenos en TikTok</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
