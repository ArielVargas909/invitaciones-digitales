import { memo } from 'react';
import { PARTY_COLORS } from './Decorations';
import useCountdown, { padCountdown } from '../../../hooks/useCountdown';

const Countdown = memo(function Countdown({ target }) {
  const cd = useCountdown(target);

  if (cd.done) {
    return <p className="bp-name text-3xl">¡Hoy es la fiesta!</p>;
  }

  const units = [
    ['Días', cd.days],
    ['Horas', padCountdown(cd.hours)],
    ['Min', padCountdown(cd.minutes)],
    ['Seg', padCountdown(cd.seconds)],
  ];

  return (
    <div className="mx-auto grid max-w-xs grid-cols-4 gap-2">
      {units.map(([label, value], i) => (
        <div key={label} className="bp-count" style={{ '--c': PARTY_COLORS[i] }}>
          <b>{value}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
});

export default Countdown;
