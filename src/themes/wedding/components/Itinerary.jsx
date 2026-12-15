import { Clock, HeartHandshake, Wine, Music2, Sparkles } from 'lucide-react';
import config from '../data/config.json';

const STEP_ICONS = [HeartHandshake, Wine, Sparkles, Music2];

export default function Itinerary({ data = config }) {
  const items = data?.itinerary || config.itinerary;

  return (
    <section className="relative z-10 min-h-full w-full flex items-center justify-center px-5 py-16">
      <div className="wedding-card w-full max-w-xl rounded-[32px] p-6 sm:p-10">
        <div className="wedding-stagger-floral text-center mb-8">
          <div className="inline-flex items-center gap-2 text-[#967334] text-[11px] uppercase tracking-[0.28em] font-semibold">
            <Clock className="w-4 h-4" />
            <span>Cronograma Nupcial</span>
          </div>
          <h2 className="wedding-serif text-3xl sm:text-4xl font-semibold text-[#3B2E32] mt-1">
            Itinerario de Nuestra Boda
          </h2>
          <div className="wedding-gold-divider w-36 mx-auto mt-3" />
        </div>

        {/* Línea de tiempo vertical con entrada escalonada */}
        <div className="relative pl-6 sm:pl-8 border-l border-[#C5A059]/45 space-y-6">
          {items.map((step, index) => {
            const Icon = STEP_ICONS[index % STEP_ICONS.length];
            const delaySeconds = (0.15 + index * 0.14).toFixed(2);
            return (
              <div
                key={step.title}
                style={{
                  opacity: 0,
                  animation: `weddingFadeUp 1s cubic-bezier(0.22, 1, 0.36, 1) ${delaySeconds}s forwards`
                }}
                className="relative group"
              >
                {/* Nodo circular sobre el eje dorado */}
                <span className="absolute -left-[37px] sm:-left-[45px] top-1 w-7 h-7 rounded-full bg-[#FFFDF9] border border-[#C5A059] text-[#B67686] flex items-center justify-center shadow-sm">
                  <Icon className="w-3.5 h-3.5" />
                </span>

                <div className="rounded-2xl bg-[#FAF6F0]/90 border border-[#D8A7B1]/35 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {step.time && (
                      <span className="px-3 py-1 rounded-full bg-[#F4E3E6] text-[#967334] text-[11px] uppercase tracking-[0.2em] font-semibold">
                        {step.time}
                      </span>
                    )}
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#756268]">
                      {step.subtitle}
                    </span>
                  </div>

                  <h3 className="wedding-serif text-xl sm:text-2xl font-semibold text-[#3B2E32] mt-2">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5A464C] mt-1 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
