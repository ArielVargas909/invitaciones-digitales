import { memo } from 'react';
import useCountdown, { padCountdown } from '../../../hooks/useCountdown';

const Countdown = memo(function Countdown({ target }) {
  const cd = useCountdown(target);

  if (cd.done) {
    return <p className="xmas-glow-title font-script text-3xl">¡Feliz Navidad!</p>;
  }

  const units = [
    ['Días', cd.days],
    ['Horas', padCountdown(cd.hours)],
    ['Min', padCountdown(cd.minutes)],
    ['Seg', padCountdown(cd.seconds)],
  ];

  return (
    <>
      <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[color:var(--xmas-muted)]">
        Faltan para la celebración
      </p>
      <div className="mx-auto grid max-w-xs grid-cols-4 gap-2">
        {units.map(([label, value]) => (
          <div key={label} className="xmas-card xmas-count flex flex-col items-center py-2">
            <span className="font-serif text-xl font-bold text-[color:var(--xmas-gold)]">{value}</span>
            <span className="text-[9px] uppercase tracking-widest text-[color:var(--xmas-muted)]">
              {label}
            </span>
          </div>
        ))}
      </div>
    </>
  );
});

export default Countdown;
