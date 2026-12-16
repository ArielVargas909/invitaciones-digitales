import { useState } from 'react';
import { PartyPopper, Heart } from 'lucide-react';
import config from '../data/config.json';
import ClientGallery, { useIsClientInvitation } from '../../ClientGallery';
import { useThemeConfig } from '../../themeContent';
import { PARTY_COLORS } from './Decorations';

const TILTS = ['-4deg', '3deg', '2deg', '-3deg', '4deg', '-2deg'];

// Foto estilo polaroid. Al tocarla se "levanta" y se endereza (interacción).
function Polaroid({ src, index }) {
  const [failed, setFailed] = useState(false);
  const [lifted, setLifted] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setLifted((v) => !v)}
      className={`bp-polaroid bp-rise ${lifted ? 'is-lifted' : ''}`}
      style={{ '--d': `${100 + index * 110}ms`, '--tilt': TILTS[index % TILTS.length], '--c': PARTY_COLORS[index % 6] }}
      aria-label={`Foto ${index + 1}`}
    >
      <span className="bp-tape" />
      <span className="bp-polaroid-img">
        {!failed ? (
          <img src={src} alt={`Foto ${index + 1}`} loading="lazy" decoding="async" onError={() => setFailed(true)} />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[color:var(--c)] opacity-70">
            <PartyPopper className="h-8 w-8" />
          </span>
        )}
      </span>
    </button>
  );
}

export default function Gallery() {
  const { gallery, honorees } = useThemeConfig(config);
  const client = useIsClientInvitation();

  return (
    <section className="m-auto w-full max-w-lg px-6 py-4">
      <div className="mb-4 text-center">
        <p className="bp-eyebrow">Momentos divertidos</p>
        <h2 className="bp-h2">Galería</h2>
      </div>

      {gallery?.length > 0 && client && (
        <div className="mb-5">
          <ClientGallery styleKey="birthday-party" photos={gallery} captionClass="bp-text" />
        </div>
      )}
      {gallery?.length > 0 && !client && (
        <div className="eyp-gallery mb-5 grid grid-cols-2 gap-4">
          {gallery.map((src, i) => (
            <Polaroid key={`${src}-${i}`} src={src} index={i} />
          ))}
        </div>
      )}

      {honorees?.length > 0 && (
        <div className="bp-card bp-rise text-center" style={{ '--d': '560ms', '--c': PARTY_COLORS[0] }}>
          <p className="bp-card-title mb-2 flex items-center justify-center gap-2">
            <Heart className="h-4 w-4" /> Quienes organizan
          </p>
          <ul className="bp-text space-y-1">
            {honorees.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
