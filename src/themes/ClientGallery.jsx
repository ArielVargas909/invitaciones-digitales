import { useContext } from 'react';
import AdaptiveGallery from '../components/AdaptiveGallery';
import { ExclusiveContentContext } from './themeContent';
import { FRAME_COLOR } from './ExtraSection';

/**
 * Galería de una invitación real en los diseños exclusivos: se adapta a la cantidad de fotos
 * (ver AdaptiveGallery) con la tarjeta y el color de cada diseño. La demo del catálogo no la usa.
 */

// Borde y fondo de cada foto según el diseño (sin alto fijo: lo da la galería)
const TILE = {
  academic: 'academic-card',
  gala: 'gala-card',
  corporate: 'corporate-card',
  botanical: 'botanical-card',
  'birthday-party': 'bp-card !p-0',
  christmas: 'xmas-card xmas-photo',
  'christmas-globe': 'border border-[color:var(--cg-border)] bg-[color:var(--cg-card)]',
  'highschool-grad': 'hsg-card hsg-photo',
  wedding: 'border border-[#C5A059]/45 bg-[#FAF6F0]',
  curtain: 'curtain-glass-card',
  quince: 'quince-glass-card',
};

/** true en una invitación real del panel (vista previa o /i/…); false en la demo del catálogo. */
export function useIsClientInvitation() {
  return Boolean(useContext(ExclusiveContentContext));
}

export default function ClientGallery({ styleKey, photos, captionClass = '' }) {
  const content = useContext(ExclusiveContentContext);
  const caption = content?.sub || content?.institution?.promo || '';
  return (
    <AdaptiveGallery
      photos={photos}
      caption={caption}
      tileClass={TILE[styleKey] || ''}
      frameColor={FRAME_COLOR[styleKey] || '#C9A227'}
      compact={styleKey === 'christmas-globe'}
      alt="Foto"
      captionClass={captionClass}
    />
  );
}
