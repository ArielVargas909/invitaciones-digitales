import { useState } from 'react';
import { GraduationCap, Award } from 'lucide-react';
import config from '../data/config.json';
import ClientGallery, { useIsClientInvitation } from '../../ClientGallery';
import { useThemeConfig, joinTitle } from '../../themeContent';

function Photo({ src, index }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="hsg-card hsg-rise hsg-photo relative h-40 overflow-hidden"
      style={{ '--d': `${100 + index * 110}ms` }}
    >
      {!failed ? (
        <img
          src={src}
          alt={`Foto de la promoción ${index + 1}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[color:var(--hsg-gold)] opacity-60">
          <GraduationCap className="h-8 w-8" />
        </div>
      )}
      <div className="hsg-photo-shine" aria-hidden="true" />
    </div>
  );
}

export default function Gallery() {
  const { gallery, honorees } = useThemeConfig(config);
  const client = useIsClientInvitation();

  return (
    <section className="m-auto w-full max-w-lg px-6 py-6">
      <div className="mb-5 text-center">
        <p className="hsg-eyebrow">Nuestra promoción</p>
        <h2 className="font-display text-2xl font-bold md:text-3xl">{joinTitle(' y ', [gallery?.length > 0, 'Recuerdos'], [honorees?.length > 0, 'Padrinos'])}</h2>
      </div>

      {gallery?.length > 0 && client && (
        <div className="mb-5">
          <ClientGallery styleKey="highschool-grad" photos={gallery} />
        </div>
      )}
      {gallery?.length > 0 && !client && (
        <div className="eyp-gallery mb-5 grid grid-cols-2 gap-3">
          {gallery.map((src, i) => (
            <Photo key={`${src}-${i}`} src={src} index={i} />
          ))}
        </div>
      )}

      {honorees?.length > 0 && (
        <div className="hsg-card hsg-rise p-5" style={{ '--d': '560ms' }}>
          <div className="mb-3 flex items-center justify-center gap-2 text-[color:var(--hsg-gold)]">
            <Award className="h-5 w-5" />
            <h3 className="font-display text-lg font-bold">Padrinos y Autoridades</h3>
          </div>
          <ul className="space-y-2 text-center text-sm">
            {honorees.map((h, i) => (
              <li key={i} className="border-b border-white/10 pb-2 last:border-0 last:pb-0">
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
