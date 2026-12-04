import { memo, useEffect, useState } from 'react';
import { PARTY_COLORS } from './Decorations';

const pad = (n) => String(n).padStart(2, '0');

function calc(target) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  return {
    done: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60)
  };
}

const Countdown = memo(function Countdown({ target }) {
  const [cd, setCd] = useState(() => calc(target));

  useEffect(() => {
    setCd(calc(target));
    const id = setInterval(() => setCd(calc(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (cd.done) {
    return <p className="bp-name text-3xl">¡Hoy es la fiesta!</p>;
  }

  const units = [
    ['Días', cd.days],
    ['Horas', pad(cd.hours)],
    ['Min', pad(cd.minutes)],
    ['Seg', pad(cd.seconds)]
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
