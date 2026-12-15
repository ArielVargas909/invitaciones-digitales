import { Clock, Music, Sparkles } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';

export default function Itinerary() {
  const { timeline, entertainment } = useThemeConfig(config);

  return (
    <section className="m-auto w-full max-w-lg px-6 py-6">
      <div className="mb-5 text-center">
        <p className="hsg-eyebrow">Programa oficial</p>
        <h2 className="font-display text-2xl font-bold md:text-3xl">Cronograma de la Noche</h2>
      </div>

      {timeline?.length > 0 && (
        <ol className="hsg-timeline mb-5">
          {timeline.map((item, i) => (
            <li key={i} className="hsg-tl-item hsg-rise" style={{ '--d': `${100 + i * 120}ms` }}>
              <div className="hsg-card p-3.5">
                {item.time && (
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[color:var(--hsg-gold)]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{item.time}</span>
                  </div>
                )}
                <h3 className="font-display text-base font-bold">{item.activity}</h3>
                {item.description && <p className="mt-0.5 text-xs text-[color:var(--hsg-silver)]">{item.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}

      {entertainment && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {entertainment.music?.length > 0 && (
            <div className="hsg-card hsg-rise p-4" style={{ '--d': '620ms' }}>
              <div className="mb-2 flex items-center gap-2 text-[color:var(--hsg-gold)]">
                <Music className="h-4 w-4" />
                <h3 className="font-display text-sm font-bold">Música</h3>
              </div>
              <ul className="space-y-1 text-xs text-[color:var(--hsg-silver)]">
                {entertainment.music.map((m, i) => (
                  <li key={i}>• {m}</li>
                ))}
              </ul>
            </div>
          )}

          {entertainment.games?.length > 0 && (
            <div className="hsg-card hsg-rise p-4" style={{ '--d': '700ms' }}>
              <div className="mb-2 flex items-center gap-2 text-[color:var(--hsg-gold)]">
                <Sparkles className="h-4 w-4" />
                <h3 className="font-display text-sm font-bold">Momentos especiales</h3>
              </div>
              <ul className="space-y-1 text-xs text-[color:var(--hsg-silver)]">
                {entertainment.games.map((g, i) => (
                  <li key={i}>• {g}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
