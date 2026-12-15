import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import { ChristmasTree } from './Decorations';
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
      <div className="xmas-rise" style={{ '--d': '0ms' }}>
        <ChristmasTree className="xmas-hero-tree mx-auto h-36 w-28" />
      </div>

      <p className="xmas-rise xmas-eyebrow mt-2" style={{ '--d': '120ms' }}>
        {event.type}
      </p>

      <h1
        className="xmas-rise xmas-glow-title mt-1 font-script text-5xl leading-tight md:text-6xl"
        style={{ '--d': '220ms' }}
      >
        {event.title}
      </h1>

      {event.host && (
        <p
          className="xmas-rise mt-2 font-serif text-sm italic text-[color:var(--xmas-gold)]"
          style={{ '--d': '320ms' }}
        >
          Te invita la {event.host}
        </p>
      )}

      {/* Fecha */}
      <div
        className="xmas-rise mx-auto my-6 grid max-w-sm grid-cols-3 items-center"
        style={{ '--d': '420ms' }}
      >
        <span className="pr-3 text-right text-sm capitalize text-[color:var(--xmas-snow)]">{weekday}</span>
        <div className="xmas-date-core flex flex-col items-center px-4 py-1">
          <span className="text-xs uppercase tracking-[0.25em] text-[color:var(--xmas-snow)]">{month}</span>
          <span className="xmas-glow-number font-serif text-6xl font-bold leading-none">{day}</span>
          <span className="text-[11px] tracking-widest text-[color:var(--xmas-gold)]">{year}</span>
        </div>
        <span className="pl-3 text-left text-sm text-[color:var(--xmas-snow)]">{time}</span>
      </div>

      {main && (
        <div className="xmas-rise mb-5" style={{ '--d': '500ms' }}>
          <p className="text-sm font-medium">{main.name}</p>
          <p className="text-xs text-[color:var(--xmas-muted)]">{main.address}</p>
        </div>
      )}

      {/* Cuenta regresiva aislada */}
      <div className="xmas-rise" style={{ '--d': '580ms' }}>
        <Countdown target={event.date} />
      </div>

      <p
        className="whitespace-pre-line xmas-rise mx-auto mt-5 max-w-sm text-xs leading-relaxed text-[color:var(--xmas-muted)]"
        style={{ '--d': '660ms' }}
      >
        {event.message}
      </p>
    </section>
  );
}
