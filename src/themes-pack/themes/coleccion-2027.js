import { theme as T } from '../engine/defaults';

/**
 * Colección 2027: diseños nuevos con ilustraciones propias (look.scene) inspiradas en las
 * referencias de la carpeta imagenes/ (arcos de flores, puertas de jardín, moño gigante,
 * arcos de globos, árbol navideño, chimenea, brindis de Año Nuevo...).
 *
 * El último parámetro { plan } indica a qué plan pertenece cada diseño (basica | interactiva | premium):
 * si un cliente con un plan menor lo elige, el panel le muestra el precio en rojo y le avisa.
 */
const B = { plan: 'basica' };
const I = { plan: 'interactiva' };
const P = { plan: 'premium' };

/* ------------------------------- Bodas ------------------------------- */
export const BODAS_2027 = [
  T('boda-arco-floral', 'bodas', 'Boda · Arco de Flores',
    'Un aro dorado cubierto de rosas, eucalipto y pampas. Al tocarlo, entras a la invitación a través del arco.',
    { mode: 'light', bg: 'linear-gradient(175deg,#fbf7f0 0%,#f3ebdf 60%,#eadcc8 100%)', ink: '#3b2f2a', accent: '#a8714f', accent2: '#7f9474' },
    { font: 'script', motif: 'petals', colors: ['#e8c4b8', '#f4e3d7', '#b9c7a5'], icon: 'Heart', intro: 'scene', corners: 'flowers-lace', scene: 'floral-arch',
      sceneColors: ['#e7b8a8', '#f3dcc8', '#7f9474', '#c9a45c', '#fffaf3'], transition: 'rise', card: 'paper', frame: 'none', introTitle: 'Nos casamos' },
    { kicker: 'Nos casamos', name: 'Daniela & Sebastián', sub: 'Bajo un arco de flores, para siempre', date: '2027-09-18T16:30:00', place: 'Jardín Las Acacias', addr: 'Mallasa, La Paz', place2: 'Salón Los Jazmines', addr2: 'Mallasa, La Paz', offset2: 90 },
    B),

  T('boda-puertas-jardin', 'bodas', 'Boda · Puertas al Jardín',
    'Dos puertas blancas de jardín se abren ante tus invitados y los llevan a tu boda al aire libre.',
    { mode: 'light', bg: 'linear-gradient(180deg,#f4f7f1 0%,#e6eee2 55%,#dfe7d6 100%)', ink: '#2e3a2c', accent: '#5f7a56', accent2: '#b5875a' },
    { font: 'elegant', motif: 'leaves', colors: ['#9db38f', '#c8d6b9', '#f1e7d6'], icon: 'Leaf', intro: 'scene', corners: 'flowers', scene: 'garden-doors',
      sceneColors: ['#f6f1ea', '#e9c9c0', '#6f8a62', '#c9a45c', '#fffdf8'], transition: 'blur', card: 'glass', frame: 'none', introTitle: 'Bienvenidos a nuestra boda', introHint: 'Toca las puertas para abrirlas' },
    { kicker: 'Con la bendición de Dios', name: 'Valentina & Joaquín', sub: 'Abrimos las puertas a nuestra nueva vida', date: '2027-11-06T15:00:00', place: 'Hacienda El Paraíso', addr: 'Tiquipaya, Cochabamba' },
    I)
];

/* ------------------------------ 15 Años ------------------------------ */
export const QUINCE_2027 = [
  T('quince-mono-rosa', 'quince', '15 Años · Moño Rosa',
    'Un moño gigante entre cortinas rosadas y columnas de flores, como el arco de tu salón.',
    { mode: 'light', bg: 'linear-gradient(180deg,#fff5f7 0%,#fde4ea 55%,#f8d3dd 100%)', ink: '#4a2033', accent: '#c94b74', accent2: '#b8913f' },
    { font: 'script', motif: 'petals', colors: ['#f7b6c8', '#ffffff', '#f3d27a'], icon: 'Crown', intro: 'scene', corners: 'flowers-lace', scene: 'bow-drape',
      sceneColors: ['#f2b5c4', '#fde3ea', '#7d9474', '#d4af6a', '#ffffff'], transition: 'rise', card: 'glass', frame: 'none', introTitle: 'Mis XV años' },
    { kicker: 'Mis XV años', name: 'Isabella', sub: 'Un sueño envuelto en rosa', date: '2027-08-14T20:00:00', place: 'Salón Versalles', addr: 'Calacoto, La Paz' },
    B),

  T('quince-jardin-lila', 'quince', '15 Años · Jardín Lila',
    'Noche lila con un arco de flores lavanda y pétalos que flotan por toda la invitación.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 20%,#4a2a6e 0%,#2a1540 55%,#160a24 100%)', base: '#2a1540', ink: '#f8efff', accent: '#e6b8ff', accent2: '#f3d27a' },
    { font: 'dancing', motif: 'petals', colors: ['#c9a4f5', '#f2c6e6', '#ffffff'], icon: 'Flower2', intro: 'scene', corners: 'flowers', scene: 'floral-arch',
      sceneColors: ['#c69cf0', '#f3c9e8', '#6f8f74', '#e7c779', '#fff6ff'], transition: 'blur', card: 'glass', frame: 'glow', introTitle: 'Mis quince' },
    { kicker: 'Mis quince', name: 'Camila Sofía', sub: 'Florecer es mi destino', date: '2027-06-26T20:30:00', place: 'Salón Jardín Real', addr: 'Equipetrol, Santa Cruz' },
    B),

  T('quince-globos-esmeralda', 'quince', '15 Años · Esmeralda y Oro',
    'Arco de globos verde esmeralda, blanco y dorado alrededor de un aro de luz. Elegante y moderno.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#062b22 0%,#0b3d30 55%,#04201a 100%)', base: '#062b22', ink: '#f6f1e4', accent: '#e6c56f', accent2: '#9fd8c0' },
    { font: 'elegant', motif: 'gold', colors: ['#e6c56f', '#ffffff', '#2f8a6a'], icon: 'Gem', intro: 'scene', corners: 'lace', scene: 'balloon-arch',
      sceneColors: ['#1f7a5c', '#f4efe4', '#145a43', '#d9b45f', '#ffffff'], transition: 'zoom', card: 'glass', frame: 'corners', introTitle: 'Mis 15 años' },
    { kicker: 'Mis 15 años', name: 'Valeria', sub: 'Una noche de brillo y elegancia', date: '2027-09-04T20:00:00', place: 'Salón Emerald', addr: 'Av. Arce, La Paz' },
    I),

  T('quince-rosa-oro', 'quince', '15 Años · Rosa y Oro',
    'Globos dorados y rosados con un sobre que se abre. Cálida, brillante y llena de detalles.',
    { mode: 'light', bg: 'radial-gradient(ellipse at 50% 30%,#fff1e6 0%,#fbd9c8 60%,#f2bfae 100%)', ink: '#4b2423', accent: '#b8476b', accent2: '#b5832f' },
    { font: 'script', motif: 'gold', colors: ['#e8b86a', '#f6c6cf', '#ffffff'], icon: 'Sparkles', intro: 'envelope', corners: 'flowers-lace', scene: 'balloon-arch',
      sceneColors: ['#e8b86a', '#f6c6cf', '#9b6b4a', '#d6a34a', '#fff7ef'], transition: 'rise', card: 'paper', frame: 'double' },
    { kicker: 'Mis XV', name: 'Samara', sub: 'Brillando como nunca', date: '2027-10-16T20:00:00', place: 'Club de Tenis La Paz', addr: 'Sopocachi, La Paz' },
    I)
];

/* ----------------------------- Cumpleaños ----------------------------- */
export const CUMPLE_2027 = [
  T('cumple-pastel-confeti', 'cumpleanos', 'Cumpleaños · Pastel y Confeti',
    'Un regalo que se abre con confeti y un pastel de tres pisos con velitas encendidas.',
    { mode: 'light', bg: 'linear-gradient(170deg,#fff8ef 0%,#ffeadb 60%,#ffd9cf 100%)', ink: '#3a2430', accent: '#d9475f', accent2: '#1f9b8d' },
    { font: 'playful', motif: 'confetti', colors: ['#e85d75', '#2bb3a3', '#ffc145', '#7a6cf0'], icon: 'Cake', intro: 'gift', corners: 'bunting', scene: 'cake',
      sceneColors: ['#e85d75', '#ffd1dc', '#7a6cf0', '#ffc145', '#fffaf3'], transition: 'drop', card: 'solid', frame: 'none' },
    { age: 30, kicker: 'Celebremos juntos', name: 'Andrea 30', sub: 'Más años, más fiesta', date: '2027-05-08T19:00:00', place: 'Terraza Sky', addr: 'Av. Busch, Santa Cruz' },
    B),

  T('cumple-globos-dorados', 'cumpleanos', 'Cumpleaños · Globos Dorados',
    'Negro y dorado con un arco de globos metálicos. Ideal para 30, 40, 50 o más.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 0%,#2b2418 0%,#12100c 60%,#060504 100%)', base: '#12100c', ink: '#fbf3df', accent: '#e2bf6b', accent2: '#f1e3bf' },
    { font: 'deco', motif: 'gold', colors: ['#e2bf6b', '#ffffff', '#b8b8b8'], icon: 'PartyPopper', intro: 'scene', corners: 'bunting', scene: 'balloon-arch',
      sceneColors: ['#d8b25a', '#f4ecdc', '#3a3326', '#e8c877', '#cfd3d8'], transition: 'zoom', card: 'glass', frame: 'double', introTitle: 'Estás invitado' },
    { age: 40, kicker: 'Mis 40 con estilo', name: 'Roberto', sub: 'Brindemos por la vida', date: '2027-07-10T20:30:00', place: 'Hotel Torre Azul', addr: 'Zona Sur, La Paz' },
    B),

  T('cumple-brindis', 'cumpleanos', 'Cumpleaños · Noche de Brindis',
    'Copas que brindan bajo fuegos artificiales. Tonos vino y oro para una noche elegante.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#1c0a14 0%,#3a1024 55%,#14060c 100%)', base: '#24091a', ink: '#fdeef2', accent: '#f2b65a', accent2: '#ff7aa2' },
    { font: 'serif', motif: 'gold', colors: ['#f2b65a', '#ff7aa2', '#ffffff'], icon: 'Wine', intro: 'seal', scene: 'champagne',
      sceneColors: ['#ff7aa2', '#ffd28a', '#3a1024', '#f2c46a', '#fff6f0'], transition: 'blur', card: 'glass', frame: 'glow' },
    { age: 50, kicker: 'Cumpleaños de', name: 'Lucía 50', sub: 'Medio siglo brindando por la vida', date: '2027-03-27T20:00:00', place: 'Restaurante La Suite', addr: 'Sopocachi, La Paz' },
    I)
];

/* ------------------------------ Infantil ------------------------------ */
export const INFANTIL_2027 = [
  T('infantil-globos-al-cielo', 'infantil', 'Infantil · Globos al Cielo',
    'Globos aerostáticos que flotan entre nubes. Tierna y alegre para primeros añitos.',
    { mode: 'light', bg: 'linear-gradient(180deg,#e9f6ff 0%,#d6eefe 55%,#fdf2e3 100%)', ink: '#213a5c', accent: '#e8603f', accent2: '#2f9e8f' },
    { font: 'kids', motif: 'clouds', colors: ['#ffffff'], icon: 'Cloud', intro: 'scene', corners: 'bunting', scene: 'hot-air',
      sceneColors: ['#ff7a59', '#ffd166', '#213a5c', '#3fb5a3', '#ffffff'], transition: 'rise', card: 'solid', frame: 'none', introTitle: '¡Vamos a volar!' },
    { age: 1, kicker: '¡Mi primer añito!', name: 'Thiago', sub: 'Ven a volar alto conmigo', date: '2027-04-24T15:00:00', place: 'Salón Pequeños Gigantes', addr: 'Achumani, La Paz' },
    B),

  T('infantil-arcoiris', 'infantil', 'Infantil · Arcoíris Feliz',
    'Un arcoíris pastel entre nubes con estrellitas. Abre como un regalo sorpresa.',
    { mode: 'light', bg: 'linear-gradient(180deg,#fff9f2 0%,#fef0f5 55%,#eef6ff 100%)', ink: '#4a3361', accent: '#e8678a', accent2: '#3b9fe0' },
    { font: 'playful', motif: 'confetti', colors: ['#ff8fab', '#8fd3ff', '#9ee6b8', '#ffd166'], icon: 'Rainbow', intro: 'gift', corners: 'bunting', scene: 'rainbow',
      sceneColors: ['#ff8fab', '#8fd3ff', '#9ee6b8', '#ffd166', '#ffffff'], transition: 'drop', card: 'solid', frame: 'none' },
    { age: 5, kicker: '¡Estás invitado!', name: 'Emma cumple 5', sub: 'Un día lleno de colores', date: '2027-02-20T16:00:00', place: 'Parque Kids Fun', addr: 'Urbarí, Santa Cruz' },
    B),

  T('infantil-pastel', 'infantil', 'Infantil · Pastel de Fiesta',
    'Pastel de tres pisos con velitas que titilan, globos que suben y confeti al abrir.',
    { mode: 'light', bg: 'linear-gradient(170deg,#f2fffa 0%,#dff7ef 55%,#fff1f6 100%)', ink: '#23443d', accent: '#e6577e', accent2: '#16968f' },
    { font: 'kids', motif: 'balloons', colors: ['#ff6f91', '#20b2aa', '#ffd166', '#7e6bff'], icon: 'Cake', intro: 'gift', corners: 'bunting', scene: 'cake',
      sceneColors: ['#ff6f91', '#c9f3e6', '#7e6bff', '#ffd166', '#ffffff'], transition: 'zoom', card: 'solid', frame: 'none' },
    { age: 7, kicker: '¡Celebra conmigo!', name: 'Matías 7', sub: 'Habrá pastel, juegos y sorpresas', date: '2027-06-05T15:30:00', place: 'Casa de Eventos Pin Pon', addr: 'Calacoto, La Paz' },
    I),

  T('infantil-circo', 'infantil', 'Infantil · Gran Circo',
    'Una carpa de circo con banderines y una entrada que se corta para pasar a la función.',
    { mode: 'light', bg: 'radial-gradient(ellipse at 50% 20%,#fff4d6 0%,#ffe1a8 60%,#ffc46b 100%)', ink: '#4a1f1a', accent: '#d62839', accent2: '#1d6fc0' },
    { font: 'comic', motif: 'confetti', colors: ['#e63946', '#1d7fd1', '#ffd166'], icon: 'Ticket', intro: 'ticket', scene: 'circus',
      sceneColors: ['#e63946', '#1d7fd1', '#4a1f1a', '#ffbe0b', '#fffaf0'], transition: 'slide', card: 'solid', frame: 'none', introTitle: '¡Pasen y vean!' },
    { age: 4, kicker: 'El gran show de', name: 'Santiago 4', sub: '¡La función más divertida!', date: '2027-08-21T15:00:00', place: 'Salón Circo Mágico', addr: 'Miraflores, La Paz' },
    I),

  T('infantil-fiesta-globos', 'infantil', 'Infantil · Fiesta de Globos',
    'Arco de globos de colores sobre azul noche, regalo sorpresa y globos que suben por toda la pantalla.',
    { mode: 'dark', bg: 'linear-gradient(180deg,#1f2a6b 0%,#2f3d9a 55%,#4a57c9 100%)', base: '#1f2a6b', ink: '#ffffff', accent: '#ffd166', accent2: '#ff6f91', onAccent: '#1f2a6b' },
    { font: 'kids', motif: 'balloons', colors: ['#ff6f91', '#7ee0ff', '#ffd166', '#9b8cff'], icon: 'PartyPopper', intro: 'gift', corners: 'bunting', scene: 'balloon-arch',
      sceneColors: ['#ff6f91', '#7ee0ff', '#2a3a8a', '#ffd166', '#ffffff'], transition: 'zoom', card: 'glass', frame: 'none' },
    { age: 6, kicker: '¡Es mi cumple!', name: 'Luciana 6', sub: 'Globos, música y mucha diversión', date: '2027-10-09T16:00:00', place: 'Salón Burbujas', addr: 'Equipetrol, Santa Cruz' },
    P)
];

/* -------------------------- Bautizo y Baby Shower -------------------------- */
export const BEBE_2027 = [
  T('bautizo-flores-blancas', 'familia', 'Bautizo · Flores Blancas',
    'Un ramo de flores blancas con lazo dorado, tonos salvia y un sobre que se abre con suavidad.',
    { mode: 'light', bg: 'linear-gradient(180deg,#fbfaf7 0%,#f1efe8 60%,#e7ece4 100%)', ink: '#2f3a37', accent: '#6f8c80', accent2: '#b08d48' },
    { font: 'script', motif: 'petals', colors: ['#ffffff', '#e8efe9', '#f4e7c9'], icon: 'Bird', intro: 'envelope', corners: 'flowers', scene: 'bouquet',
      sceneColors: ['#f2cfc8', '#f7ead9', '#7f9a8e', '#c9a45c', '#ffffff'], transition: 'fade', card: 'paper', frame: 'corners' },
    { kicker: 'Mi bautizo', name: 'Gabriel', sub: 'Hoy recibo la luz de Dios', date: '2027-03-13T10:30:00', place: 'Parroquia San Miguel', addr: 'Calacoto, La Paz', place2: 'Salón Los Olivos', addr2: 'Achumani, La Paz', offset2: 120 },
    B),

  T('baby-nubes-arcoiris', 'familia', 'Baby Shower · Nubes y Arcoíris',
    'Arcoíris pastel con nubes que flotan y un corazón que late. Dulce y luminosa.',
    { mode: 'light', bg: 'linear-gradient(180deg,#f6f3ff 0%,#eef7ff 55%,#fff5f8 100%)', ink: '#3f3a66', accent: '#7f6fe8', accent2: '#e88aa6' },
    { font: 'playful', motif: 'clouds', colors: ['#ffffff'], icon: 'Cloud', intro: 'scene', scene: 'rainbow',
      sceneColors: ['#ffb3c7', '#bfe3ff', '#c7f0d8', '#ffe08a', '#ffffff'], transition: 'rise', card: 'glass', frame: 'none', introTitle: 'Un bebé viene en camino' },
    { kicker: 'Baby shower de', name: 'Bebé Mía', sub: 'Llega un pedacito de cielo', date: '2027-05-15T15:30:00', place: 'Salón Algodón', addr: 'Sopocachi, La Paz' },
    B),

  T('baby-globo-viajero', 'familia', 'Baby Shower · Pequeño Viajero',
    'Globos aerostáticos en tonos arena y menta para un bebé aventurero. Letra a mano y papel.',
    { mode: 'light', bg: 'linear-gradient(180deg,#fdf8f0 0%,#f3ead9 55%,#e6efe9 100%)', ink: '#3c3428', accent: '#4f8f80', accent2: '#c98a5a' },
    { font: 'hand', motif: 'clouds', colors: ['#ffffff'], icon: 'Baby', intro: 'scene', scene: 'hot-air',
      sceneColors: ['#a9d3c9', '#f6d9a8', '#5c6b63', '#e3a87a', '#ffffff'], transition: 'blur', card: 'paper', frame: 'none', introTitle: 'Un pequeño aventurero' },
    { kicker: 'Baby shower', name: 'Bebé Lucas', sub: 'Un pequeño aventurero está por llegar', date: '2027-07-03T16:00:00', place: 'Jardín La Casona', addr: 'Tiquipaya, Cochabamba' },
    I)
];

/* ----------------------------- Graduación ----------------------------- */
export const GRADUACION_2027 = [
  T('grad-laureles', 'graduacion', 'Graduación · Laureles de Oro',
    'Corona de laureles dorados, birrete con borla que se mece y diploma. Azul noche y oro.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 10%,#1d2b55 0%,#0d1430 60%,#060a1a 100%)', base: '#0d1430', ink: '#f3efe2', accent: '#e4c46e', accent2: '#9fb6ff' },
    { font: 'elegant', motif: 'gold', colors: ['#e4c46e', '#ffffff'], icon: 'GraduationCap', intro: 'scene', scene: 'laurel',
      sceneColors: ['#9b2335', '#f3efe2', '#2a3a78', '#e4c46e', '#fffaf0'], transition: 'rise', card: 'glass', frame: 'double', introTitle: '¡Lo logramos!' },
    { kicker: 'Ceremonia de graduación', name: 'Promoción 2027', sub: 'El esfuerzo de hoy, el éxito de mañana', date: '2027-11-26T18:00:00', place: 'Paraninfo Universitario', addr: 'Av. Villazón, La Paz' },
    B),

  T('grad-nueva-etapa', 'graduacion', 'Graduación · Nueva Etapa',
    'La ciudad iluminada de noche: tu nueva etapa empieza aquí. Moderna y sobria.',
    { mode: 'dark', bg: 'linear-gradient(180deg,#04121c 0%,#0a2a3a 60%,#123c4a 100%)', base: '#0a2a3a', ink: '#eaf7f7', accent: '#ffcf5a', accent2: '#5ee0d0' },
    { font: 'modern', motif: 'stars', colors: ['#ffffff', '#ffcf5a'], icon: 'Rocket', intro: 'seal', scene: 'skyline',
      sceneColors: ['#5ee0d0', '#ffcf5a', '#06202c', '#ffd56b', '#fff6d8'], transition: 'slide', card: 'glass', frame: 'none' },
    { kicker: 'Me gradúo', name: 'Ing. Daniel Rojas', sub: 'Una nueva etapa empieza hoy', date: '2027-12-10T19:00:00', place: 'Hotel Camino Real', addr: 'Calacoto, La Paz' },
    B),

  T('grad-brindis-gala', 'graduacion', 'Graduación · Brindis de Gala',
    'Telón que se abre, copas que brindan y fuegos artificiales en negro y dorado.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#0b0b0b 0%,#1a1712 60%,#0b0b0b 100%)', base: '#111111', ink: '#f7f1e1', accent: '#d8b25a', accent2: '#ffffff' },
    { font: 'deco', motif: 'gold', colors: ['#d8b25a', '#ffffff'], icon: 'Trophy', intro: 'curtain', scene: 'champagne',
      sceneColors: ['#d8b25a', '#ffffff', '#1a1712', '#e9c873', '#fffdf5'], transition: 'zoom', card: 'glass', frame: 'corners' },
    { kicker: 'Fiesta de promoción', name: 'Promo 2027', sub: 'Brindemos por lo que viene', date: '2027-12-04T21:00:00', place: 'Salón Real', addr: 'Equipetrol, Santa Cruz' },
    I)
];

/* ------------------------ Navidad y Año Nuevo ------------------------ */
const NAVIDAD_MSG = 'Esta Navidad queremos compartir la mesa, los abrazos y la alegría contigo. Tu compañía es nuestro mejor regalo.';
const NAVIDAD_TIMELINE = [[0, 'Bienvenida', 'Ponche caliente y villancicos.'], [60, 'Cena navideña', 'Picana y postres para todos.'], [180, 'Brindis de medianoche', 'Abrazos y buenos deseos.'], [210, 'Intercambio de regalos', 'Sorpresas para grandes y chicos.']];

export const NAVIDAD_2027 = [
  T('navidad-arbol-esmeralda', 'festividades', 'Navidad · Árbol Esmeralda',
    'Un árbol de Navidad con luces que titilan, esferas rojas y doradas y regalos al pie. Verde esmeralda y oro.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 20%,#0f4a3a 0%,#073227 55%,#03190f 100%)', base: '#073227', ink: '#fbf5e6', accent: '#e7c46a', accent2: '#ffffff' },
    { font: 'script', motif: 'snow', colors: ['#ffffff'], icon: 'TreePine', intro: 'scene', scene: 'xmas-tree',
      sceneColors: ['#c62f3c', '#ffffff', '#0e5a43', '#e7c46a', '#fff3c4'], transition: 'rise', card: 'glass', frame: 'double', introTitle: '¡Feliz Navidad!' },
    { kicker: 'Cena de Navidad', name: 'Familia Mendoza', sub: 'Que la luz de la Navidad nos reúna', date: '2027-12-24T20:00:00', place: 'Casa de la familia', addr: 'Av. Ecuador, Sopocachi', message: NAVIDAD_MSG, timeline: NAVIDAD_TIMELINE, dress: 'Toque rojo, verde o dorado.' },
    B),

  T('navidad-chimenea', 'festividades', 'Navidad · Junto a la Chimenea',
    'Chimenea encendida con calcetines, coronas de esferas y luces cálidas. Navidad en familia.',
    { mode: 'light', bg: 'linear-gradient(180deg,#fbf3e8 0%,#f1e2cd 60%,#e8d3b8 100%)', ink: '#3b2418', accent: '#a8232c', accent2: '#2f6b4a' },
    { font: 'dancing', motif: 'snow', colors: ['#ffffff', '#f3e3c8'], icon: 'Gift', intro: 'envelope', scene: 'fireplace',
      sceneColors: ['#c0303a', '#ffcf5a', '#2f6b4a', '#e2b34f', '#fffaf1'], transition: 'fade', card: 'paper', frame: 'corners' },
    { kicker: 'Navidad en familia', name: 'Familia Quispe', sub: 'Calor de hogar, abrazos y chocolate', date: '2027-12-24T19:30:00', place: 'Casa Quispe', addr: 'Zona Norte, Cochabamba', message: NAVIDAD_MSG, timeline: NAVIDAD_TIMELINE, dress: 'Ropa cómoda y un suéter navideño.' },
    B),

  T('navidad-rojo-dorado', 'festividades', 'Navidad · Rojo y Dorado',
    'Árbol dorado sobre rojo profundo, un regalo que se abre y destellos por toda la pantalla.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 15%,#7a1420 0%,#4a0a12 60%,#22050a 100%)', base: '#4a0a12', ink: '#fff3e6', accent: '#f1c86a', accent2: '#7fd1a4' },
    { font: 'elegant', motif: 'gold', colors: ['#f1c86a', '#ffffff'], icon: 'Gift', intro: 'gift', scene: 'xmas-tree',
      sceneColors: ['#f1c86a', '#ffffff', '#1f6b45', '#f6d47c', '#fff6d0'], transition: 'zoom', card: 'glass', frame: 'glow' },
    { kicker: 'Brindis navideño', name: 'Amigos de siempre', sub: 'Una noche roja, dorada y llena de alegría', date: '2027-12-20T20:30:00', place: 'Salón Imperial', addr: 'Av. 6 de Agosto, La Paz', message: NAVIDAD_MSG, timeline: NAVIDAD_TIMELINE, dress: 'Elegante, con un toque rojo o dorado.' },
    I),

  T('ano-nuevo-brindis', 'festividades', 'Año Nuevo · Brindis de Medianoche',
    'Copas que brindan, burbujas y fuegos artificiales dorados para despedir el año.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 0%,#232323 0%,#0c0c0f 60%,#050507 100%)', base: '#0c0c0f', ink: '#f8f2e2', accent: '#e5c06b', accent2: '#c0c7d1' },
    { font: 'deco', motif: 'gold', colors: ['#e5c06b', '#c0c7d1', '#ffffff'], icon: 'Sparkles', intro: 'scene', scene: 'champagne',
      sceneColors: ['#e5c06b', '#c0c7d1', '#1d1d22', '#f1d27a', '#ffffff'], transition: 'blur', card: 'glass', frame: 'corners', introTitle: 'Fiesta de Año Nuevo', introHint: 'Toca para brindar' },
    { kicker: 'Fiesta de Año Nuevo', name: '¡Hola 2028!', sub: 'Despidamos el año brindando juntos', date: '2027-12-31T21:30:00', place: 'Terraza Panorámica', addr: 'Torre Ketal, La Paz',
      message: 'Cerremos el año como se merece: con música, brindis y las mejores personas. ¡Te esperamos para recibir juntos el 2028!',
      timeline: [[0, 'Recepción', 'Coctel de bienvenida.'], [90, 'Cena de gala', 'Menú especial de fin de año.'], [150, 'Cuenta regresiva', 'Doce uvas y brindis a medianoche.'], [180, '¡Fiesta!', 'DJ y pista abierta hasta el amanecer.']],
      dress: 'Elegante. Dorado, plateado o negro.' },
    I),

  T('navidad-arco-magico', 'festividades', 'Navidad · Arco Mágico',
    'Arco de globos rojo, blanco, verde y dorado; la cámara entra por el arco a tu invitación.',
    { mode: 'dark', bg: 'linear-gradient(175deg,#0a2a1f 0%,#123a2b 55%,#2b0c10 100%)', base: '#0e2e22', ink: '#fff6ea', accent: '#ff8a8a', accent2: '#f2cf74' },
    { font: 'script', motif: 'snow', colors: ['#ffffff'], icon: 'Star', intro: 'scene', scene: 'balloon-arch',
      sceneColors: ['#c62f3c', '#ffffff', '#0f5a40', '#e8c56a', '#d9dde3'], transition: 'zoom', card: 'glass', frame: 'glow', introTitle: 'Noche mágica' },
    { kicker: 'Posada navideña', name: 'Familia Vargas', sub: 'Celebremos juntos la noche más mágica', date: '2027-12-23T19:00:00', place: 'Salón Navidad Andina', addr: 'Av. Busch, Miraflores', message: NAVIDAD_MSG, timeline: NAVIDAD_TIMELINE, dress: 'Rojo, verde o blanco.' },
    P)
];

/* ----------------------------- Corporativo ----------------------------- */
export const CORPORATIVO_2027 = [
  T('corp-ciudad-noche', 'corporativo', 'Corporativo · Ciudad de Noche',
    'Edificios iluminados y luces que titilan: ideal para foros, aniversarios y lanzamientos.',
    { mode: 'dark', bg: 'linear-gradient(180deg,#050a18 0%,#0c1a36 60%,#132552 100%)', base: '#0a1530', ink: '#eef3ff', accent: '#6ea0ff', accent2: '#ffcf5a' },
    { font: 'modern', motif: 'stars', colors: ['#ffffff', '#ffcf5a'], icon: 'Building2', intro: 'seal', scene: 'skyline',
      sceneColors: ['#4f8bff', '#ffcf5a', '#0a1736', '#ffd56b', '#eaf1ff'], transition: 'slide', card: 'glass', frame: 'none' },
    { kicker: 'Te invitamos a', name: 'Foro Empresarial 2027', sub: 'Ideas que mueven ciudades', date: '2027-08-19T09:00:00', place: 'Hotel Radisson', addr: 'Av. Arce, La Paz' },
    B),

  T('corp-seminario', 'corporativo', 'Corporativo · Seminario Claro',
    'Blanco, azul y líneas limpias. Clara y profesional para seminarios y capacitaciones.',
    { mode: 'light', bg: 'linear-gradient(180deg,#ffffff 0%,#eef3f9 100%)', ink: '#16233a', accent: '#1f6feb', accent2: '#0f9e88' },
    { font: 'modern', motif: 'lines', colors: ['#1f6feb', '#12b39a'], icon: 'Presentation', intro: 'seal', scene: 'skyline',
      sceneColors: ['#1f6feb', '#12b39a', '#c9d4e5', '#1f6feb', '#ffffff'], transition: 'fade', card: 'outline', frame: 'none' },
    { kicker: 'Seminario', name: 'Innovación Digital', sub: 'Aprende de quienes ya lo lograron', date: '2027-06-16T08:30:00', place: 'Auditorio Central', addr: 'Equipetrol, Santa Cruz' },
    B),

  T('corp-premiacion', 'corporativo', 'Corporativo · Noche de Premiación',
    'Telón, trofeo dorado y corona de laureles para reconocer a tu equipo en una gala.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 10%,#2a2416 0%,#121008 60%,#060503 100%)', base: '#121008', ink: '#fbf3df', accent: '#e2bf6b', accent2: '#ffffff' },
    { font: 'elegant', motif: 'gold', colors: ['#e2bf6b', '#ffffff'], icon: 'Trophy', intro: 'curtain', scene: 'trophy',
      sceneColors: ['#b3262f', '#f4ecdc', '#1b1a14', '#e2bf6b', '#ffffff'], transition: 'zoom', card: 'glass', frame: 'corners' },
    { kicker: 'Gala anual', name: 'Premios Excelencia 2027', sub: 'Reconocemos a quienes hacen la diferencia', date: '2027-11-12T19:30:00', place: 'Hotel Los Tajibos', addr: 'Av. San Martín, Santa Cruz' },
    I),

  T('corp-fin-de-ano', 'corporativo', 'Corporativo · Cena de Fin de Año',
    'Brindis con copas, fuegos artificiales y tonos violeta y oro para cerrar el año con tu equipo.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#120a1a 0%,#251433 55%,#0d0812 100%)', base: '#1b0f26', ink: '#f7efff', accent: '#e9c46a', accent2: '#c7a8ff' },
    { font: 'serif', motif: 'gold', colors: ['#e9c46a', '#b18cff', '#ffffff'], icon: 'Wine', intro: 'seal', scene: 'champagne',
      sceneColors: ['#b18cff', '#e9c46a', '#251433', '#e9c46a', '#ffffff'], transition: 'blur', card: 'glass', frame: 'double' },
    { kicker: 'Cena de fin de año', name: 'Equipo Andes Tech', sub: 'Gracias por un gran año', date: '2027-12-18T20:00:00', place: 'Restaurante Gustu', addr: 'Calacoto, La Paz' },
    I)
];

export const COLECCION_2027 = [
  ...BODAS_2027,
  ...QUINCE_2027,
  ...CUMPLE_2027,
  ...INFANTIL_2027,
  ...BEBE_2027,
  ...GRADUACION_2027,
  ...NAVIDAD_2027,
  ...CORPORATIVO_2027
];
