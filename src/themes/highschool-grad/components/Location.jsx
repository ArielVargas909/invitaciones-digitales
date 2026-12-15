import { MapPin, Navigation, Clock } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';

export default function Location() {
  const { locations } = useThemeConfig(config);

  return (
    <section className="m-auto w-full max-w-2xl px-6 py-6 text-center">
      <p className="hsg-eyebrow">Recintos oficiales</p>
      <h2 className="mb-5 font-display text-2xl font-bold md:text-3xl">¿Dónde nos vemos?</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {locations?.map((loc, i) => (
          <div
            key={i}
            className="hsg-card hsg-rise flex flex-col items-center justify-between p-5"
            style={{ '--d': `${100 + i * 140}ms` }}
          >
            <div>
              <h3 className="mb-2 font-display text-lg font-bold text-[color:var(--hsg-gold)]">{loc.name}</h3>
              <p className="mb-2 flex items-center justify-center gap-1.5 text-sm text-[color:var(--hsg-silver)]">
                <MapPin className="h-4 w-4 shrink-0 text-[color:var(--hsg-gold)]" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{loc.address}</span>
              </p>
              {loc.time && (
                <p className="mb-4 flex items-center justify-center gap-1.5 text-xs text-[color:var(--hsg-muted)]">
                  <Clock className="h-3.5 w-3.5 text-[color:var(--hsg-gold)]" />
                  <span>Hora: {loc.time}</span>
                </p>
              )}
            </div>

            {loc.mapsUrl && (
              <a href={loc.mapsUrl} target="_blank" rel="noopener noreferrer" className="hsg-btn">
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
