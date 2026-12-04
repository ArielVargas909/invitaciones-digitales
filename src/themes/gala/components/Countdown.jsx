import { memo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import config from '../data/config.json';

function calculateTimeLeft() {
  const difference = +new Date(config.event.date) - +new Date();
  let timeLeft = {};

  if (difference > 0) {
    timeLeft = {
      Días: Math.floor(difference / (1000 * 60 * 60 * 24)),
      Horas: Math.floor((difference / (1000 * 60 * 60)) % 24),
      Minutos: Math.floor((difference / 1000 / 60) % 60),
      Segundos: Math.floor((difference / 1000) % 60)
    };
  }
  return timeLeft;
}

const Countdown = memo(function Countdown() {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timerComponents = Object.keys(timeLeft).map((interval, index) => (
    <div key={index} className="flex flex-col items-center mx-3 md:mx-5">
      <span className="text-3xl md:text-5xl font-serif gala-accent">
        {timeLeft[interval]}
      </span>
      <span className="text-xs uppercase tracking-widest opacity-75 mt-1 font-sans">
        {interval}
      </span>
    </div>
  ));

  return (
    <section className="py-6 gala-card flex flex-col items-center justify-center rounded-2xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="flex"
      >
        {timerComponents.length ? (
          timerComponents
        ) : (
          <span className="text-xl font-serif gala-accent">¡La noche de gala ha comenzado!</span>
        )}
      </motion.div>
    </section>
  );
});

export default Countdown;
