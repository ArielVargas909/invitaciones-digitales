import { memo } from 'react';
import { motion } from 'framer-motion';
import config from '../data/config.json';
import useCountdown from '../../../hooks/useCountdown';

const Countdown = memo(function Countdown({ date }) {
  const targetDate = date || config.boda?.event?.date || config.event?.date;
  const { done, days, hours, minutes, seconds } = useCountdown(targetDate);

  const units = [
    ['Días', days],
    ['Horas', hours],
    ['Minutos', minutes],
    ['Segundos', seconds],
  ];

  return (
    <section className="py-6 botanical-card rounded-2xl flex flex-col items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="flex"
      >
        {!done ? (
          units.map(([interval, value]) => (
            <div key={interval} className="flex flex-col items-center mx-3 md:mx-5">
              <span className="text-3xl md:text-5xl font-serif botanical-accent">
                {value}
              </span>
              <span className="text-xs uppercase tracking-wider opacity-75 mt-1">
                {interval}
              </span>
            </div>
          ))
        ) : (
          <span className="text-xl font-serif botanical-accent">¡El gran día ha llegado!</span>
        )}
      </motion.div>
    </section>
  );
});

export default Countdown;
