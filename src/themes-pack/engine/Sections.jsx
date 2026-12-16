import { memo, useState } from 'react';
import PeopleGrid, { PEOPLE_TITLES } from '../../components/PeopleGrid';
import AdaptiveGallery from '../../components/AdaptiveGallery';
import { Clock, MapPin, Navigation, Music, Sparkles, Shirt, ShieldAlert, Gift, Car, Hash, Wifi } from 'lucide-react';
import { ICONS } from './icons';
import { fmtDate } from './defaults';
import useCountdown, { padCountdown } from '../../hooks/useCountdown';
import LiveRsvpCard from './LiveRsvpCard';
import SceneArt, { sceneColors } from './Scenes';
import { BurstLayer, useBurst } from './Burst';

const PackCountdown = memo(function PackCountdown({ target }) {
  const cd = useCountdown(target);

  if (cd.done) {
    return <p className="eng-h2">¡Hoy es el gran día!</p>;
  }

  const units = [
    ['Días', cd.days],
    ['Horas', padCountdown(cd.hours)],
    ['Min', padCountdown(cd.minutes)],
    ['Seg', padCountdown(cd.seconds)],
  ];

  return (
    <div className="mx-auto grid max-w-xs grid-cols-4 gap-2">
      {units.map(([label, value]) => (
        <div key={label} className="eng-card eng-count">
          <b>{value}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
});

function Heading({ eyebrow, title }) {
  return (
    <div className="text-center">
      <p className="eng-kicker">{eyebrow}</p>
      <h2 className="eng-h2">{title}</h2>
    </div>
  );
}

function InfoRow({ icon: Icon, title, children, delay }) {
  return (
    <div className={`eng-card eng-rise flex items-start gap-3`} style={{ '--d': delay }}>
      <Icon className="eng-ico mt-0.5" />
      <div className="min-w-0 text-left">
        <p className="eng-card-title">{title}</p>
        {children}
      </div>
    </div>
  );
}

/** Pastel con las velas de la edad: al tocarlo se soplan las velas y sale confeti. */
function BlowCake({ t }) {
  const [blown, setBlown] = useState(false);
  const [bursts, fire] = useBurst();
  const blow = (e) => {
    if (blown) return;
    setBlown(true);
    const r = e.currentTarget.getBoundingClientRect();
    fire(r.left + r.width / 2, r.top + r.height * 0.3);
  };
  return (
    <>
      <button type="button" onClick={blow} className="eng-cake-btn" aria-label={blown ? '¡Feliz cumpleaños!' : 'Soplar las velas'}>
        <span className="eng-scene block">
          <SceneArt name="cake" col={sceneColors(t)} age={t.content.age} blown={blown} />
        </span>
      </button>
      <span className="eng-cake-hint">{blown ? '¡Feliz cumpleaños! 🎉' : 'Toca el pastel para soplar las velas'}</span>
      <BurstLayer bursts={bursts} colors={t.look.colors} />
    </>
  );
}

/* ------------------------------ Inicio ------------------------------ */
export function Hero({ t, guestPass = null }) {
  const c = t.content;
  const Icon = ICONS[t.look.icon] ?? ICONS.Sparkles;
  const date = new Date(c.date);
  const weekday = date.toLocaleDateString('es-ES', { weekday: 'long' });
  const month = date.toLocaleDateString('es-ES', { month: 'long' });
  const main = c.locations[0];

  return (
    <section className="eng-slide text-center">
      <div className="eng-rise" style={{ '--d': '0ms' }}>
        {t.look.scene === 'cake' ? (
          <BlowCake t={t} />
        ) : t.look.scene ? (
          <div className="eng-scene">
            <SceneArt name={t.look.scene} col={sceneColors(t)} age={c.age} />
          </div>
        ) : (
          <span className="eng-emblem">
            <Icon />
          </span>
        )}
      </div>
      {guestPass?.name && (
        <p className="eng-guest-pill eng-rise" style={{ '--d': '60ms' }}>
          Invitación para <strong>{guestPass.name}</strong>
        </p>
      )}
      <p className="eng-kicker eng-rise" style={{ '--d': '100ms' }}>
        {c.kicker}
      </p>
      {/* Graduaciones: institución y promoción, si el cliente las cargó */}
      {(c.institution?.school || c.institution?.promo) && (
        <p className="eng-soft eng-rise text-[11px] uppercase tracking-[0.2em]" style={{ '--d': '150ms' }}>
          {[c.institution.school, c.institution.promo].filter(Boolean).join(' · ')}
        </p>
      )}
      <h1 className="eng-name eng-rise" style={{ '--d': '200ms' }}>
        {c.name}
      </h1>
      {c.sub && (
        <p className="eng-sub eng-rise" style={{ '--d': '300ms' }}>
          {c.sub}
        </p>
      )}

      <div className="eng-date eng-rise" style={{ '--d': '400ms' }}>
        <span className="eng-soft text-right text-sm capitalize">{weekday}</span>
        <div className="eng-date-core">
          <span className="text-[11px] uppercase tracking-[0.25em] eng-soft">{month}</span>
          <span className="eng-day">{date.getDate()}</span>
          <span className="text-[11px] tracking-widest text-[color:var(--e-accent)]">{date.getFullYear()}</span>
        </div>
        <span className="eng-soft text-left text-sm">
          {main?.time || `${date.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', hour12: false })} hrs`}
        </span>
      </div>

      {main && (
        <div className="eng-rise" style={{ '--d': '480ms' }}>
          <p className="text-sm font-semibold">{main.name}</p>
          <p className="eng-soft text-xs">{main.address}</p>
        </div>
      )}

      <div className="eng-rise" style={{ '--d': '560ms' }}>
        <PackCountdown target={c.date} />
      </div>

      {c.message && (
        <p className="eng-soft eng-rise mx-auto max-w-sm whitespace-pre-line text-xs leading-relaxed" style={{ '--d': '640ms' }}>
          {c.message}
        </p>
      )}
    </section>
  );
}

/* ----------------------------- Detalles ----------------------------- */
export function Logistics({ t }) {
  const c = t.content;
  const l = c.logistics;

  return (
    <section className="eng-slide">
      <Heading eyebrow="Lo que debes saber" title={c.labels.logistics} />
      {l.dress && (
        <InfoRow icon={Shirt} title="Vestimenta" delay="80ms">
          <p className="eng-soft eng-text">{l.dress}</p>
        </InfoRow>
      )}
      {l.rules?.length > 0 && (
        <InfoRow icon={ShieldAlert} title="Importante" delay="160ms">
          <ul className="eng-soft eng-text list-inside list-disc space-y-1">
            {l.rules.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </InfoRow>
      )}
      {l.gifts && (
        <InfoRow icon={Gift} title="Regalos" delay="240ms">
          <p className="eng-soft eng-text">{l.gifts}</p>
        </InfoRow>
      )}
      {l.parking && (
        <InfoRow icon={Car} title="Estacionamiento" delay="320ms">
          <p className="eng-soft eng-text">{l.parking}</p>
        </InfoRow>
      )}
      {l.hashtag && (
        <div className="eng-card eng-rise flex items-center gap-2" style={{ '--d': '400ms' }}>
          <Hash className="eng-ico" />
          <b className="min-w-0 break-all text-sm">{l.hashtag}</b>
        </div>
      )}
      {l.wifi && (
        <div className="eng-card eng-rise flex items-center gap-2" style={{ '--d': '460ms' }}>
          <Wifi className="eng-ico" />
          <span className="min-w-0 break-all text-sm">{l.wifi}</span>
        </div>
      )}
    </section>
  );
}

/* ------------------------------ Galería ------------------------------ */
export function Gallery({ t }) {
  const c = t.content;
  const Icon = ICONS[t.look.icon] ?? ICONS.Sparkles;
  const [failed, setFailed] = useState({});
  // Solo la vista de muestra del catálogo usa espacios "Tu foto aquí"; una invitación real muestra solo sus fotos
  const tiles = c.gallery.length > 0 ? c.gallery : t.custom ? [] : [null, null, null, null];
  const n = tiles.length;
  // La cuadrícula se adapta a la cantidad: 1 grande; 2 lado a lado; impares con la primera a todo el ancho
  const size = n <= 1 ? 'xl' : n === 2 ? 'lg' : n <= 4 ? 'md' : 'sm';

  // Invitación real: el diseño de la galería depende de cuántas fotos subió el cliente
  if (t.custom) {
    return (
      <section className="eng-slide">
        <Heading eyebrow="Recuerdos" title={c.labels.gallery} />
        <AdaptiveGallery photos={c.gallery} caption={c.sub} tileClass="eng-tile" frameColor="var(--e-accent)" alt="Foto" captionClass="eng-text" />
        {c.honorees.length > 0 && (
          <div className="eng-card eng-rise text-center" style={{ '--d': '560ms' }}>
            <ul className="eng-text space-y-1">
              {c.honorees.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="eng-slide">
      <Heading eyebrow="Recuerdos" title={c.labels.gallery} />
      <div className={`eng-gallery eng-gallery--${size}`} data-count={n}>
        {tiles.map((src, i) => (
          <div
            key={i}
            className={`eng-photo eng-rise${n % 2 === 1 && i === 0 ? ' eng-photo--wide' : ''}`}
            style={{ '--d': `${100 + i * 110}ms`, '--i': i }}
          >
            {src && !failed[i] ? (
              <img src={src} alt={`Foto ${i + 1}`} loading="lazy" onError={() => setFailed((f) => ({ ...f, [i]: true }))} />
            ) : (
              <div className="eng-photo-ph">
                <Icon />
                <span>Tu foto aquí</span>
              </div>
            )}
          </div>
        ))}
      </div>
      {c.honorees.length > 0 && (
        <div className="eng-card eng-rise text-center" style={{ '--d': '560ms' }}>
          <ul className="eng-text space-y-1">
            {c.honorees.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/* ------------------------- Secciones extra del cliente ------------------------- */
/** Fotos de una sección extra con la misma cuadrícula adaptable de la galería. */
function ExtraPhotos({ photos, title }) {
  return <AdaptiveGallery photos={photos} tileClass="eng-tile" frameColor="var(--e-accent)" alt={`${title}: foto`} />;
}

/** Sección que agregó el cliente (texto, lista de nombres o fotos). */
export function ExtraSection({ t, index }) {
  const section = t.content.extraSections?.[index];
  if (!section) return null;
  return (
    <section className="eng-slide">
      <div className="text-center">
        <h2 className="eng-h2 [overflow-wrap:anywhere]">{section.title}</h2>
      </div>
      {section.type === 'text' && (
        <div className="eng-card eng-rise text-center" style={{ '--d': '120ms' }}>
          <p className="eng-text whitespace-pre-line [overflow-wrap:anywhere]">{section.text}</p>
        </div>
      )}
      {section.type === 'list' && (
        <div className="eng-card eng-rise text-center" style={{ '--d': '120ms' }}>
          <ul className="eng-text space-y-1 [overflow-wrap:anywhere]">
            {section.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {section.type === 'photos' && <ExtraPhotos photos={section.photos} title={section.title} />}
    </section>
  );
}

// Un componente estable por posición: así la diapositiva no se vuelve a montar en cada render
const extraSlides = [];
export function extraSlide(index) {
  if (!extraSlides[index]) {
    const Slide = (props) => <ExtraSection {...props} index={index} />;
    Slide.displayName = `ExtraSection${index + 1}`;
    extraSlides[index] = Slide;
  }
  return extraSlides[index];
}

/* ------------------------- Familia y Padrinos ------------------------- */
function PeopleSection({ t, group }) {
  const data = t.content[group];
  if (!data?.people?.length) return null;
  return (
    <section className="eng-slide">
      <div className="text-center">
        <h2 className="eng-h2 [overflow-wrap:anywhere]">{data.title || PEOPLE_TITLES[group]}</h2>
      </div>
      <div className="eng-card eng-rise" style={{ '--d': '120ms' }}>
        <PeopleGrid group={data} themeColor="var(--e-accent)" themeInk="var(--e-on)" nameClass="eng-text" roleClass="eng-text" />
      </div>
    </section>
  );
}
export const FamilySection = (props) => <PeopleSection {...props} group="family" />;
export const SponsorsSection = (props) => <PeopleSection {...props} group="sponsors" />;

/* ------------------------------ Programa ------------------------------ */
export function Itinerary({ t }) {
  const c = t.content;

  return (
    <section className="eng-slide">
      <Heading eyebrow="Cronograma" title={c.labels.itinerary} />
      <ol className="eng-timeline">
        {c.timeline.map((item, i) => (
          <li key={i} className="eng-tl-item eng-rise" style={{ '--d': `${100 + i * 110}ms`, '--i': i }}>
            <div className="eng-card">
              {item.time && (
                <p className="flex items-center gap-1.5 text-xs font-bold text-[color:var(--e-accent)]">
                  <Clock className="h-3.5 w-3.5" /> {item.time}
                </p>
              )}
              <p className="eng-card-title mt-0.5">{item.activity}</p>
              {item.description && <p className="eng-soft eng-text">{item.description}</p>}
            </div>
          </li>
        ))}
      </ol>

      {c.music?.length > 0 && (
        <div className="eng-card eng-rise" style={{ '--d': '600ms' }}>
          <p className="eng-card-title mb-1 flex items-center gap-2">
            <Music className="eng-ico" /> Música
          </p>
          <ul className="eng-soft eng-text space-y-1">
            {c.music.map((m, i) => (
              <li key={i}>• {m}</li>
            ))}
          </ul>
        </div>
      )}
      {c.games?.length > 0 && (
        <div className="eng-card eng-rise" style={{ '--d': '680ms' }}>
          <p className="eng-card-title mb-1 flex items-center gap-2">
            <Sparkles className="eng-ico" /> Actividades
          </p>
          <ul className="eng-soft eng-text space-y-1">
            {c.games.map((g, i) => (
              <li key={i}>• {g}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/* ------------------------------ Ubicación ------------------------------ */
export function Location({ t, guestPass = null, liveSlug = null }) {
  const c = t.content;
  const mainLocation = c.locations[0] ?? {};

  return (
    <section className="eng-slide text-center">
      <Heading eyebrow="Te esperamos" title={c.labels.location} />
      <p className="eng-soft text-xs">{fmtDate(c.date)}</p>

      {c.locations.map((loc, i) => (
        <div key={i} className="eng-card eng-rise" style={{ '--d': `${100 + i * 140}ms` }}>
          <p className="eng-card-title">{loc.name}</p>
          <p className="eng-text mt-1 flex items-center justify-center gap-1.5 [overflow-wrap:anywhere]">
            <MapPin className="eng-ico" aria-hidden="true" /> {loc.address}
          </p>
          {loc.time && (
            <p className="eng-soft eng-text mt-1 flex items-center justify-center gap-1.5">
              <Clock className="eng-ico" aria-hidden="true" /> {loc.time}
            </p>
          )}
          <a href={loc.mapsUrl} target="_blank" rel="noopener noreferrer" className="eng-btn mt-3">
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            Ver en Google Maps
          </a>
        </div>
      ))}

      <LiveRsvpCard
        slug={liveSlug}
        guestPass={guestPass}
        hostWhatsapp={c.rsvp?.whatsapp ?? null}
        mode={c.rsvp?.mode ?? 'saved'}
        eventMeta={{
          slug: liveSlug || t.slug,
          templateSlug: t.slug,
          title: `${c.kicker ? `${c.kicker} · ` : ''}${c.name}`,
          startIso: c.date,
          locationName: mainLocation.name,
          locationAddress: mainLocation.address,
          description: c.message,
        }}
      />
    </section>
  );
}
