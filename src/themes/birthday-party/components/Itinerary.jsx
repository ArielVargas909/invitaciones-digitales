import { Clock, Music, Sparkles } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import { PARTY_COLORS } from './Decorations';

export default function Itinerary() {
  const { timeline, entertainment } = useThemeConfig(config);

  return (
    <section className="m-auto w-full max-w-lg px-6 py-4">
      <div className="mb-4 text-center">
        <p className="bp-eyebrow">¡Prepárate para divertirte!</p>
        <h2 className="bp-h2">Programa</h2>
      </div>

      {timeline?.length > 0 && (
        <ol className="bp-timeline mb-4">
          {timeline.map((item, i) => (
            <li
              key={i}
              className="bp-tl-item bp-rise"
              style={{ '--d': `${100 + i * 120}ms`, '--c': PARTY_COLORS[i % 6] }}
            >
              <div className="bp-card">
                {item.time && (
                  <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[color:var(--c)]">
                    <Clock className="h-3.5 w-3.5" />
                    {item.time}
                  </p>
                )}
                <h3 className="bp-card-title">{item.activity}</h3>
                {item.description && <p className="bp-text mt-0.5">{item.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}

      {entertainment && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {entertainment.music?.length > 0 && (
            <div className="bp-card bp-rise" style={{ '--d': '560ms', '--c': PARTY_COLORS[3] }}>
              <p className="bp-card-title mb-2 flex items-center gap-2">
                <Music className="h-4 w-4" /> Música
              </p>
              <ul className="bp-text space-y-1">
                {entertainment.music.map((m, i) => (
                  <li key={i}>• {m}</li>
                ))}
              </ul>
            </div>
          )}

          {entertainment.games?.length > 0 && (
            <div className="bp-card bp-rise" style={{ '--d': '640ms', '--c': PARTY_COLORS[4] }}>
              <p className="bp-card-title mb-2 flex items-center gap-2">
                <Sparkles className="h-4 w-4" /> Juegos y sorpresas
              </p>
              <ul className="bp-text space-y-1">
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
