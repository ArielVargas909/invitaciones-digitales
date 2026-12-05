/**
 * Helper ligero de analítica para medir clics en cada CTA sin dependencias externas.
 * Compatible con Google Analytics 4 (gtag), Plausible, GTM (dataLayer) y Meta Pixel (fbq),
 * además de emitir un CustomEvent "eyp:track" para inspección local.
 */
export function track(eventName, props = {}) {
  if (typeof window === 'undefined' || !eventName) return;

  const payload = {
    ...props,
    path: window.location.pathname,
  };

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
    if (typeof window.plausible === 'function') {
      window.plausible(eventName, { props: payload });
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...payload });
    }
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', eventName, payload);
    }
    window.dispatchEvent(
      new CustomEvent('eyp:track', {
        detail: { event: eventName, props: payload, ts: Date.now() },
      })
    );
  } catch {
    // Nunca interrumpir la interacción del usuario si falla un proveedor externo
  }
}
