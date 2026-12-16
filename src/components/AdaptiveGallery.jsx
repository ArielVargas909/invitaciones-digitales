import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

/**
 * Galería de una invitación real: el diseño cambia según cuántas fotos subió el cliente.
 *  1 → grande con marco y frase debajo · 2 → polaroid inclinadas · 3 → una grande y dos chicas
 *  4 → cuadrícula 2×2 · 5 o más → carrusel deslizable con puntos · 0 → nada.
 * Nunca muestra casillas de relleno: las fotos que no cargan se quitan.
 * Al tocar una foto se abre en pantalla completa y se puede deslizar a la siguiente.
 *
 * `tileClass` es la clase de tarjeta de cada diseño (borde y fondo de las fotos);
 * `frameColor` el color del marco de la foto única; `alt` el texto base de las fotos.
 */

/** Evita que el deslizamiento dentro de la galería cambie de sección en la invitación. */
const stopSwipe = { onTouchStart: (e) => e.stopPropagation(), onTouchEnd: (e) => e.stopPropagation() };

function Img({ src, alt, onFail, className = '', style }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={onFail}
      className={`h-full w-full object-cover ${className}`}
      style={style}
    />
  );
}

function Lightbox({ photos, start, alt, onClose }) {
  const track = useRef(null);
  const [index, setIndex] = useState(start);

  useEffect(() => {
    const el = track.current;
    if (el) el.scrollLeft = start * el.clientWidth;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    // En captura y sin propagar: las flechas del teclado no deben cambiar de sección detrás
    const onKey = (e) => {
      if (!['Escape', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.stopPropagation();
      e.preventDefault();
      if (e.key === 'Escape') onClose();
      else go(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (step) => {
    const el = track.current;
    if (!el) return;
    const next = Math.min(photos.length - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth) + step));
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Foto en pantalla completa"
      className="fixed inset-0 z-[1000] flex flex-col bg-black/95 text-white"
      {...stopSwipe}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-3 py-2">
        <span className="text-sm font-semibold" aria-live="polite">
          {index + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar foto"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15"
        >
          <X className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      <div
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((src, i) => (
          <div key={`${src}-${i}`} className="flex h-full w-full shrink-0 snap-center items-center justify-center p-2">
            <img src={src} alt={`${alt} ${i + 1}`} className="max-h-full max-w-full object-contain" draggable={false} />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="flex items-center justify-center gap-6 py-3">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={index === 0}
            aria-label="Foto anterior"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 disabled:opacity-30"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={index === photos.length - 1}
            aria-label="Foto siguiente"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 disabled:opacity-30"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>,
    document.body
  );
}

function Carousel({ photos, tileClass, alt, onOpen, onFail, compact }) {
  const [index, setIndex] = useState(0);
  const track = useRef(null);
  const goTo = (i) => {
    const el = track.current;
    const item = el?.children[i];
    if (item) el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.clientWidth) / 2, behavior: 'smooth' });
  };
  return (
    <div {...stopSwipe}>
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          const w = el.children[0]?.clientWidth || el.clientWidth;
          setIndex(Math.min(photos.length - 1, Math.round(el.scrollLeft / (w + 12))));
        }}
        className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[9%] pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => onOpen(i)}
            aria-label={`Ver foto ${i + 1} en grande`}
            className={`relative w-[82%] shrink-0 ${compact ? 'aspect-[4/3]' : 'aspect-[4/5]'} snap-center overflow-hidden rounded-2xl ${tileClass}`}
          >
            <Img src={src} alt={`${alt} ${i + 1}`} onFail={() => onFail(src)} />
          </button>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-1" role="tablist" aria-label="Fotos">
        {photos.map((src, i) => (
          <button
            key={`dot-${src}-${i}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Foto ${i + 1}`}
            onClick={() => goTo(i)}
            className="flex h-8 w-6 items-center justify-center"
          >
            <span className={`block h-2 rounded-full bg-current transition-all ${i === index ? 'w-5 opacity-100' : 'w-2 opacity-40'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AdaptiveGallery({
  photos = [],
  caption = '',
  tileClass = '',
  frameColor = '#C9A227',
  alt = 'Foto',
  captionClass = '',
  // Diseños con poco espacio (Navidad Esfera): fotos más bajas y ancho limitado
  compact = false,
}) {
  const [failed, setFailed] = useState(() => new Set());
  const [open, setOpen] = useState(null);
  const list = photos.filter((src) => src && !failed.has(src));
  const n = list.length;
  if (n === 0) return null;

  const fail = (src) => setFailed((prev) => new Set(prev).add(src));
  const square = compact ? 'aspect-[4/3]' : 'aspect-square';
  const tile = (src, i, extra = '') => (
    <button
      key={`${src}-${i}`}
      type="button"
      onClick={() => setOpen(i)}
      aria-label={`Ver foto ${i + 1} en grande`}
      className={`relative block overflow-hidden rounded-2xl ${tileClass} ${extra}`}
      style={{ animation: `eyp-frame-in 650ms cubic-bezier(.2,.8,.2,1) ${120 + i * 100}ms both` }}
    >
      <Img src={src} alt={`${alt} ${i + 1}`} onFail={() => fail(src)} />
    </button>
  );

  let body;
  if (n === 1) {
    body = (
      <figure className={`mx-auto w-full ${compact ? 'max-w-[15em]' : 'max-w-[20rem]'}`}>
        <button
          type="button"
          onClick={() => setOpen(0)}
          aria-label="Ver la foto en grande"
          className={`relative block w-full overflow-hidden rounded-[28px] p-1.5 ${compact ? 'aspect-[4/3]' : 'aspect-[4/5]'}`}
          style={{ background: frameColor, boxShadow: '0 14px 34px rgba(0,0,0,0.28)', animation: 'eyp-frame-in 700ms cubic-bezier(.2,.8,.2,1) 120ms both' }}
        >
          <span className="block h-full w-full overflow-hidden rounded-[22px] border-2 border-white/70">
            <Img src={list[0]} alt={`${alt} 1`} onFail={() => fail(list[0])} />
          </span>
        </button>
        {caption && <figcaption className={`mt-4 text-center text-base italic [overflow-wrap:anywhere] ${captionClass}`}>{caption}</figcaption>}
      </figure>
    );
  } else if (n === 2) {
    body = (
      <div className="flex items-center justify-center py-3">
        {list.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Ver foto ${i + 1} en grande`}
            className={`relative ${compact ? 'w-[46%]' : 'w-[52%]'} bg-white p-2 pb-8 shadow-[0_10px_24px_rgba(0,0,0,0.28)] ${i ? '-ml-[6%] mt-8' : 'z-10'}`}
            style={{ transform: `rotate(${i ? 5 : -5}deg)`, animation: `eyp-frame-in 650ms cubic-bezier(.2,.8,.2,1) ${120 + i * 140}ms both` }}
          >
            <span className="block aspect-square overflow-hidden bg-neutral-200">
              <Img src={src} alt={`${alt} ${i + 1}`} onFail={() => fail(src)} />
            </span>
          </button>
        ))}
      </div>
    );
  } else if (n === 3) {
    body = (
      <div className="grid grid-cols-2 gap-3">
        {tile(list[0], 0, `col-span-2 ${compact ? 'aspect-[2/1]' : 'aspect-[16/10]'}`)}
        {tile(list[1], 1, square)}
        {tile(list[2], 2, square)}
      </div>
    );
  } else if (n === 4) {
    body = <div className="grid grid-cols-2 gap-3">{list.map((src, i) => tile(src, i, square))}</div>;
  } else {
    body = <Carousel photos={list} tileClass={tileClass} alt={alt} onOpen={setOpen} onFail={fail} compact={compact} />;
  }

  return (
    <div className={`eyp-adaptive-gallery w-full ${compact ? 'mx-auto max-w-[15em]' : ''}`} data-count={n}>
      {body}
      {open !== null && <Lightbox photos={list} start={Math.min(open, n - 1)} alt={alt} onClose={() => setOpen(null)} />}
    </div>
  );
}
