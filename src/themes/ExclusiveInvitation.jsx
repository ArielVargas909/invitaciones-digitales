import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { fontById } from '../lib/fontStyles';
import { CalendarCheck, Music, Pause, X } from 'lucide-react';
import LiveRsvpCard from '../themes-pack/engine/LiveRsvpCard';
import '../themes-pack/engine/engine.css';
import './adaptiveGallery.css';
import { ExclusiveContentContext, ExclusiveLiveContext } from './themeContent';

/**
 * Diseños exclusivos que se pueden usar como invitación real desde el panel.
 * La clave es el `id` del catálogo (landing-options/shared/templates.js) que se guarda
 * en content.exclusiveDesign. `ownRsvp` / `ownMusic`: el diseño ya trae su propio formulario o reproductor.
 */
const DESIGNS = {
  'boda-botanica': { load: () => import('./botanical/BotanicalTheme'), props: { tipoEvento: 'boda' } },
  'boda-cortina': { load: () => import('./curtain/CurtainTheme'), props: { tipoEvento: 'boda' } },
  'quince-magico': { load: () => import('./quince/QuinceTheme'), props: { tipoEvento: '15-anos' } },
  'quince-gala': { load: () => import('./gala/GalaTheme') },
  'graduacion-academic': { load: () => import('./academic/AcademicTheme') },
  'cumpleanos-fiesta': { load: () => import('./botanical/BotanicalTheme'), props: { tipoEvento: 'cumpleanos' } },
  'corporativo-ejecutivo': { load: () => import('./corporate/CorporateTheme') },
  'boda-marfil': { load: () => import('./wedding/WeddingTheme') },
  'graduacion-secundaria': { load: () => import('./highschool-grad/HighschoolGradTheme') },
  navidad: { load: () => import('./christmas/ChristmasTheme') },
  'navidad-esfera': { load: () => import('./christmas-globe/ChristmasGlobeTheme'), ownMusic: true },
  'cumpleanos-party': { load: () => import('./birthday-party/BirthdayPartyTheme'), ownRsvp: true },
};

const lazyCache = new Map();
function getLazyComponent(id) {
  if (!lazyCache.has(id)) lazyCache.set(id, lazy(DESIGNS[id].load));
  return lazyCache.get(id);
}

// Colores neutros para la tarjeta de confirmación (usa las clases del motor: eng-card, eng-btn...)
const RSVP_VARS = {
  '--e-ink': '#1b1230',
  '--e-accent': '#6742f5',
  '--e-on': '#ffffff',
  '--e-btn-ink': '#ffffff',
  '--e-surface': '#ffffff',
  '--e-paper': '#ffffff',
  '--e-bg': '#fff8f1',
  color: '#1b1230',
};

const FLOAT_BTN =
  'inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-black/55 px-3 py-2 text-[11px] font-bold text-white shadow-lg backdrop-blur-md';

function MusicToggle({ src }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => audioRef.current?.pause(), []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  return (
    <>
      <audio ref={audioRef} src={src} loop preload="none" />
      <button type="button" onClick={toggle} aria-pressed={playing} className={FLOAT_BTN}>
        {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Music className="h-3.5 w-3.5" aria-hidden="true" />}
        <span>{playing ? 'Pausar' : 'Música'}</span>
      </button>
    </>
  );
}

/**
 * Muestra un diseño exclusivo con los datos de una invitación real.
 * - `content`: contenido validado con Zod (lo que se llena en el panel).
 * - `liveSlug` / `guestPass`: solo en /i/:slug, para guardar la confirmación de asistencia.
 * - `watermark`: marca "Vista previa" (invitaciones sin pagar en el panel).
 */
export default function ExclusiveInvitation({ designId, content, liveSlug = null, guestPass = null, watermark = false }) {
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const design = DESIGNS[designId];
  if (!design) return null;

  const Component = getLazyComponent(designId);
  const mainLocation = content.locations?.[0] || { name: '', address: '' };
  const showMusic = Boolean(content.musicUrl) && !design.ownMusic;
  const showRsvp = !design.ownRsvp;
  const font = fontById(content.style?.font);

  return (
    <ExclusiveContentContext.Provider value={content}>
      <ExclusiveLiveContext.Provider value={{ slug: liveSlug, guestPass }}>
        <Suspense fallback={<div className="flex min-h-[100dvh] items-center justify-center bg-neutral-950 text-xs text-white">Cargando invitación...</div>}>
          {font ? (
            // Tipo de letra elegido: reemplaza la del diseño sin tocar colores ni distribución
            <div className="eyp-font contents" style={{ '--eyp-display': font.display, '--eyp-body': font.body }}>
              <Component {...(design.props || {})} />
            </div>
          ) : (
            <Component {...(design.props || {})} />
          )}
        </Suspense>

        {(showMusic || showRsvp) && (
          <div className="fixed right-3 top-3 z-[60] flex flex-col items-end gap-2">
            {showRsvp && (
              <button type="button" onClick={() => setRsvpOpen(true)} className={FLOAT_BTN}>
                <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Confirmar asistencia</span>
              </button>
            )}
            {showMusic && <MusicToggle src={content.musicUrl} />}
          </div>
        )}

        {rsvpOpen && (
          <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-3 sm:items-center" onClick={() => setRsvpOpen(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Confirmar asistencia"
              onClick={(e) => e.stopPropagation()}
              style={RSVP_VARS}
              className="relative max-h-[90%] w-full max-w-md overflow-y-auto rounded-3xl bg-[#fff8f1] p-4 pt-10 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setRsvpOpen(false)}
                aria-label="Cerrar"
                className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1b1230]/30 bg-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <LiveRsvpCard
                slug={liveSlug}
                guestPass={guestPass}
                hostWhatsapp={content.rsvp?.whatsapp ?? null}
                mode={content.rsvp?.mode ?? 'saved'}
                eventMeta={{
                  slug: liveSlug || designId,
                  templateSlug: designId,
                  title: `${content.kicker ? `${content.kicker} · ` : ''}${content.name || ''}`,
                  startIso: content.date,
                  locationName: mainLocation.name,
                  locationAddress: mainLocation.address,
                  description: content.message || '',
                }}
              />
            </div>
          </div>
        )}

        {watermark && (
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] flex items-center justify-center overflow-hidden">
            <span className="-rotate-[28deg] select-none whitespace-nowrap text-4xl font-black uppercase tracking-[0.3em] text-white/25 [text-shadow:0_2px_10px_rgba(0,0,0,0.35)]">
              Vista previa
            </span>
          </div>
        )}
      </ExclusiveLiveContext.Provider>
    </ExclusiveContentContext.Provider>
  );
}
