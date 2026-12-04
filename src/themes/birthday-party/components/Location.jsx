import { MapPin, Navigation, Clock, MessageCircle } from 'lucide-react';
import config from '../data/config.json';
import { PARTY_COLORS } from './Decorations';

export default function Location() {
  const { locations, rsvp } = config;
  const whatsapp = rsvp?.whatsapp?.replace(/\D/g, '');
  const rsvpUrl = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(rsvp.message || '¡Confirmo mi asistencia!')}`
    : null;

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
                <MapPin className="h-4 w-4 shrink-0 text-[color:var(--c)]" />
                <span>{loc.address}</span>
              </p>
              <p className="bp-text mb-4 flex items-center justify-center gap-1.5 opacity-80">
                <Clock className="h-3.5 w-3.5 text-[color:var(--c)]" />
                <span>Hora: {loc.time}</span>
              </p>
            </div>

            {loc.mapsUrl && (
              <a href={loc.mapsUrl} target="_blank" rel="noopener noreferrer" className="bp-btn">
                <Navigation className="h-3.5 w-3.5" />
                Ver en Google Maps
              </a>
            )}
          </div>
        ))}
      </div>

      {rsvpUrl && (
        <div className="bp-rise mt-5" style={{ '--d': '480ms' }}>
          <a href={rsvpUrl} target="_blank" rel="noopener noreferrer" className="bp-btn bp-btn--green">
            <MessageCircle className="h-4 w-4" />
            Confirmar asistencia por WhatsApp
          </a>
        </div>
      )}
    </section>
  );
}
