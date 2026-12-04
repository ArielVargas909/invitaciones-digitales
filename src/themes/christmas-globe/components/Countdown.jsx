import { memo } from 'react';
import useCountdown, { padCountdown } from '../../../hooks/useCountdown';

const Countdown = memo(function Countdown({ target }) {
  const cd = useCountdown(target);

  if (cd.done) {
    return <p className="cg-title cg-glow">¡Feliz Navidad!</p>;
  }

  const units = [
    ['Días', cd.days],
    ['Hrs', padCountdown(cd.hours)],
    ['Min', padCountdown(cd.minutes)],
    ['Seg', padCountdown(cd.seconds)],
  ];

  return (
    <div className="cg-count">
      {units.map(([label, value]) => (
        <div key={label} className="cg-count-box">
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
});

export default Countdown;
