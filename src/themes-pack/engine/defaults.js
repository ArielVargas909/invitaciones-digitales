/* ==========================================================================
   Valores por defecto del motor: tipografías, contenido por categoría y
   la función theme() con la que se define cada tema de forma compacta.
   ========================================================================== */

/** Presets de tipografía. "ns" escala el nombre en las vistas previas del catálogo. */
export const FONTS = {
  script: { display: "'Great Vibes', cursive", body: "'Inter', sans-serif", name: 'clamp(3rem, 13vw, 4.6rem)', h2: 'clamp(2.2rem, 9vw, 3rem)', ns: 1, transform: 'none', spacing: '0', weight: 400 },
  dancing: { display: "'Dancing Script', cursive", body: "'Lora', serif", name: 'clamp(2.6rem, 11vw, 4rem)', h2: 'clamp(2rem, 8vw, 2.7rem)', ns: 0.9, transform: 'none', spacing: '0', weight: 700 },
  hand: { display: "'Caveat', cursive", body: "'Lora', serif", name: 'clamp(3rem, 13vw, 4.6rem)', h2: 'clamp(2.2rem, 9vw, 3rem)', ns: 1, transform: 'none', spacing: '0', weight: 700 },
  serif: { display: "'Playfair Display', serif", body: "'Lora', serif", name: 'clamp(2.2rem, 9vw, 3.4rem)', h2: 'clamp(1.7rem, 7vw, 2.4rem)', ns: 0.62, transform: 'none', spacing: '0', weight: 700 },
  elegant: { display: "'Cinzel', serif", body: "'Cormorant Garamond', serif", name: 'clamp(1.9rem, 8vw, 3rem)', h2: 'clamp(1.5rem, 6vw, 2.1rem)', ns: 0.5, transform: 'uppercase', spacing: '0.08em', weight: 600 },
  deco: { display: "'Abril Fatface', serif", body: "'Cormorant Garamond', serif", name: 'clamp(2.2rem, 9vw, 3.4rem)', h2: 'clamp(1.7rem, 7vw, 2.4rem)', ns: 0.6, transform: 'none', spacing: '0.01em', weight: 400 },
  modern: { display: "'Montserrat', sans-serif", body: "'Montserrat', sans-serif", name: 'clamp(1.8rem, 7.5vw, 2.8rem)', h2: 'clamp(1.4rem, 6vw, 2rem)', ns: 0.45, transform: 'uppercase', spacing: '0.14em', weight: 800 },
  tech: { display: "'Orbitron', sans-serif", body: "'Montserrat', sans-serif", name: 'clamp(1.6rem, 7vw, 2.6rem)', h2: 'clamp(1.3rem, 5.5vw, 1.8rem)', ns: 0.42, transform: 'uppercase', spacing: '0.1em', weight: 800 },
  retro: { display: "'Righteous', sans-serif", body: "'Montserrat', sans-serif", name: 'clamp(2rem, 9vw, 3.2rem)', h2: 'clamp(1.5rem, 6.5vw, 2.2rem)', ns: 0.58, transform: 'uppercase', spacing: '0.04em', weight: 400 },
  comic: { display: "'Bangers', cursive", body: "'Fredoka', sans-serif", name: 'clamp(2.4rem, 10vw, 3.8rem)', h2: 'clamp(1.8rem, 7.5vw, 2.6rem)', ns: 0.7, transform: 'none', spacing: '0.05em', weight: 400 },
  kids: { display: "'Fredoka', sans-serif", body: "'Fredoka', sans-serif", name: 'clamp(2.4rem, 10vw, 3.6rem)', h2: 'clamp(1.7rem, 7vw, 2.4rem)', ns: 0.62, transform: 'none', spacing: '0', weight: 700 },
  playful: { display: "'Pacifico', cursive", body: "'Fredoka', sans-serif", name: 'clamp(2.3rem, 9.5vw, 3.5rem)', h2: 'clamp(1.7rem, 7vw, 2.4rem)', ns: 0.7, transform: 'none', spacing: '0', weight: 400 },
  future: { display: "'Syne', sans-serif", body: "'Inter', sans-serif", name: 'clamp(2rem, 9vw, 3.3rem)', h2: 'clamp(1.5rem, 6.5vw, 2.2rem)', ns: 0.5, transform: 'uppercase', spacing: '0.02em', weight: 800 },
  mono: { display: "'Space Mono', monospace", body: "'Space Mono', monospace", name: 'clamp(1.7rem, 7.5vw, 2.7rem)', h2: 'clamp(1.3rem, 5.5vw, 1.9rem)', ns: 0.44, transform: 'uppercase', spacing: '0.04em', weight: 700 },
  synth: { display: "'Monoton', cursive", body: "'Montserrat', sans-serif", name: 'clamp(2rem, 9vw, 3.3rem)', h2: 'clamp(1.5rem, 6.5vw, 2.2rem)', ns: 0.52, transform: 'uppercase', spacing: '0.04em', weight: 400 },
  spooky: { display: "'Creepster', cursive", body: "'Lora', serif", name: 'clamp(2.6rem, 11vw, 4rem)', h2: 'clamp(1.9rem, 8vw, 2.7rem)', ns: 0.75, transform: 'none', spacing: '0.04em', weight: 400 }
};

/** Textos de la pantalla de apertura según el tipo de intro. */
export const INTRO_DEFAULTS = {
  envelope: { title: 'Tienes una invitación', hint: 'Toca el sobre para abrirlo' },
  curtain: { title: 'Estás invitado', hint: 'Toca para abrir el telón' },
  gift: { title: '¡Tienes una sorpresa!', hint: 'Toca el regalo para abrirlo' },
  seal: { title: 'Una invitación especial', hint: 'Toca el sello para entrar' },
  constellation: { title: 'Escrito en las estrellas', hint: 'Toca el cielo para unir las estrellas' },
  portal: { title: 'Se abre un portal', hint: 'Toca el portal para cruzar' },
  ticket: { title: 'Tu entrada VIP', hint: 'Toca para cortar tu entrada' },
  hologram: { title: 'Transmisión entrante', hint: 'Toca para proyectar la invitación' },
  terminal: { title: 'Acceso al sistema', hint: 'Toca ENTRAR cuando termine la carga' },
  scratch: { title: 'Tenemos un secreto', hint: 'Raspa la tarjeta con tu dedo' },
  vinyl: { title: 'Suena nuestra canción', hint: 'Toca el disco para ponerlo a girar' },
  polaroid: { title: 'Un momento para recordar', hint: 'Toca la cámara para tomar la foto' },
  scene: { title: 'Estás invitado', hint: 'Toca la imagen para entrar' },
  none: { title: '', hint: '' }
};

/* ------------------------------------------------------------------ */
/* Contenido por categoría (cada tema solo define lo que lo distingue) */
/* ------------------------------------------------------------------ */
const COMMON_LABELS = { logistics: 'Antes de venir', gallery: 'Momentos', itinerary: 'Programa', location: '¿Dónde es?' };

export const CATEGORY_DEFAULTS = {
  bodas: {
    labels: { ...COMMON_LABELS, logistics: 'Detalles de la boda', gallery: 'Nuestra historia', location: '¿Dónde será?' },
    message: 'Después de tanto camino juntos, queremos compartir contigo el día más especial. Tu presencia hará nuestra celebración inolvidable.',
    timeline: [[0, 'Ceremonia', 'Intercambio de votos y anillos.'], [75, 'Recepción y coctel', 'Brindis de bienvenida con música.'], [150, 'Cena de celebración', 'Menú especial servido a la mesa.'], [240, '¡A bailar!', 'Vals de los novios y pista abierta.']],
    music: ['Música en vivo durante el coctel', 'DJ y pista de baile'],
    games: ['Lanzamiento del ramo', 'Cabina de fotos'],
    dress: 'Formal / Elegante.',
    rules: ['Confirma tu asistencia con anticipación', 'Llega 15 minutos antes de la ceremonia'],
    gifts: 'Tu presencia es nuestro mejor regalo. Habrá un buzón de sobres si deseas obsequiarnos algo.',
    parking: 'Estacionamiento disponible en el lugar.'
  },
  aniversario: {
    labels: { ...COMMON_LABELS, logistics: 'Detalles', gallery: 'Recuerdos', location: '¿Dónde será?' },
    message: 'Los años pasan, pero el amor permanece. Acompáñanos a celebrar este aniversario rodeados de las personas que más queremos.',
    timeline: [[0, 'Recibimiento', 'Bienvenida con brindis.'], [60, 'Palabras de gratitud', 'Un momento para agradecer y recordar.'], [120, 'Cena familiar', 'Banquete servido para todos.'], [210, 'Baile y recuerdos', 'Video de recuerdos y música.']],
    music: ['Música para recordar', 'Baile abierto'],
    games: ['Video de recuerdos', 'Brindis familiar'],
    dress: 'Elegante.',
    rules: ['Confirma tu asistencia', 'Trae una anécdota para compartir'],
    gifts: 'Tu compañía es el mejor regalo.',
    parking: 'Estacionamiento disponible.'
  },
  quince: {
    labels: { ...COMMON_LABELS, logistics: 'Detalles de mi fiesta', gallery: 'Mis momentos', location: '¿Dónde será?' },
    message: 'Un sueño que se hace realidad: mis quince años. Quiero compartir esta noche mágica contigo.',
    timeline: [[0, 'Recibimiento', 'Bienvenida y fotos con la quinceañera.'], [60, 'Entrada y vals', 'Entrada triunfal y baile de honor.'], [120, 'Cena', 'Banquete para todos los invitados.'], [210, 'Baile sorpresa y pastel', 'Coreografía, brindis y corte del pastel.']],
    music: ['Vals de honor', 'DJ y hora loca'],
    games: ['Baile sorpresa', 'Cabina de fotos', 'Hora loca'],
    dress: 'Formal. Se reserva el color de la quinceañera.',
    rules: ['Confirma tu asistencia con anticipación', 'Puntualidad para el vals'],
    gifts: 'Tu presencia es mi mejor regalo.',
    parking: 'Estacionamiento disponible.'
  },
  familia: {
    labels: { ...COMMON_LABELS, logistics: 'Detalles', gallery: 'Momentos especiales', location: '¿Dónde es?' },
    message: 'Una ocasión muy especial para compartir en familia. Tu presencia hará este momento aún más bonito.',
    timeline: [[0, 'Bienvenida', 'Recibimiento con bebidas y bocaditos.'], [45, 'Momento principal', 'Ceremonia y actividades de la celebración.'], [105, 'Almuerzo', 'Comida servida para todos.'], [165, 'Brindis y pastel', 'Fotos, dulces y despedida.']],
    music: ['Música ambiental', 'Canciones para la familia'],
    games: ['Juegos para los invitados', 'Mesa de dulces', 'Fotos del recuerdo'],
    dress: 'Colores suaves y cómodos.',
    rules: ['Confirma tu asistencia', 'Avísanos si tienes alguna restricción alimentaria'],
    gifts: 'Habrá una mesa de regalos en la entrada.',
    parking: 'Estacionamiento disponible.'
  },
  infantil: {
    labels: { ...COMMON_LABELS, logistics: 'Detalles de la fiesta', gallery: 'Fotos divertidas', itinerary: 'Programa de juegos' },
    message: '¡Vamos a jugar, reír y comer mucho pastel! Te espero para celebrar mi cumpleaños. ¡No faltes!',
    timeline: [[0, 'Llegada y pintacaritas', 'Los invitados llegan y se divierten.'], [45, 'Juegos y animación', 'Show en vivo, concursos y premios.'], [105, 'Pastel y canción', '¡Cantamos el cumpleaños feliz!'], [135, 'Piñata y sorpresas', 'Piñata, dulces y bolsitas sorpresa.']],
    music: ['Música infantil', 'Show de animación'],
    games: ['Piñata', 'Pintacaritas', 'Juegos por equipos', 'Mesa de dulces'],
    dress: 'Ropa cómoda para jugar.',
    rules: ['Los niños deben venir acompañados de un adulto', 'Avísanos de cualquier alergia alimentaria'],
    gifts: 'Habrá mesa de regalos en la entrada.',
    parking: 'Estacionamiento disponible.'
  },
  cumpleanos: {
    labels: { ...COMMON_LABELS, logistics: 'Detalles de la fiesta', gallery: 'Recuerdos' },
    message: 'Quiero celebrar este nuevo año de vida contigo. Habrá buena música, comida y muchas sorpresas.',
    timeline: [[0, 'Bienvenida', 'Recibimiento con coctel.'], [60, 'Cena', 'Banquete para todos.'], [120, 'Pastel y brindis', 'Cantamos y brindamos juntos.'], [150, '¡A bailar!', 'Pista abierta hasta el amanecer.']],
    music: ['DJ en vivo', 'Música para bailar'],
    games: ['Cabina de fotos', 'Brindis sorpresa'],
    dress: 'Elegante casual.',
    rules: ['Confirma tu asistencia', 'Ven con muchas ganas de celebrar'],
    gifts: 'Tu compañía es el mejor regalo.',
    parking: 'Estacionamiento disponible.'
  },
  graduacion: {
    labels: { ...COMMON_LABELS, logistics: 'Protocolo', gallery: 'Recuerdos de la promoción', itinerary: 'Programa del acto' },
    message: 'Años de esfuerzo y sueños llegan a su meta. Queremos celebrar este logro contigo, porque nada habría sido posible sin tu apoyo.',
    timeline: [[0, 'Ingreso de la promoción', 'Desfile de graduandos.'], [60, 'Acto académico', 'Entrega de diplomas y juramento.'], [150, 'Cena de gala', 'Brindis de honor y cena.'], [240, '¡Fiesta de graduación!', 'Pista abierta y lanzamiento de birretes.']],
    music: ['Himno de la promoción', 'DJ y banda en vivo'],
    games: ['Video de recuerdos', 'Cabina de fotos', 'Lanzamiento de birretes'],
    dress: 'Formal. Los graduandos asisten con toga y birrete.',
    rules: ['Puntualidad estricta para el ingreso', 'Silencia tu celular durante el acto'],
    gifts: 'Buzón de sobres en la recepción.',
    parking: 'Estacionamiento disponible.'
  },
  tematica: {
    labels: { ...COMMON_LABELS, logistics: 'Lo que debes saber', gallery: 'Ambiente', itinerary: 'Programa de la noche' },
    message: 'Prepárate para una noche diferente. Ven con ganas de pasarla increíble y sigue la temática de la fiesta.',
    timeline: [[0, 'Bienvenida y coctel', 'Recibimiento con bebidas.'], [60, 'Show y concursos', 'Actividades y premios.'], [120, 'Cena o parrilla', 'Comida para todos.'], [180, 'Fiesta', 'Música y baile hasta tarde.']],
    music: ['DJ en vivo', 'Música de la temática'],
    games: ['Concurso de la mejor vestimenta', 'Cabina de fotos', 'Sorteos'],
    dress: 'Sigue la temática de la fiesta.',
    rules: ['Confirma tu asistencia', 'Puntualidad para no perderte nada'],
    gifts: '',
    parking: 'Estacionamiento disponible.'
  },
  festividades: {
    labels: { ...COMMON_LABELS, logistics: 'Detalles', gallery: 'Ambiente' },
    message: 'Una fecha para compartir con quienes más queremos. Te esperamos para celebrar juntos.',
    timeline: [[0, 'Recibimiento', 'Bienvenida con bebidas.'], [60, 'Cena', 'Banquete especial.'], [150, 'Brindis', 'Brindamos todos juntos.'], [180, 'Baile', 'Música y alegría.']],
    music: ['Música en vivo', 'DJ'],
    games: ['Sorteos', 'Cabina de fotos'],
    dress: 'Elegante casual.',
    rules: ['Confirma tu asistencia', 'Llega con buen ánimo'],
    gifts: '',
    parking: 'Estacionamiento disponible.'
  },
  corporativo: {
    labels: { logistics: 'Información del evento', gallery: 'Galería', itinerary: 'Agenda', location: 'Ubicación' },
    message: 'Nos complace invitarte a este evento. Tu participación es muy importante para nosotros.',
    timeline: [[0, 'Registro y acreditación', 'Recepción de invitados.'], [30, 'Presentación principal', 'Palabras de bienvenida y exposición.'], [90, 'Networking y coctel', 'Espacio para conectar con otros asistentes.'], [150, 'Cierre', 'Reconocimientos y despedida.']],
    music: ['Música ambiental'],
    games: ['Sorteos y reconocimientos'],
    dress: 'Formal de negocios.',
    rules: ['Presenta tu invitación digital en el ingreso', 'Confirma tu asistencia con anticipación'],
    gifts: '',
    parking: 'Estacionamiento disponible para invitados.'
  }
};

/* ------------------------------------------------------------------ */
/* Utilidades de formato                                               */
/* ------------------------------------------------------------------ */
const pad = (n) => String(n).padStart(2, '0');

export function fmtTime(base, offsetMinutes = 0) {
  const d = new Date(base.getTime() + offsetMinutes * 60000);
  return `${pad(d.getHours())}:${pad(d.getMinutes())} hrs`;
}

export function fmtDate(iso) {
  const d = new Date(iso);
  const month = d.toLocaleDateString('es-ES', { month: 'long' });
  return `${d.getDate()} · ${month.charAt(0).toUpperCase()}${month.slice(1)} · ${d.getFullYear()}`;
}

export function fmtShort(iso) {
  const d = new Date(iso);
  return `${pad(d.getDate())} · ${pad(d.getMonth() + 1)} · ${d.getFullYear()}`;
}

const mapsUrl = (q) => `https://maps.google.com/?q=${encodeURIComponent(q)}`;
const makeHashtag = (name) => `#${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '')}`;

function buildContent(category, c) {
  const d = CATEGORY_DEFAULTS[category] ?? CATEGORY_DEFAULTS.tematica;
  const base = new Date(c.date);

  const locations = [
    { name: c.place, address: c.addr, time: fmtTime(base, 0), mapsUrl: mapsUrl(`${c.place} ${c.addr}`) }
  ];
  if (c.place2) {
    locations.push({
      name: c.place2,
      address: c.addr2 ?? '',
      time: fmtTime(base, c.offset2 ?? 240),
      mapsUrl: mapsUrl(`${c.place2} ${c.addr2 ?? ''}`)
    });
  }

  return {
    kicker: c.kicker,
    name: c.name,
    sub: c.sub ?? '',
    date: c.date,
    message: c.message ?? d.message,
    labels: { ...d.labels, ...c.labels },
    locations,
    timeline: (c.timeline ?? d.timeline).map(([m, activity, description]) => ({
      time: fmtTime(base, m),
      activity,
      description
    })),
    music: c.music ?? d.music,
    games: c.games ?? d.games,
    honorees: c.honorees ?? [],
    age: c.age ?? null,
    gallery: c.gallery ?? [],
    logistics: {
      dress: c.dress ?? d.dress,
      rules: c.rules ?? d.rules,
      gifts: c.gifts ?? d.gifts,
      parking: c.parking ?? d.parking,
      hashtag: c.hashtag ?? makeHashtag(c.name)
    },
    rsvp: c.rsvp ?? { whatsapp: '', message: `¡Hola! Confirmo mi asistencia a ${c.name}.` }
  };
}

/**
 * Define un tema completo de forma compacta.
 *  palette: { mode:'light'|'dark', bg, ink, accent, accent2, onAccent? }
 *  look:    { font, motif, colors?, icon, intro, transition, card, frame, introTitle? }
 *  content: { kicker, name, sub?, date, place, addr, message?, ... } (el resto sale de la categoría)
 */
export function theme(slug, category, title, description, palette, look, content, extra = {}) {
  const l = {
    font: 'serif',
    motif: 'confetti',
    icon: 'Sparkles',
    intro: 'envelope',
    transition: 'rise',
    card: 'glass',
    frame: 'none',
    ...look
  };
  l.colors = look.colors ?? [palette.accent, palette.accent2, palette.ink];
  const defaults = INTRO_DEFAULTS[l.intro] ?? INTRO_DEFAULTS.envelope;

  return {
    slug,
    category,
    title,
    description,
    palette: { mode: 'light', ...palette },
    look: l,
    intro: {
      type: l.intro,
      title: look.introTitle ?? defaults.title,
      hint: look.introHint ?? defaults.hint,
      // Datos opcionales de algunas aperturas: forma de la constelación y texto secreto de "raspa y descubre"
      shape: look.introShape ?? 'heart',
      secret: look.introSecret ?? ''
    },
    content: buildContent(category, content),
    music: extra.music ?? '',
    // Plan al que pertenece el diseño (basica | interactiva | premium): define su precio en el panel
    plan: extra.plan ?? null
  };
}

/** Variables CSS que el motor aplica en la raíz según la paleta y la tipografía del tema. */
export function buildVars(t) {
  const p = t.palette;
  const f = FONTS[t.look.font] ?? FONTS.serif;
  const dark = p.mode === 'dark';
  return {
    '--e-bg': p.bg,
    '--e-bg-solid': p.base ?? (dark ? '#0a0b1a' : '#ffffff'),
    '--e-ink': p.ink,
    '--e-accent': p.accent,
    '--e-accent2': p.accent2,
    '--e-on': p.onAccent ?? (dark ? '#14110a' : '#ffffff'),
    '--e-surface': dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.78)',
    '--e-paper': dark ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.66)',
    '--e-solid': dark ? 'rgba(0,0,0,0.42)' : '#ffffff',
    '--e-display': f.display,
    '--e-body': f.body,
    '--e-name': f.name,
    '--e-h2': f.h2,
    '--e-transform': f.transform,
    '--e-spacing': f.spacing,
    '--e-weight': f.weight
  };
}
