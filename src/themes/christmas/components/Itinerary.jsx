import { Clock, Music, Sparkles } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';

export default function Itinerary() {
  const { timeline, entertainment } = useThemeConfig(config);

  return (
    <section className="m-auto w-full max-w-lg px-6 py-6">
      <div className="mb-5 text-center">
        <p className="xmas-eyebrow">Programa de Nochebuena</p>
        <h2 className="xmas-glow-title font-script text-4xl">Cronograma</h2>
      </div>

      {timeline?.length > 0 && (
        <ol className="xmas-timeline mb-5">
          {timeline.map((item, i) => (
            <li key={i} className="xmas-tl-item xmas-rise" style={{ '--d': `${100 + i * 120}ms`, '--i': i }}>
              <div className="xmas-card p-3.5">
                {item.time && (
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[color:var(--xmas-gold)]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{item.time}</span>
                  </div>
                )}
                <h3 className="font-serif text-base font-bold">{item.activity}</h3>
                {item.description && <p className="mt-0.5 text-xs text-[color:var(--xmas-snow)]">{item.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}

      {entertainment && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {entertainment.music?.length > 0 && (
            <div className="xmas-card xmas-rise p-4" style={{ '--d': '620ms' }}>
              <div className="mb-2 flex items-center gap-2 text-[color:var(--xmas-gold)]">
                <Music className="h-4 w-4" />
                <h3 className="font-serif text-sm font-bold">Música y villancicos</h3>
              </div>
              <ul className="space-y-1 text-xs text-[color:var(--xmas-snow)]">
                {entertainment.music.map((m, i) => (
                  <li key={i}>• {m}</li>
                ))}
              </ul>
            </div>
          )}

          {entertainment.games?.length > 0 && (
            <div className="xmas-card xmas-rise p-4" style={{ '--d': '700ms' }}>
              <div className="mb-2 flex items-center gap-2 text-[color:var(--xmas-gold)]">
                <Sparkles className="h-4 w-4" />
                <h3 className="font-serif text-sm font-bold">Juegos y sorpresas</h3>
              </div>
              <ul className="space-y-1 text-xs text-[color:var(--xmas-snow)]">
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
