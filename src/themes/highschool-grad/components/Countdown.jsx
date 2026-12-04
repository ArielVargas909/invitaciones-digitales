import { memo, useEffect, useState } from 'react';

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
    return <p className="hsg-gold-text font-display text-xl">¡El gran día llegó!</p>;
  }

  const units = [
    ['Días', cd.days],
    ['Horas', pad(cd.hours)],
    ['Min', pad(cd.minutes)],
    ['Seg', pad(cd.seconds)]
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
