import { memo } from 'react';
import useCountdown, { padCountdown } from '../../../hooks/useCountdown';

const Countdown = memo(function Countdown({ targetDate }) {
  const timeLeft = useCountdown(targetDate);

  const countdownUnits = [
    { label: 'Días', value: timeLeft.days },
    { label: 'Horas', value: timeLeft.hours },
    { label: 'Minutos', value: timeLeft.minutes },
    { label: 'Segundos', value: timeLeft.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 mt-6">
      {countdownUnits.map((unit) => (
        <div
          key={unit.label}
          className="rounded-2xl bg-[#FAF6F0]/95 border border-[#C5A059]/35 py-3.5 px-2 shadow-sm"
        >
          <span className="wedding-serif block text-2xl sm:text-4xl font-bold text-[#3B2E32]">
            {padCountdown(unit.value)}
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
