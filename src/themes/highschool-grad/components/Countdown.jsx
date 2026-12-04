import { memo } from 'react';
import useCountdown, { padCountdown } from '../../../hooks/useCountdown';

const Countdown = memo(function Countdown({ target }) {
  const cd = useCountdown(target);

  if (cd.done) {
    return <p className="hsg-gold-text font-display text-xl">¡El gran día llegó!</p>;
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
        <div key={label} className="hsg-card hsg-count flex flex-col items-center py-2">
          <span className="font-display text-xl font-bold text-[color:var(--hsg-gold)]">{value}</span>
          <span className="text-[9px] uppercase tracking-widest text-[color:var(--hsg-muted)]">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
});

export default Countdown;
