import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import { CapIcon } from './Decorations';
import Countdown from './Countdown';

export default function Hero() {
  const { event, locations } = useThemeConfig(config);
  const main = locations?.[0];
  const date = new Date(event.date);
  const weekday = date.toLocaleDateString('es-ES', { weekday: 'long' });
  const month = date.toLocaleDateString('es-ES', { month: 'long' });
  const day = date.getDate();
  const year = date.getFullYear();
  const time =
    main?.time ?? date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  return (
    <section className="m-auto w-full max-w-lg px-6 py-6 text-center">
      <div className="hsg-rise" style={{ '--d': '0ms' }}>
        <CapIcon className="hsg-hero-cap mx-auto h-20 w-36" style={{ color: 'var(--hsg-gold)' }} />
      </div>

      <p className="hsg-rise hsg-eyebrow mt-3" style={{ '--d': '120ms' }}>
        {event.type}
      </p>
      {event.school && (
        <p
          className="hsg-rise mt-1 font-display text-xs uppercase tracking-[0.2em] text-[color:var(--hsg-silver)]"
          style={{ '--d': '180ms' }}
        >
          {event.school}
        </p>
      )}

      {/* Título grande: la promoción (en una invitación de cliente queda vacío si no la cargó) */}
      {event.title && (
        <h1
          className="hsg-rise hsg-gold-text mt-3 font-display text-4xl font-bold leading-tight md:text-5xl"
          style={{ '--d': '260ms' }}
        >
          {event.title}
        </h1>
      )}

      <p
        className="hsg-rise mt-4 text-[11px] uppercase tracking-[0.22em] text-[color:var(--hsg-muted)]"
        style={{ '--d': '340ms' }}
      >
        Te invitamos a celebrar la graduación de
      </p>
      <p
        className="hsg-rise font-script text-4xl leading-snug text-[color:var(--hsg-gold-soft)] md:text-5xl"
        style={{ '--d': '400ms' }}
      >
        {event.graduate}
      </p>
      {event.motto && (
        <p
          className="hsg-rise mt-1 text-sm italic text-[color:var(--hsg-silver)]"
          style={{ '--d': '460ms' }}
        >
          “{event.motto}”
        </p>
      )}

      {/* Bloque de fecha */}
      <div
        className="hsg-rise mx-auto my-6 grid max-w-sm grid-cols-3 items-center"
        style={{ '--d': '540ms' }}
      >
        <span className="pr-3 text-right text-sm capitalize text-[color:var(--hsg-silver)]">{weekday}</span>
        <div className="hsg-date-core flex flex-col items-center px-4 py-1">
          <span className="text-xs uppercase tracking-[0.25em] text-[color:var(--hsg-silver)]">{month}</span>
          <span className="hsg-outline-number text-6xl font-bold">{day}</span>
          <span className="text-[11px] tracking-widest text-[color:var(--hsg-gold)]">{year}</span>
        </div>
        <span className="pl-3 text-left text-sm text-[color:var(--hsg-silver)]">{time}</span>
      </div>

      {main && (
        <div className="hsg-rise mb-5" style={{ '--d': '600ms' }}>
          <p className="text-sm font-medium">{main.name}</p>
          <p className="text-xs text-[color:var(--hsg-muted)]">{main.address}</p>
        </div>
      )}

      {/* Cuenta regresiva aislada */}
      <div className="hsg-rise" style={{ '--d': '680ms' }}>
        <Countdown target={event.date} />
      </div>

      <p
        className="whitespace-pre-line hsg-rise mx-auto mt-5 max-w-sm text-xs leading-relaxed text-[color:var(--hsg-muted)]"
        style={{ '--d': '760ms' }}
      >
        {event.message}
      </p>
    </section>
  );
}
