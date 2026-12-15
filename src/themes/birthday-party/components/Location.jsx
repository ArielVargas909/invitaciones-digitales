import { MapPin, Navigation, Clock } from 'lucide-react';
import config from '../data/config.json';
import { useExclusiveLive, useThemeConfig } from '../../themeContent';
import { PARTY_COLORS } from './Decorations';
import LiveRsvpCard from '../../../themes-pack/engine/LiveRsvpCard';
import '../../../themes-pack/engine/engine.css';

export default function Location() {
  const { event, locations, rsvp } = useThemeConfig(config);
  const live = useExclusiveLive();
  const mainLocation = locations?.[0] ?? {};

  return (
    <section className="m-auto w-full max-w-2xl px-6 py-4 text-center">
      <p className="bp-eyebrow">¡Te esperamos!</p>
      <h2 className="bp-h2 mb-4">¿Dónde es la fiesta?</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {locations?.map((loc, i) => (
          <div
            key={i}
            className="bp-card bp-rise flex flex-col items-center justify-between"
            style={{ '--d': `${100 + i * 140}ms`, '--c': PARTY_COLORS[i % 6] }}
          >
            <div>
              <h3 className="bp-card-title mb-2 text-base">{loc.name}</h3>
              <p className="bp-text mb-2 flex items-center justify-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-[color:var(--c)]" aria-hidden="true" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{loc.address}</span>
              </p>
              {loc.time && (
                <p className="bp-text mb-4 flex items-center justify-center gap-1.5 opacity-80">
                  <Clock className="h-3.5 w-3.5 text-[color:var(--c)]" aria-hidden="true" />
                  <span>Hora: {loc.time}</span>
                </p>
              )}
            </div>

            {loc.mapsUrl && (
              <a href={loc.mapsUrl} target="_blank" rel="noopener noreferrer" className="bp-btn">
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                Ver en Google Maps
              </a>
            )}
          </div>
        ))}
      </div>

      <div className="bp-rise mt-5" style={{ '--d': '480ms' }}>
        <LiveRsvpCard
          variant="party"
          slug={live.slug}
          guestPass={live.guestPass}
          hostWhatsapp={rsvp?.whatsapp ?? null}
          mode={rsvp?.mode ?? 'saved'}
          eventMeta={{
            slug: live.slug || 'cumpleanos-fiesta',
            title: event?.title || 'Fiesta de cumpleaños',
            startIso: event?.date,
            locationName: mainLocation.name,
            locationAddress: mainLocation.address,
            description: event?.subtitle || '',
          }}
        />
      </div>
    </section>
  );
}
