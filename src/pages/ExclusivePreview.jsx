import { useEffect, useState } from 'react';
import ExclusiveInvitation from '../themes/ExclusiveInvitation';
import { EDITABLE_EXCLUSIVE_IDS, PREVIEW_MESSAGE } from '../themes/themeContent';
import { parseInvitationContent } from '../lib/invitationContent';

/**
 * Vista previa de un diseño exclusivo con los datos del panel.
 *
 * El asistente del panel la abre dentro de un <iframe> del tamaño de un celular (así 100dvh y
 * position: fixed se comportan como en un teléfono real) y le envía el contenido con postMessage.
 * Solo acepta mensajes de la ventana que la contiene y del mismo origen; el contenido se vuelve
 * a validar con Zod. Abierta directamente no muestra nada.
 */
export default function ExclusivePreview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      const msg = e.data;
      if (!msg || msg.type !== PREVIEW_MESSAGE || !EDITABLE_EXCLUSIVE_IDS.has(msg.designId)) return;
      const parsed = parseInvitationContent(msg.content);
      setData({ designId: msg.designId, content: parsed.ok ? parsed.data : {}, watermark: Boolean(msg.watermark) });
    };
    window.addEventListener('message', onMessage);
    // Avisa al panel que ya puede enviar los datos
    if (window.parent !== window) window.parent.postMessage({ type: `${PREVIEW_MESSAGE}-ready` }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (!data) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-neutral-950 text-xs text-white">
        Cargando vista previa...
      </div>
    );
  }

  return (
    <ExclusiveInvitation key={data.designId} designId={data.designId} content={data.content} watermark={data.watermark} />
  );
}
