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
    return <p className="cg-title cg-glow">¡Feliz Navidad!</p>;
  }

  const units = [
    ['Días', cd.days],
    ['Hrs', pad(cd.hours)],
    ['Min', pad(cd.minutes)],
    ['Seg', pad(cd.seconds)]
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
