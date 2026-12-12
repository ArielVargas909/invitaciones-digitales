// Datos de contacto y marca
export const BRAND_NAME = 'Eventos & Papel';
export const BRAND_LOGO = '/logo-64.webp';
export const BRAND_LOGO_2X = '/logo-128.webp';
export const BRAND_LOGO_SRCSET = '/logo-64.webp 1x, /logo-128.webp 2x';

export const WHATSAPP_NUMBER = '59162138948';
export const TIKTOK_URL = 'https://www.tiktok.com/@eventosypapel_oficial?_r=1&_t=ZS-9BPEWMclgwh';

export const whatsappUrl = (text = 'Hola Eventos & Papel, deseo cotizar una invitación digital.') =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

// Mensaje de WhatsApp específico para una plantilla del catálogo
export const whatsappForTemplate = (title, exclusive = false) =>
  whatsappUrl(
    `Hola Eventos & Papel, me interesa la plantilla${exclusive ? ' exclusiva' : ''} "${title}". ¿Me pueden cotizar?`
  );

// Mensaje de WhatsApp específico para un paquete de precios
export const whatsappForPackage = (pkg) => {
  const name = pkg?.name ?? 'A medida';
  if (typeof pkg?.priceBs === 'number' && Number.isFinite(pkg.priceBs)) {
    const formatted = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 }).format(pkg.priceBs);
    return whatsappUrl(
      `Hola Eventos & Papel, me interesa el paquete "${name}" (desde Bs ${formatted}). ¿Me pueden confirmar el precio final según mis invitados y cómo empezar?`
    );
  }
  return whatsappUrl(
    `Hola Eventos & Papel, quiero cotizar el paquete "${name}" (diseño personalizado). ¿Me pueden indicar disponibilidad y cómo empezar?`
  );
};
