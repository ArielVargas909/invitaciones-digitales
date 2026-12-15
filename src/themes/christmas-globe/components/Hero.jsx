import { Star } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import Countdown from './Countdown';

export default function Hero() {
  const { event, locations } = useThemeConfig(config);
  const main = locations?.[0];
  const date = new Date(event.date);
  const weekday = date.toLocaleDateString('es-ES', { weekday: 'long' });
  const month = date.toLocaleDateString('es-ES', { month: 'long' });

  return (
    <section className="cg-slide text-center">
      <Star className="cg-hero-star mx-auto" />
      <p className="cg-eyebrow cg-rise" style={{ '--d': '80ms' }}>
        {event.type}
      </p>
      <h1 className="cg-title cg-glow cg-rise" style={{ '--d': '180ms' }}>
        {event.title}
      </h1>
      {event.host && (
        <p className="cg-sm cg-gold cg-rise italic" style={{ '--d': '280ms' }}>
          Te invita la {event.host}
        </p>
      )}

      <div className="cg-datebox cg-rise" style={{ '--d': '380ms' }}>
        <span className="cg-sm capitalize">{weekday}</span>
        <span className="cg-bignum cg-glow">{date.getDate()}</span>
        <span className="cg-sm capitalize">
          {month} {date.getFullYear()}
        </span>
        <span className="cg-xs cg-gold">{main?.time}</span>
      </div>

      {main && (
        <p className="cg-xs cg-muted cg-rise" style={{ '--d': '460ms' }}>
          {main.name} · {main.address}
        </p>
      )}

      <div className="cg-rise" style={{ '--d': '540ms' }}>
        <Countdown target={event.date} />
      </div>

      <p className="whitespace-pre-line cg-xs cg-muted cg-rise" style={{ '--d': '620ms' }}>
        {event.message}
      </p>
    </section>
  );
}
