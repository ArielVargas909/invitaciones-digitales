import { memo, useState } from 'react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import { ConfettiLayer, useConfetti } from './Confetti';
import { PARTY_COLORS } from './Decorations';
import Countdown from './Countdown';

// Texto con cada letra animada en "ola" (memoizado para no re-renderizarse nunca)
const WaveText = memo(function WaveText({ text }) {
  let n = 0;
  return (
    <span aria-label={text}>
      {text.split(' ').map((word, wi) => (
        <span key={wi} className="bp-word" aria-hidden="true">
          {[...word].map((ch, ci) => {
            const idx = n++;
            return (
              <span
                key={ci}
                className="bp-letter"
                style={{ '--i': idx, '--lc': PARTY_COLORS[idx % PARTY_COLORS.length] }}
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
});

// Pastel con velas; las llamas se apagan cuando "blown" es true
const Cake = memo(function Cake({ blown }) {
  return (
    <svg viewBox="0 0 200 170" className={`bp-cake ${blown ? 'is-blown' : ''}`} aria-hidden="true">
      <ellipse cx="100" cy="152" rx="92" ry="10" fill="#e4d8f2" />
      <rect x="28" y="98" width="144" height="52" rx="12" fill="#ff8fb8" />
      <path
        d="M28,110 q9,14 18,0 q9,14 18,0 q9,14 18,0 q9,14 18,0 q9,14 18,0 q9,14 18,0 q9,14 18,0 q9,14 18,0 L172,98 L28,98 Z"
        fill="#fff"
      />
      <rect x="54" y="62" width="92" height="40" rx="10" fill="#ffd966" />
      <path
        d="M54,72 q8,12 16,0 q8,12 16,0 q8,12 16,0 q8,12 16,0 q8,12 16,0 q6,12 12,0 L146,62 L54,62 Z"
        fill="#fff"
      />
      {[
        [46, 128, '#19c6c0'], [74, 134, '#ffc93c'], [100, 126, '#8e5cff'],
        [128, 134, '#19c6c0'], [154, 128, '#ffc93c'], [72, 86, '#ff4f8b'], [122, 88, '#4ea8ff']
      ].map(([x, y, c], i) => (
        <rect key={i} x={x} y={y} width="9" height="3.5" rx="1.5" fill={c} transform={`rotate(${i * 37} ${x} ${y})`} />
      ))}
      {[78, 100, 122].map((x, i) => (
        <g key={x}>
          <rect x={x - 4} y="36" width="8" height="26" rx="2" fill={['#4ea8ff', '#ff4f8b', '#19c6c0'][i]} />
          <path
            className="bp-flame"
            d={`M${x},34 C${x - 7},26 ${x - 3},18 ${x},12 C${x + 3},18 ${x + 7},26 ${x},34 Z`}
            fill="#ffb02e"
            style={{ '--d': `${i * 0.2}s` }}
          />
          <path
            className="bp-flame"
            d={`M${x},33 C${x - 3},28 ${x - 1},23 ${x},20 C${x + 1},23 ${x + 3},28 ${x},33 Z`}
            fill="#fff3a3"
            style={{ '--d': `${i * 0.2}s` }}
          />
          <circle className="bp-smoke" cx={x} cy="30" r="4" fill="#cfc4dd" style={{ '--d': `${i * 0.12}s` }} />
        </g>
      ))}
      </svg>
    );
  });

export default function Hero() {
  const { event, locations } = useThemeConfig(config);
  const main = locations?.[0];
  const date = new Date(event.date);
  const weekday = date.toLocaleDateString('es-ES', { weekday: 'long' });
  const month = date.toLocaleDateString('es-ES', { month: 'long' });
  const [blown, setBlown] = useState(false);
  const [bursts, fire] = useConfetti();

  const toggleCandles = (e) => {
    const next = !blown;
    setBlown(next);
    if (next) {
      const rect = e.currentTarget.getBoundingClientRect();
      fire(rect.left + rect.width / 2, rect.top + rect.height * 0.3);
    }
  };

  return (
    <section className="m-auto w-full max-w-lg px-6 py-4 text-center">
      <p className="bp-rise bp-eyebrow" style={{ '--d': '0ms' }}>
        {event.type}
      </p>

      <h1 className="bp-rise bp-happy" style={{ '--d': '100ms' }}>
        <WaveText text="¡Feliz Cumpleaños!" />
      </h1>

      <div className="bp-rise relative flex items-center justify-center gap-3" style={{ '--d': '220ms' }}>
        <span className="bp-name">{event.name}</span>
        {event.age ? (
          <span className="bp-age" aria-label={`${event.age} años`}>
            <b>{event.age}</b>
            <small>años</small>
          </span>
        ) : null}
      </div>

      {event.theme && (
        <p className="bp-rise mt-1 text-sm italic text-[color:var(--bp-ink-soft)]" style={{ '--d': '300ms' }}>
          {event.theme}
        </p>
      )}

      {/* Pastel interactivo */}
      <button
        type="button"
        onClick={toggleCandles}
        className="bp-rise bp-cake-btn"
        style={{ '--d': '380ms' }}
        aria-label={blown ? 'Encender las velas de nuevo' : 'Apagar las velas y pedir un deseo'}
      >
        <Cake blown={blown} />
        <span className="bp-cake-hint">
          {blown ? '¡Deseo concedido! Toca para encenderlas otra vez' : 'Toca el pastel, apaga las velas y pide un deseo'}
        </span>
      </button>

      {/* Fecha */}
      <div className="bp-rise bp-datebar" style={{ '--d': '460ms' }}>
        <span className="capitalize">{weekday}</span>
        <b>{date.getDate()}</b>
        <span className="capitalize">{month}</span>
        <span>{main?.time}</span>
      </div>

      {main && (
        <p className="bp-rise text-xs text-[color:var(--bp-ink-soft)]" style={{ '--d': '520ms' }}>
          {main.name} · {main.address}
        </p>
      )}

      {/* Cuenta regresiva aislada */}
      <div className="bp-rise mt-3" style={{ '--d': '580ms' }}>
        <Countdown target={event.date} />
      </div>

      <p className="whitespace-pre-line bp-rise mx-auto mt-4 max-w-sm text-xs leading-relaxed text-[color:var(--bp-ink-soft)]" style={{ '--d': '660ms' }}>
        {event.message}
      </p>

      <ConfettiLayer bursts={bursts} />
    </section>
  );
}
