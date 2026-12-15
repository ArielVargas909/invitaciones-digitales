import { MapPin, Navigation, Clock } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';

export default function Location() {
  const { locations } = useThemeConfig(config);

  return (
    <section className="cg-slide text-center">
      <p className="cg-eyebrow">Te esperamos</p>
      <h2 className="cg-h2 cg-glow">¿Dónde es?</h2>

      {locations?.map((loc, i) => (
        <div key={i} className="cg-card cg-rise" style={{ '--d': `${100 + i * 140}ms` }}>
          <p className="cg-sm cg-gold font-bold">{loc.name}</p>
          <p className="cg-xs flex items-center justify-center gap-1 [overflow-wrap:anywhere]">
            <MapPin className="cg-ico" /> {loc.address}
          </p>
          {loc.time && (
            <p className="cg-xs cg-muted flex items-center justify-center gap-1">
              <Clock className="cg-ico" /> {loc.time}
            </p>
          )}
          {loc.mapsUrl && (
            <a href={loc.mapsUrl} target="_blank" rel="noopener noreferrer" className="cg-btn mt-2">
              <Navigation className="cg-ico" />
              Ver en Google Maps
            </a>
          )}
        </div>
      ))}
    </section>
  );
}
