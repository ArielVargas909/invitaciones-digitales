import { useEffect, useState } from 'react';

export function padCountdown(n) {
  return String(n).padStart(2, '0');
}

function calcTimeLeft(targetDate) {
  const targetMs = new Date(targetDate).getTime();
  if (Number.isNaN(targetMs)) {
    return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = Math.max(0, targetMs - Date.now());
  return {
    done: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/**
 * Hook compartido para las cuentas regresivas de todas las invitaciones.
 * Actualiza cada segundo y detiene el temporizador automáticamente cuando llega a cero.
 */
export default function useCountdown(targetDate) {
  const [timeLeft, setTimeLeft] = useState(() => calcTimeLeft(targetDate));

  useEffect(() => {
    const update = () => {
      const next = calcTimeLeft(targetDate);
      setTimeLeft(next);
      return next.done;
    };

    if (update()) return undefined;

    const id = setInterval(() => {
      if (update()) clearInterval(id);
    }, 1000);

    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
}
