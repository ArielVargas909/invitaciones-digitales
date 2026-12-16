import { useState } from 'react';
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react';
import config from '../data/config.json';
import ClientGallery, { useIsClientInvitation } from '../../ClientGallery';

export default function Gallery({ data = config }) {
  const photos = data?.gallery || config.gallery;
  const [activeIdx, setActiveIdx] = useState(0);
  const client = useIsClientInvitation();

  const nextPhoto = () => setActiveIdx((prev) => (prev + 1) % photos.length);
  const prevPhoto = () => setActiveIdx((prev) => (prev - 1 + photos.length) % photos.length);

  const activePhoto = photos[activeIdx] || photos[0];

  return (
    <section className="relative z-10 min-h-full w-full flex items-center justify-center px-5 py-16">
      <div className="wedding-card wedding-stagger-floral w-full max-w-2xl rounded-[32px] p-6 sm:p-10 text-center">
        <div className="inline-flex items-center gap-2 text-[#967334] text-[11px] uppercase tracking-[0.28em] font-semibold">
          <Camera className="w-4 h-4" />
          <span>Nuestra Historia en Imágenes</span>
        </div>

        <h2 className="wedding-serif text-3xl sm:text-4xl font-semibold text-[#3B2E32] mt-1">
          Momentos Inolvidables
        </h2>

        {client ? (
          <div className="mt-6">
            <ClientGallery styleKey="wedding" photos={photos.map((p) => p.url)} />
          </div>
        ) : (
        <>
        {/* Visor Principal con marco dorado suave */}
        <div className=" wedding-stagger-names relative mt-6 rounded-[24px] overflow-hidden border border-[#C5A059]/45 bg-[#FAF6F0] aspect-[4/3] shadow-lg">
          {photos.map((photo, index) => {
            const isSelected = index === activeIdx;
            return (
              <div
                key={photo.url}
                style={{
                  opacity: isSelected ? 1 : 0,
                  transform: isSelected ? 'scale(1)' : 'scale(0.95)',
                  transition:
                    'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1)',
                  pointerEvents: isSelected ? 'auto' : 'none'
                }}
                className="absolute inset-0 w-full h-full"
              >
                <img
                  src={photo.url}
                  alt={photo.caption || `Fotografía ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3B2E32]/80 via-[#3B2E32]/30 to-transparent p-5 text-white">
                  <p className="wedding-serif italic text-lg sm:text-xl">
                    “{photo.caption}”
                  </p>
                </div>
              </div>
            );
          })}

          {/* Con una sola foto no hay nada que pasar: sin flechas ni miniaturas */}
          {photos.length > 1 && (
          <>
          <button
            type="button"
            onClick={prevPhoto}
            aria-label="Foto anterior"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-[#FFFDF9]/85 text-[#3B2E32] border border-[#C5A059]/40 shadow-md"
            style={{
              transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={nextPhoto}
            aria-label="Foto siguiente"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-[#FFFDF9]/85 text-[#3B2E32] border border-[#C5A059]/40 shadow-md"
            style={{
              transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          </>
          )}
        </div>

        {/* Miniaturas: con menos de 4 fotos se centran (mismo tamaño) en vez de quedar a la izquierda */}
        {photos.length > 1 && (
        <div
          className="wedding-stagger-date grid grid-cols-4 gap-2.5 sm:gap-3.5 mt-4 mx-auto"
          style={
            photos.length < 4
              ? { gridTemplateColumns: `repeat(${photos.length}, minmax(0, 1fr))`, maxWidth: `${photos.length * 25}%` }
              : undefined
          }
        >
          {photos.map((photo, index) => {
            const isSelected = index === activeIdx;
            return (
              <button
                key={photo.url}
                type="button"
                onClick={() => setActiveIdx(index)}
                aria-label={`Ver fotografía ${index + 1}`}
                style={{
                  transform: isSelected ? 'scale(1.03)' : 'scale(0.96)',
                  opacity: isSelected ? 1 : 0.62,
                  transition:
                    'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1)'
                }}
                className={`relative rounded-xl overflow-hidden aspect-[4/3] border ${
                  isSelected ? 'border-[#C5A059] shadow-md' : 'border-transparent'
                }`}
              >
                <img
                  src={photo.url}
                  alt={photo.caption || `Fotografía ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
        )}

        </>
        )}

        {activePhoto && (data?.event || config.event)?.hashtag && (
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#967334] mt-4">
            {(data?.event || config.event).hashtag}
          </p>
        )}
      </div>
    </section>
  );
}
