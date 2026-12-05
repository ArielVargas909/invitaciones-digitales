/**
 * Datos editables de paquetes, precios en Bs, plazos y preguntas frecuentes.
 *
 * Para publicar tus precios y plazos reales, edita únicamente este archivo:
 * - `priceBs`: reemplaza `null` por el monto numérico en Bolivianos (ej. 80, 120, 180).
 *   Mientras sea `null`, la interfaz mostrará "Consultar precio (Bs)" sin inventar cifras.
 * - `deliveryTime`: reemplaza el texto por tu plazo real de entrega (ej. "24 a 48 horas").
 */

export const PRICING_PACKAGES = [
  {
    id: 'esencial',
    name: 'Esencial',
    badge: 'Práctico y rápido',
    tagline: 'Todo lo necesario para invitar por WhatsApp con diseño interactivo.',
    priceBs: null, // Reemplaza por tu precio numérico en Bs (ej. 80)
    defaultDays: 60,
    defaultMaxGuests: 100,
    deliveryTime: 'Plazo a confirmar por WhatsApp',
    accent: 'teal',
    highlight: false,
    ctaLabel: 'Pedir paquete Esencial',
    includes: [
      'Diseño interactivo a elección del catálogo',
      'Datos completos del evento (nombres, fecha, hora y mensaje)',
      'Botón con ubicación GPS en Google Maps',
      'Cuenta regresiva en tiempo real',
      'Enlace único listo para compartir por WhatsApp',
    ],
  },
  {
    id: 'completo',
    name: 'Completo',
    badge: 'Recomendado',
    tagline: 'La experiencia interactiva completa con música, fotos e itinerario.',
    priceBs: null, // Reemplaza por tu precio numérico en Bs (ej. 130)
    defaultDays: 120,
    defaultMaxGuests: 250,
    deliveryTime: 'Plazo a confirmar por WhatsApp',
    accent: 'violet',
    highlight: true,
    ctaLabel: 'Pedir paquete Completo',
    includes: [
      'Todo lo incluido en el paquete Esencial',
      'Música de fondo personalizada',
      'Galería fotográfica con tus propias fotos',
      'Itinerario detallado de la celebración',
      'Animación de apertura (sobre, telón, regalo o sello)',
      'Revisión previa antes de enviar a tus invitados',
    ],
  },
  {
    id: 'personalizado',
    name: 'A Medida',
    badge: 'Personalizado',
    tagline: 'Adaptamos colores, temática y detalles especiales para tu evento.',
    priceBs: null, // Reemplaza por tu precio numérico en Bs (ej. 200)
    defaultDays: 180,
    defaultMaxGuests: 500,
    deliveryTime: 'Plazo según personalización',
    accent: 'coral',
    highlight: false,
    ctaLabel: 'Cotizar paquete A Medida',
    includes: [
      'Todo lo incluido en el paquete Completo',
      'Paleta de colores y tipografía adaptadas a tu temática',
      'Bloques o detalles personalizados según tu evento',
      'Acompañamiento directo por WhatsApp paso a paso',
      'Ajustes finales antes de compartir el enlace',
    ],
  },
];

/** Formatea el precio en Bs si está definido, o devuelve un texto claro sin inventar montos. */
export function formatPriceBs(priceBs) {
  if (typeof priceBs === 'number' && Number.isFinite(priceBs)) {
    return `Bs ${priceBs}`;
  }
  return 'Consultar precio (Bs)';
}

/**
 * Configuración editable del QR bancario del negocio (Bolivia, Fase 1 manual).
 * Coloca la imagen real del QR de tu banco en `public/qr-banco.png` o actualiza `qrImageUrl`.
 */
export const BUSINESS_QR_CONFIG = {
  bankName: 'QR Simple Bancario (Bolivia)',
  accountHolder: 'Eventos & Papel',
  currency: 'BOB',
  qrImageUrl: '/qr-banco.png',
  instructions:
    'Escanea el código QR desde la app de tu banco en Bolivia, paga el monto en Bs y sube tu comprobante aquí para activar tu invitación.',
};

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
    'El plazo exacto se confirma al iniciar tu pedido por WhatsApp según el paquete y la disponibilidad de fecha.',
  paymentNote:
    'Puedes pagar de forma rápida mediante código QR bancario en Bolivia. Te enviamos el QR directamente por WhatsApp al confirmar tu pedido.',
};

/** Preguntas frecuentes (6 temas clave: cambios, pago con QR, vigencia, fotos, música y privacidad). */
export const FAQ_ITEMS = [
  {
    id: 'cambios',
    question: '¿Puedo pedir cambios después de ver la vista previa?',
    answer:
      'Sí. Antes de finalizar tu invitación te enviamos el enlace de prueba para revisar textos, fechas, horarios y fotos. Si más adelante cambia un horario o dirección, escríbenos por WhatsApp para coordinar la actualización.',
  },
  {
    id: 'pago-qr',
    question: '¿Cómo realizo el pago? ¿Aceptan pago con QR?',
    answer:
      'Sí, aceptamos pago mediante código QR bancario en Bolivia. Al escribirnos por WhatsApp te indicamos el monto del paquete elegido y te enviamos el QR para confirmar tu pedido de forma rápida y segura.',
  },
  {
    id: 'vigencia',
    question: '¿Cuánto tiempo permanece activo el enlace de mi invitación?',
    answer:
      'Tu enlace se mantiene activo durante toda la previa y el día de tu evento para que tus invitados consulten la ubicación y horarios cuando lo necesiten. Si deseas conservarlo por más tiempo, consúltanos al hacer tu pedido.',
  },
  {
    id: 'fotos',
    question: '¿Puedo incluir mis propias fotos en la invitación?',
    answer:
      'Claro. Nos envías tus fotos directamente por WhatsApp (recomendamos enviarlas como documento o en buena calidad) y las integramos optimizadas para que carguen rápido en cualquier celular.',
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
      'Solo las personas con quienes compartas el enlace directo pueden abrir tu invitación. No publicamos teléfonos privados ni datos sensibles de tus invitados, y tú controlas a quién se la envías por WhatsApp.',
  },
];
