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
    return <p className="xmas-glow-title font-script text-3xl">¡Feliz Navidad!</p>;
  }

  const units = [
    ['Días', cd.days],
    ['Horas', pad(cd.hours)],
    ['Min', pad(cd.minutes)],
    ['Seg', pad(cd.seconds)]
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
