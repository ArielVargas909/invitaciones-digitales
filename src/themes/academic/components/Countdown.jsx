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
    <section className="py-6 academic-card flex flex-col items-center justify-center rounded-xl">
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
              <span className="text-3xl md:text-5xl font-serif academic-accent">
                {value}
              </span>
              <span className="text-xs uppercase tracking-wider opacity-75 mt-1 font-sans">
                {interval}
              </span>
            </div>
          ))
        ) : (
          <span className="text-xl font-serif academic-accent">¡Llegó el día de la graduación!</span>
        )}
      </motion.div>
    </section>
  );
});

export default Countdown;
