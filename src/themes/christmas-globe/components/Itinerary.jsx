import { Clock, Music, Sparkles } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';

export default function Itinerary() {
  const { timeline, entertainment } = useThemeConfig(config);

  return (
    <section className="cg-slide">
      <div className="text-center">
        <p className="cg-eyebrow">Programa de Nochebuena</p>
        <h2 className="cg-h2 cg-glow">Cronograma</h2>
      </div>

      {timeline?.length > 0 && (
        <ol className="cg-timeline">
          {timeline.map((item, i) => (
            <li key={i} className="cg-tl-item cg-rise" style={{ '--d': `${100 + i * 110}ms`, '--i': i }}>
              {item.time && (
                <p className="cg-xs cg-gold flex items-center gap-1 font-bold">
                  <Clock className="cg-ico" /> {item.time}
                </p>
              )}
              <p className="cg-sm font-bold">{item.activity}</p>
              {item.description && <p className="cg-xs cg-muted">{item.description}</p>}
            </li>
          ))}
        </ol>
      )}

      {entertainment?.music?.length > 0 && (
        <div className="cg-card cg-rise" style={{ '--d': '600ms' }}>
          <p className="cg-sm cg-gold mb-1 flex items-center gap-1 font-bold">
            <Music className="cg-ico" /> Música y villancicos
          </p>
          <ul className="cg-xs cg-list">
            {entertainment.music.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      {entertainment?.games?.length > 0 && (
        <div className="cg-card cg-rise" style={{ '--d': '680ms' }}>
          <p className="cg-sm cg-gold mb-1 flex items-center gap-1 font-bold">
            <Sparkles className="cg-ico" /> Juegos y sorpresas
          </p>
          <ul className="cg-xs cg-list">
            {entertainment.games.map((g, i) => (
              <li key={i}>{g}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
