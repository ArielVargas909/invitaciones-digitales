import { memo } from 'react';
import { motion } from 'framer-motion';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import useCountdown from '../../../hooks/useCountdown';

const Countdown = memo(function Countdown() {
  const { done, days, hours, minutes, seconds } = useCountdown(useThemeConfig(config).event.date);

  const units = [
    ['Días', days],
    ['Horas', hours],
    ['Minutos', minutes],
    ['Segundos', seconds],
  ];

  return (
    <section className="py-6 gala-card flex flex-col items-center justify-center rounded-2xl">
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
              <span className="text-3xl md:text-5xl font-serif gala-accent">
                {value}
              </span>
              <span className="text-xs uppercase tracking-widest opacity-75 mt-1 font-sans">
                {interval}
              </span>
            </div>
          ))
        ) : (
          <span className="text-xl font-serif gala-accent">¡La noche de gala ha comenzado!</span>
        )}
      </motion.div>
    </section>
  );
});

export default Countdown;
