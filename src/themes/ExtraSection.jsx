import { useContext, useMemo, useState } from 'react';
import { ExclusiveContentContext } from './themeContent';

/**
 * Secciones extra que agrega el cliente en el panel (texto, lista de nombres o fotos con título),
 * dibujadas con las mismas clases de tarjeta y títulos de cada diseño exclusivo.
 */
const STYLES = {
  academic: {
    wrap: 'flex flex-col justify-center h-full px-6 py-10 max-w-lg mx-auto w-full font-sans',
    head: 'text-center mb-6',
    title: 'font-serif text-3xl',
    card: 'academic-card p-5 rounded-xl text-center',
    text: 'text-sm opacity-85',
    photo: 'relative h-40 rounded-xl overflow-hidden academic-card',
  },
  gala: {
    wrap: 'flex flex-col justify-center h-full px-6 py-10 max-w-lg mx-auto w-full font-sans',
    head: 'text-center mb-6',
    title: 'font-serif text-3xl',
    card: 'gala-card p-5 rounded-xl text-center',
    text: 'text-sm opacity-85',
    photo: 'relative h-40 rounded-xl overflow-hidden gala-card',
  },
  corporate: {
    wrap: 'flex flex-col justify-center h-full px-6 py-10 max-w-2xl mx-auto w-full',
    head: 'border-l-4 pl-4 mb-6',
    title: 'text-3xl font-black',
    card: 'corporate-card p-5 rounded-xl',
    text: 'text-sm opacity-85',
    photo: 'relative h-40 rounded-xl overflow-hidden corporate-card',
  },
  botanical: {
    wrap: 'flex flex-col justify-center min-h-full px-5 py-10 max-w-md mx-auto w-full',
    head: 'text-center mb-6',
    title: 'font-script text-4xl md:text-5xl botanical-accent',
    card: 'botanical-card rounded-2xl p-5 shadow-sm text-center',
    text: 'text-sm opacity-85',
    photo: 'relative h-40 rounded-xl overflow-hidden botanical-card',
  },
  'birthday-party': {
    wrap: 'm-auto w-full max-w-lg px-6 py-4',
    head: 'mb-4 text-center',
    title: 'bp-h2',
    card: 'bp-card text-center',
    text: 'bp-text',
    photo: 'bp-card relative h-40 overflow-hidden !p-0',
  },
  christmas: {
    wrap: 'm-auto w-full max-w-lg px-6 py-6',
    head: 'mb-5 text-center',
    title: 'xmas-glow-title font-script text-4xl',
    card: 'xmas-card p-4 text-center',
    text: 'text-sm text-[color:var(--xmas-snow)]',
    photo: 'xmas-card xmas-photo relative h-40 overflow-hidden',
  },
  'christmas-globe': {
    wrap: 'cg-slide',
    head: 'text-center',
    title: 'cg-h2 cg-glow',
    card: 'cg-card text-center',
    text: 'cg-sm',
    photo: 'cg-photo',
  },
  'highschool-grad': {
    wrap: 'm-auto w-full max-w-lg px-6 py-6',
    head: 'mb-5 text-center',
    title: 'font-display text-2xl font-bold md:text-3xl',
    card: 'hsg-card p-4 text-center',
    text: 'text-sm text-[color:var(--hsg-silver)]',
    photo: 'hsg-card hsg-photo relative h-40 overflow-hidden',
  },
  wedding: {
    wrap: 'relative z-10 min-h-full w-full flex items-center justify-center px-5 py-16',
    inner: 'wedding-card w-full max-w-2xl rounded-[32px] p-6 sm:p-10 text-center',
    head: 'mb-5',
    title: 'wedding-serif text-3xl sm:text-4xl font-semibold text-[#3B2E32]',
    card: 'rounded-2xl bg-[#FAF6F0]/90 border border-[#D8A7B1]/35 p-4 sm:p-5',
    text: 'text-sm text-[#5A464C] leading-relaxed',
    photo: 'relative h-40 rounded-2xl overflow-hidden border border-[#C5A059]/45 bg-[#FAF6F0]',
  },
  curtain: {
    wrap: 'flex flex-col justify-center max-w-sm w-full py-4',
    head: 'text-center mb-4',
    title: 'font-script text-4xl md:text-5xl text-[#8C6D46]',
    card: 'curtain-glass-card p-4 rounded-2xl shadow-sm text-center',
    text: 'text-sm text-stone-700',
    photo: 'curtain-glass-card relative h-36 overflow-hidden rounded-xl',
  },
  quince: {
    wrap: 'flex flex-col justify-center max-w-sm w-full py-4',
    head: 'text-center mb-4',
    title: 'font-script text-4xl md:text-5xl text-[#1E3A8A] drop-shadow-[0_2px_8px_rgba(255,255,255,0.9)]',
    card: 'quince-glass-card p-4 rounded-2xl text-center',
    text: 'text-sm text-slate-700',
    photo: 'quince-glass-card relative h-36 overflow-hidden rounded-xl',
  },
};

function Photo({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <div className={className}>
      <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover" onError={() => setFailed(true)} />
    </div>
  );
}

/** Una sección extra del cliente con el estilo del diseño indicado. */
export function ExtraSection({ index, styleKey }) {
  const content = useContext(ExclusiveContentContext);
  const section = content?.extraSections?.[index];
  const s = STYLES[styleKey] || STYLES.academic;
  if (!section) return null;

  const body = (
    <>
      <div className={s.head}>
        <h2 className={`${s.title} [overflow-wrap:anywhere]`}>{section.title}</h2>
      </div>
      {section.type === 'text' && (
        <div className={s.card}>
          <p className={`${s.text} whitespace-pre-line [overflow-wrap:anywhere]`}>{section.text}</p>
        </div>
      )}
      {section.type === 'list' && (
        <div className={s.card}>
          <ul className={`${s.text} space-y-1.5 [overflow-wrap:anywhere]`}>
            {section.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {section.type === 'photos' && (
        <div className="eyp-gallery grid grid-cols-2 gap-3">
          {section.photos.map((src, i) => (
            <Photo key={`${src}-${i}`} src={src} alt={`${section.title}: foto ${i + 1}`} className={s.photo} />
          ))}
        </div>
      )}
    </>
  );

  return <section className={s.wrap}>{s.inner ? <div className={s.inner}>{body}</div> : body}</section>;
}

// Un componente estable por diseño y posición: la diapositiva no se vuelve a montar en cada render
const slideCache = new Map();
function extraSlide(styleKey, index) {
  const key = `${styleKey}:${index}`;
  if (!slideCache.has(key)) {
    const Slide = () => <ExtraSection index={index} styleKey={styleKey} />;
    Slide.displayName = `ExtraSection${index + 1}`;
    slideCache.set(key, Slide);
  }
  return slideCache.get(key);
}

/**
 * Agrega las secciones extra del cliente antes de la última diapositiva (Ubicación / confirmación).
 * `toSlide(Component, index, section)` adapta el formato de cada diseño (ej. objetos en Boda Marfil).
 * Debe ser una función estable (definida fuera del componente).
 */
export function useExtraSlides(slides, styleKey, toSlide = null) {
  const content = useContext(ExclusiveContentContext);
  const sections = content?.extraSections;
  return useMemo(() => {
    if (!sections?.length) return slides;
    const extras = sections.map((section, i) => {
      const Slide = extraSlide(styleKey, i);
      return toSlide ? toSlide(Slide, i, section) : Slide;
    });
    return [...slides.slice(0, -1), ...extras, slides[slides.length - 1]];
  }, [slides, styleKey, sections, toSlide]);
}
