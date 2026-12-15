import { MapPin, Navigation, Clock } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';

export default function Location() {
  const { locations } = useThemeConfig(config);

  return (
    <section className="m-auto w-full max-w-2xl px-6 py-6 text-center">
      <p className="xmas-eyebrow">Te esperamos</p>
      <h2 className="xmas-glow-title mb-5 font-script text-4xl">¿Dónde es la fiesta?</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {locations?.map((loc, i) => (
          <div
            key={i}
            className="xmas-card xmas-rise flex flex-col items-center justify-between p-5"
            style={{ '--d': `${100 + i * 140}ms` }}
          >
            <div>
              <h3 className="mb-2 font-serif text-lg font-bold text-[color:var(--xmas-gold)]">{loc.name}</h3>
              <p className="mb-2 flex items-center justify-center gap-1.5 text-sm text-[color:var(--xmas-snow)]">
                <MapPin className="h-4 w-4 shrink-0 text-[color:var(--xmas-red)]" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{loc.address}</span>
              </p>
              {loc.time && (
                <p className="mb-4 flex items-center justify-center gap-1.5 text-xs text-[color:var(--xmas-muted)]">
                  <Clock className="h-3.5 w-3.5 text-[color:var(--xmas-gold)]" />
                  <span>Hora: {loc.time}</span>
                </p>
              )}
            </div>

            {loc.mapsUrl && (
              <a href={loc.mapsUrl} target="_blank" rel="noopener noreferrer" className="xmas-btn">
                <Navigation className="h-3.5 w-3.5" />
                Ver en Google Maps
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
