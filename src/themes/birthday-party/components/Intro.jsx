import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import { ConfettiLayer, useConfetti } from './Confetti';

export default function Intro({ onOpen }) {
  const [state, setState] = useState('idle'); // 'idle' | 'shaking' | 'open'
  const [bursts, fire] = useConfetti();
  const giftRef = useRef(null);
  const timers = useRef([]);
  const { intro, event } = useThemeConfig(config);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const later = (fn, ms) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const openGift = () => {
    if (state !== 'idle') return;
    setState('shaking');

    later(() => {
      setState('open');
      const rect = giftRef.current?.getBoundingClientRect();
      if (rect) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height * 0.35;
        fire(cx, cy);
        later(() => fire(cx - rect.width * 0.35, cy + 20), 180);
        later(() => fire(cx + rect.width * 0.35, cy + 20), 340);
        later(() => fire(cx, cy - rect.height * 0.2), 520);
      }
    }, 750);

    later(onOpen, 2000);
  };

  return (
    <motion.div
      className="bp-intro"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08 }}
      transition={{ duration: 0.6 }}
    >
      <p className="bp-intro-kicker bp-rise" style={{ '--d': '100ms' }}>
        {event.type}
      </p>
      <p className="bp-intro-title bp-rise" style={{ '--d': '200ms' }}>
        ¡Tienes una sorpresa!
      </p>

      <button
        ref={giftRef}
        type="button"
        className={`bp-gift is-${state}`}
        onClick={openGift}
        aria-label="Toca el regalo para abrirlo"
      >
        <span className="bp-gift-rays" />
        <span className="bp-gift-box" />
        <span className="bp-gift-lid">
          <span className="bp-bow" />
        </span>
      </button>

      <p className="bp-intro-hint bp-rise" style={{ '--d': '600ms' }}>
        <Gift className="h-4 w-4" />
        <span>{intro?.hint}</span>
      </p>

      <ConfettiLayer bursts={bursts} />
    </motion.div>
  );
}
