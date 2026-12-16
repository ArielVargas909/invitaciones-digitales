/**
 * Datos editables de paquetes, precios en Bs (formato es-BO), plazos y preguntas frecuentes.
 *
 * Para ajustar precios o plazos en el futuro, edita únicamente este archivo:
 * - `priceBs`: precio vigente en Bolivianos (hoy, precio de lanzamiento) o `null` para "Cotiza por WhatsApp".
 * - `listPriceBs`: precio normal que se muestra tachado. Quita esa línea cuando termine el lanzamiento.
 * - `deliveryTime`: plazo estimado de entrega.
 */

const BS_FORMATTER = new Intl.NumberFormat('es-BO', {
  maximumFractionDigits: 0,
});

/** Recargo orientativo por animaciones extra o a medida (se confirma por WhatsApp). */
export const EXTRA_ANIMATIONS_SURCHARGE_BS = 30;

/** Texto de la etiqueta de promoción (se muestra solo si el paquete tiene `listPriceBs`). */
export const LAUNCH_PRICE_LABEL = 'Precio de lanzamiento';

export const PRICING_DISCLAIMER =
  'Precio final según invitados y extras; lo confirmamos por WhatsApp.';

/** Aviso para los diseños marcados como "Exclusivo" en el catálogo (hechos a mano, no salen del panel). */
export const EXCLUSIVE_NOTE = 'Diseño exclusivo: se cotiza aparte por WhatsApp.';

/**
 * Precio "desde" de los diseños exclusivos, en Bs. Se muestra en el panel al crear una invitación.
 * Déjalo en null para mostrar solo "Precio superior a los paquetes".
 */
export const EXCLUSIVE_FROM_BS = 250;

export const PRICING_PACKAGES = [
  {
    id: 'basica',
    name: 'Básica',
    badge: 'Práctico y rápido',
    tagline: 'Invitación digital lista para compartir por WhatsApp con todo lo esencial.',
    priceBs: 70,
    listPriceBs: 99,
    defaultDays: 60, // Solo respaldo si la invitación no tiene fecha: la vigencia real es fecha del evento + 5 días
    defaultMaxGuests: 50,
    maxPhotos: 6,
    changesIncluded: 1,
    rsvpSaved: false,
    deliveryTime: 'Entrega en 48 h',
    accent: 'teal',
    highlight: false,
    ctaLabel: 'Pedir paquete Básica',
    includes: [
      'Cualquier diseño del catálogo (los marcados como Exclusivo se cotizan aparte)',
      'Tus invitados confirman por WhatsApp (tú llevas la lista)',
      'Tú armas tu invitación desde tu panel, con vista previa',
      'Galería de hasta 6 fotos',
      'Cuenta regresiva y ubicación GPS en Google Maps',
    ],
  },
  {
    id: 'interactiva',
    name: 'Interactiva',
    badge: 'Más elegida',
    tagline: 'Confirmaciones guardadas, enlaces personalizados, música y galería.',
    priceBs: 120,
    listPriceBs: 199,
    defaultDays: 120,
    defaultMaxGuests: 100,
    maxPhotos: 6,
    changesIncluded: 2,
    rsvpSaved: true,
    deliveryTime: 'Entrega en 72 h',
    accent: 'violet',
    highlight: true,
    ctaLabel: 'Pedir paquete Interactiva',
    includes: [
      'Confirmación de asistencia guardada: ves quién viene y cuántos son',
      'Hasta 100 invitados con control de cupos',
      'Música de fondo y galería (hasta 6 fotos)',
      'Tú armas tu invitación desde tu panel, con vista previa',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    badge: 'Todo incluido',
    tagline: 'Mayor capacidad de invitados, tablero de confirmaciones y exportación.',
    priceBs: 180,
    listPriceBs: 349,
    defaultDays: 180,
    defaultMaxGuests: 250,
    maxPhotos: 8,
    changesIncluded: 3,
    rsvpSaved: true,
    deliveryTime: 'Entrega en 3–5 días',
    accent: 'coral',
    highlight: false,
    ctaLabel: 'Pedir paquete Premium',
    includes: [
      'Todo lo incluido en el paquete Interactiva',
      'Hasta 250 invitados con enlaces personalizados',
      'Tablero de confirmaciones con exportación a Excel',
      'Galería ampliada (hasta 8 fotos)',
    ],
  },
  {
    id: 'a-medida',
    name: 'A medida',
    badge: 'Diseño único',
    tagline: 'Diseño personalizado desde cero adaptado a la temática de tu evento.',
    priceBs: null,
    defaultDays: 180,
    defaultMaxGuests: 500,
    maxPhotos: 8,
    changesIncluded: null,
    rsvpSaved: true,
    deliveryTime: 'Plazo según alcance',
    accent: 'violet',
    highlight: false,
    ctaLabel: 'Cotizar por WhatsApp',
    includes: [
      'Diseño personalizado según tu temática, colores y estilo',
      'Secciones o animaciones especiales a pedido',
      'Confirmación de asistencia guardada, lista de invitados y exportación a Excel',
      'Acompañamiento directo por WhatsApp paso a paso',
      'Cupo de invitados a convenir',
    ],
  },
];

/** Planes que el cliente puede elegir al pedir (de menor a mayor). */
export const PLAN_IDS = ['basica', 'interactiva', 'premium'];

/** Ediciones gratis que tiene el cliente después de publicar su invitación. */
export const FREE_EDITS_AFTER_PUBLISH = 4;

/** Precio de cada edición extra (cuando ya usó las gratis). Se cobra por WhatsApp. */
export const EXTRA_EDIT_PRICE_BS = 20;

/**
 * Precio de un plan o de un diseño, en Bs.
 * - 'basica' | 'interactiva' | 'premium' → precio del paquete.
 * - 'exclusivo' → precio "desde" de los diseños exclusivos.
 */
export function planPriceBs(planId) {
  if (planId === 'exclusivo') return EXCLUSIVE_FROM_BS ?? 0;
  return PRICING_PACKAGES.find((p) => p.id === planId)?.priceBs ?? PRICING_PACKAGES[0].priceBs;
}

/** Nombre corto del plan para mostrar ("Básica", "Exclusivo"...). */
export function planName(planId) {
  if (planId === 'exclusivo') return 'Exclusivo';
  return PRICING_PACKAGES.find((p) => p.id === planId)?.name ?? 'Básica';
}

/** ¿El diseño cuesta más que el plan que eligió el cliente? */
export function isAbovePlan(templatePlan, clientPlan) {
  return planPriceBs(templatePlan || 'basica') > planPriceBs(clientPlan || 'basica');
}

/** Monto a pagar: el mayor entre el plan del cliente y el precio del diseño elegido. */
export function amountToPayBs(templatePlan, clientPlan) {
  return Math.max(planPriceBs(templatePlan || 'basica'), planPriceBs(clientPlan || 'basica'));
}

/** Busca un paquete por id (incluyendo compatibilidad con ids previos). */
export function getPackageById(packageId) {
  if (!packageId) return null;
  const legacyMap = {
    esencial: 'basica',
    completo: 'interactiva',
    personalizado: 'a-medida',
  };
  const normalized = legacyMap[packageId] || packageId;
  return PRICING_PACKAGES.find((p) => p.id === normalized) || null;
}

/**
 * Formatea un monto en Bolivianos (es-BO).
 * - Si `priceBs` es `null` o no es numérico, devuelve "Cotiza por WhatsApp".
 * - Con `{ prefixDesde: true }`, devuelve "Desde Bs 70".
 */
export function formatPriceBs(priceBs, { prefixDesde = false } = {}) {
  if (typeof priceBs === 'number' && Number.isFinite(priceBs)) {
    const formatted = BS_FORMATTER.format(priceBs);
    return prefixDesde ? `Desde Bs ${formatted}` : `Bs ${formatted}`;
  }
  return 'Cotiza por WhatsApp';
}

/**
 * Configuración editable del QR bancario del negocio (Bolivia, pago manual).
 * TODO: Reemplaza `bankName`, `accountHolder` y sube tu imagen real en `public/qr-banco.png`.
 */
export const BUSINESS_QR_CONFIG = {
  // TODO: reemplazar por el nombre real de tu banco (ej. 'Banco Unión / BNB / Mercantil')
  bankName: '<<TU BANCO>>',
  // TODO: reemplazar por el nombre completo del titular de la cuenta
  accountHolder: '<<TITULAR>>',
  currency: 'BOB',
  qrImageUrl: '/qr-banco.png',
  instructions:
    'Escanea el código QR desde la app de tu banco en Bolivia, paga el monto en Bs y sube tu comprobante aquí para activar tu invitación.',
};

/** Indica si los datos bancarios del QR siguen con marcadores pendientes <<...>>. */
export function isQrConfigPending(cfg = BUSINESS_QR_CONFIG) {
  return (
    !cfg ||
    String(cfg.bankName || '').includes('<<') ||
    String(cfg.accountHolder || '').includes('<<')
  );
}

/** Datos para el bloque "Qué incluye / Cómo pedir / Plazo". */
export const ORDER_SUMMARY = {
  includesTitle: 'Qué incluye tu invitación',
  includesItems: [
    'Diseño adaptable a cualquier celular sin instalar apps',
    'Animaciones fluidas y apertura interactiva',
    'Ubicación con GPS directo a Google Maps',
    'Cuenta regresiva y detalles organizados por sección',
    'Un solo enlace listo para reenviar por WhatsApp',
  ],
  howToOrderTitle: 'Cómo pedir en 3 pasos',
  howToOrderSteps: [
    {
      title: 'Elige diseño y paquete',
      text: 'Explora las demos del catálogo y escoge el paquete que mejor se adapte a tu evento.',
    },
    {
      title: 'Envía tus datos por WhatsApp',
      text: 'Nos pasas nombres, fecha, ubicación, fotos y música; coordinamos el pago por QR.',
    },
    {
      title: 'Revisa y comparte',
      text: 'Te enviamos la vista previa para tu visto bueno y recibes tu enlace listo para invitar.',
    },
  ],
  deliveryTitle: 'Plazo y forma de pago',
  deliveryNote:
    'Entregas desde 48 h (Básica), 72 h (Interactiva) o 3–5 días (Premium). Confirmamos el plazo exacto al iniciar tu pedido.',
  paymentNote:
    'Aceptamos pago mediante código QR bancario en Bolivia (en Bs). Te confirmamos el monto final por WhatsApp antes de pagar.',
};

/** Preguntas frecuentes (6 temas clave: cambios, pago con QR, vigencia, fotos, música y privacidad). */
export const FAQ_ITEMS = [
  {
    id: 'cambios',
    question: '¿Puedo cambiar mi invitación después de publicarla?',
    answer:
      'Sí. Tú misma la editas desde tu panel con el enlace que te enviamos por WhatsApp. Antes de pagar puedes cambiarla todas las veces que quieras. Después de publicarla tienes 4 ediciones gratis; desde la quinta, cada edición tiene un costo pequeño que coordinamos por WhatsApp.',
  },
  {
    id: 'pago-qr',
    question: '¿Cómo realizo el pago? ¿Aceptan pago con QR?',
    answer:
      'Sí, aceptamos pago mediante código QR bancario en Bolivia en Bolivianos (Bs). Al escribirnos por WhatsApp o crear tu pedido te confirmamos el monto final y te compartimos el QR para activar tu invitación.',
  },
  {
    id: 'vigencia',
    question: '¿Cuánto tiempo permanece activo el enlace de mi invitación?',
    answer:
      'Tu enlace permanece activo hasta 3 a 5 días después de que termine tu evento, para que tus invitados consulten la ubicación y los horarios cuando lo necesiten.',
  },
  {
    id: 'confirmacion',
    question: '¿Qué es la confirmación de asistencia (RSVP) y cómo funciona?',
    answer:
      'Es el formulario donde cada invitado te avisa si va o no, con cuántas personas y si tiene alguna restricción de comida. En el paquete Básica la respuesta te llega por WhatsApp. En Interactiva y Premium las respuestas se guardan y las ves ordenadas en un panel: quién confirmó, cuántos asistirán y quién falta. Tú no tienes que anotar nada a mano.',
  },
  {
    id: 'fotos',
    question: '¿Puedo incluir mis propias fotos en la invitación?',
    answer:
      'Claro. Optimizamos automáticamente tus fotos (hasta 6 en Básica e Interactiva, y 8 en Premium) para que carguen rápido en cualquier celular. Recomendamos conservar siempre tus fotos originales.',
  },
  {
    id: 'musica',
    question: '¿Puedo elegir la canción o música de fondo?',
    answer:
      'Sí, en los paquetes que incluyen música puedes elegir la canción que mejor acompañe tu celebración. El reproductor incluye botón de silencio/volumen para que cada invitado decida cómo escucharla.',
  },
  {
    id: 'privacidad',
    question: '¿Quién puede ver mi invitación? ¿Es privada?',
    answer:
      'Solo las personas con quienes compartas el enlace directo pueden abrir tu invitación (no se indexa en buscadores). No publicamos teléfonos privados ni datos sensibles de tus invitados, y puedes solicitar el borrado de confirmaciones en cualquier momento.',
  },
];
