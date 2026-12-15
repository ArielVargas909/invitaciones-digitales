import { MapPin, Navigation, Clock } from 'lucide-react';
import config from '../data/config.json';

export default function Location({ data = config }) {
  const locations = data?.locations || config.locations;
  const event = data?.event || config.event;

  return (
    <section className="relative z-10 min-h-full w-full flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-2xl space-y-6">
        <div className="wedding-card wedding-stagger-floral rounded-[28px] p-6 sm:p-8 text-center">
          <div className="inline-flex items-center gap-2 text-[#967334] text-[11px] uppercase tracking-[0.28em] font-semibold">
            <MapPin className="w-4 h-4" />
            <span>Ubicaciones &amp; GPS</span>
          </div>
          <h2 className="wedding-serif text-3xl sm:text-4xl font-semibold text-[#3B2E32] mt-1">
            ¿Dónde Celebraremos?
          </h2>
          <p className="text-xs sm:text-sm text-[#756268] mt-1.5">
            Te compartimos la ubicación exacta de la ceremonia y la recepción para que nos acompañes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {locations.map((loc, index) => (
            <div
              key={loc.name}
              className={`wedding-card rounded-[28px] p-6 flex flex-col justify-between text-center ${
                index === 0 ? 'wedding-stagger-names' : 'wedding-stagger-date'
              }`}
            >
              <div>
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#F4E3E6] text-[#B67686] text-[10px] uppercase tracking-[0.22em] font-semibold">
                  {loc.type}
                </span>

                <h3 className="wedding-serif text-2xl font-semibold text-[#3B2E32] mt-3">
                  {loc.name}
                </h3>

                <p className="text-xs sm:text-sm text-[#5A464C] mt-2 leading-relaxed [overflow-wrap:anywhere]">
                  {loc.address}
                </p>

                {loc.time && (
                  <div className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1 rounded-full bg-[#FAF6F0] border border-[#C5A059]/35 text-xs text-[#967334] font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{loc.time}</span>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <a
                  href={loc.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wedding-btn-gold w-full py-3 px-5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Abrir en Google Maps</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="wedding-card wedding-stagger-quote rounded-[24px] py-5 px-6 text-center">
          <p className="wedding-script text-3xl sm:text-4xl text-[#B67686]">
            {event.groom ? `${event.bride} ${event.connector || '&'} ${event.groom}` : event.bride}
          </p>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#967334] mt-1">
            ¡Te esperamos con mucho cariño!
          </p>
        </div>
      </div>
    </section>
  );
}
