import { useState } from 'react';
import { Snowflake, Heart } from 'lucide-react';
import config from '../data/config.json';
import ClientGallery, { useIsClientInvitation } from '../../ClientGallery';
import { useThemeConfig } from '../../themeContent';

function Photo({ src, index }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="cg-photo cg-rise" style={{ '--d': `${100 + index * 110}ms` }}>
      {!failed ? (
        <img
          src={src}
          alt={`Momento navideño ${index + 1}`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="cg-photo-fallback">
          <Snowflake className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}

export default function Gallery() {
  const { gallery, honorees } = useThemeConfig(config);
  const client = useIsClientInvitation();

  return (
    <section className="cg-slide">
      <div className="text-center">
        <p className="cg-eyebrow">Magia navideña</p>
        <h2 className="cg-h2 cg-glow">Momentos</h2>
      </div>

      {gallery?.length > 0 && client && (
        <div className="">
          <ClientGallery styleKey="christmas-globe" photos={gallery} captionClass="cg-sm" />
        </div>
      )}
      {gallery?.length > 0 && !client && (
        <div className="eyp-gallery cg-photos">
          {gallery.map((src, i) => (
            <Photo key={`${src}-${i}`} src={src} index={i} />
          ))}
        </div>
      )}

      {honorees?.length > 0 && (
        <div className="cg-card cg-rise text-center" style={{ '--d': '560ms' }}>
          <p className="cg-sm cg-gold mb-1 flex items-center justify-center gap-1 font-bold">
            <Heart className="cg-ico" /> Anfitriones y familia
          </p>
          <ul className="cg-xs space-y-1">
            {honorees.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
