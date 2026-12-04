import { useEffect } from 'react';

/**
 * Previene únicamente el arrastre accidental de imágenes decorativas sin bloquear
 * el menú contextual (clic derecho), atajos de teclado ni herramientas de accesibilidad.
 */
export default function useContentProtection() {
  useEffect(() => {
    const onDragStart = (e) => {
      if (e.target instanceof HTMLImageElement) e.preventDefault();
    };

    document.addEventListener('dragstart', onDragStart);
    return () => {
      document.removeEventListener('dragstart', onDragStart);
    };
  }, []);
}
