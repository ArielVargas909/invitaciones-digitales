/**
 * Textos legales editables para `/privacidad` y `/terminos` de Eventos & Papel.
 *
 * IMPORTANTE: Este contenido es una plantilla informativa editable que debe
 * revisarse con un abogado antes de operar comercialmente a escala.
 */

export const LEGAL_META = {
  brandName: 'Eventos & Papel',
  country: 'Bolivia',
  lastUpdated: 'Diciembre 2026',
  templateNotice:
    'Aviso: este texto es una plantilla informativa editable preparada para el lanzamiento inicial y debe ser revisada por un profesional legal (abogado) según tu actividad y jurisdicción.',
  deletionWhatsappMessage:
    'Hola Eventos & Papel, solicito el borrado de mis datos de confirmación (RSVP). Indico el enlace de la invitación y el nombre con el que confirmé:',
};

export const PRIVACY_SECTIONS = [
  {
    id: 'datos',
    title: '1. Qué datos recogemos en el formulario RSVP',
    body: 'Cuando confirmas tu asistencia en una invitación digital de Eventos & Papel guardamos únicamente los datos mínimos que tú completas: tu nombre, si asistirás o no, la cantidad de personas, restricciones alimentarias opcionales y el mensaje opcional para los anfitriones. No solicitamos correo electrónico, dirección personal ni número de teléfono en el formulario de confirmación, y no instalamos cookies de terceros para publicidad.',
  },
  {
    id: 'finalidad',
    title: '2. Para qué utilizamos estos datos',
    body: 'Los datos se utilizan exclusivamente para que los anfitriones del evento puedan contar cupos, organizar mesas, atender restricciones alimentarias y leer tus saludos. Nunca vendemos, alquilamos ni cedemos tu información a terceros con fines comerciales.',
  },
  {
    id: 'acceso',
    title: '3. Quién puede ver tus respuestas',
    body: 'La lista de invitados y las confirmaciones están protegidas mediante reglas de seguridad por fila (RLS) para que únicamente el organizador del evento (y el soporte técnico autorizado cuando sea necesario) pueda consultarlas. Otros invitados no pueden listar ni ver tus datos.',
  },
  {
    id: 'conservacion',
    title: '4. Cuánto tiempo conservamos tus datos',
    body: 'Conservamos las confirmaciones mientras la invitación permanece vigente según el paquete contratado (60 días en Básica, 120 días en Interactiva o 180 días en Premium) y hasta un máximo de 30 días adicionales por respaldo técnico tras el vencimiento del enlace. Pasado ese plazo, o antes si solicitas el borrado, los datos pueden eliminarse de forma definitiva.',
  },
  {
    id: 'borrado',
    title: '5. Cómo solicitar modificación o borrado por WhatsApp',
    body: 'Si recibiste un enlace personalizado (?g=...) puedes modificar tu confirmación directamente desde la misma invitación. Para solicitar el borrado completo de tu registro de RSVP en cualquier momento, escríbenos por WhatsApp indicando el enlace de la invitación y el nombre con el que confirmaste; procesaremos tu solicitud a la brevedad.',
  },
];

export const TERMS_SECTIONS = [
  {
    id: 'servicio',
    title: '1. Alcance del servicio',
    body: 'Eventos & Papel ofrece el diseño, personalización y alojamiento temporal de invitaciones digitales interactivas listas para compartir por enlace o WhatsApp, según el paquete contratado (Básica, Interactiva, Premium o A medida).',
  },
  {
    id: 'precios-pagos',
    title: '2. Precios, confirmación y pago manual en Bolivianos (Bs)',
    body: 'Los precios publicados en la página son referenciales ("Desde Bs") y el monto final depende del número de invitados y extras solicitados, confirmándose por WhatsApp antes de realizar el pago. El pago se coordina de forma manual (QR bancario en Bolivia, WhatsApp o efectivo) sin almacenar datos de tarjetas bancarias. Mientras el pago no esté aprobado, la invitación permanece en borrador con marca de agua.',
  },
  {
    id: 'plazos-cambios',
    title: '3. Plazos de entrega y rondas de cambios',
    body: 'Los plazos estimados (48 h en Básica, 72 h en Interactiva y 3–5 días en Premium) comienzan a contar una vez recibidos todos los datos del evento y confirmado el pago. Cada paquete incluye rondas de cambios antes de la publicación final (1 en Básica, 2 en Interactiva y 3 en Premium); modificaciones posteriores o rediseños fuera de alcance se cotizan aparte por WhatsApp.',
  },
  {
    id: 'vigencia-fotos',
    title: '4. Vigencia del enlace y conservación de archivos originales',
    body: 'Cada invitación permanece activa en línea durante el plazo del paquete (60, 120 o 180 días desde su activación). Las fotos subidas se optimizan automáticamente a formato ligero (WebP) para carga rápida en celulares y NO se incluyen en los respaldos de base de datos, por lo que el organizador es responsable de conservar siempre sus fotografías y audios originales.',
  },
  {
    id: 'uso-aceptable',
    title: '5. Responsabilidad sobre el contenido y datos de invitados',
    body: 'El organizador declara contar con autorización para usar las fotografías, textos y nombres de invitados que cargue en la plataforma. Las páginas de invitaciones privadas (/i/:slug) incluyen directivas noindex para evitar su aparición en buscadores, pero cualquier persona con el enlace directo podrá visualizar el contenido público del evento.',
  },
  {
    id: 'privacidad-borrado',
    title: '6. Privacidad de confirmaciones (RSVP) y contacto',
    body: 'El tratamiento de los datos de asistencia (nombre, asistencia, personas, restricciones alimentarias y mensaje) se rige por nuestra Política de Privacidad. Tanto organizadores como invitados pueden solicitar soporte o el borrado de datos por WhatsApp.',
  },
];
