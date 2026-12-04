import { memo, useState, useEffect } from 'react';

function calculateTimeLeft(targetDate) {
  const diff = +new Date(targetDate) - +new Date();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60)
  };
}

const Countdown = memo(function Countdown({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(targetDate));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const countdownUnits = [
    { label: 'Días', value: timeLeft.days },
    { label: 'Horas', value: timeLeft.hours },
    { label: 'Minutos', value: timeLeft.minutes },
    { label: 'Segundos', value: timeLeft.seconds }
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 mt-6">
      {countdownUnits.map((unit) => (
        <div
          key={unit.label}
          className="rounded-2xl bg-[#FAF6F0]/95 border border-[#C5A059]/35 py-3.5 px-2 shadow-sm"
        >
          <span className="wedding-serif block text-2xl sm:text-4xl font-bold text-[#3B2E32]">
            {String(unit.value).padStart(2, '0')}
          </span>
          <span className="block text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#967334] mt-1">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
});

export default Countdown;
