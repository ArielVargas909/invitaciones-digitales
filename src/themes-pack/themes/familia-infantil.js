import { theme as T } from '../engine/defaults';

export const FAMILIA = [
  T('baby-shower-nino', 'familia', 'Baby Shower · Niño',
    'Nubes suaves que se desplazan, celestes y un regalo que se abre para dar la bienvenida al bebé.',
    { mode: 'light', bg: 'linear-gradient(180deg,#e6f3ff 0%,#cfe6ff 60%,#b8d8ff 100%)', ink: '#274a7a', accent: '#2f6fd0', accent2: '#e0a83a' },
    { font: 'script', motif: 'clouds', colors: ['#ffffff'], icon: 'Baby', intro: 'gift', transition: 'rise', card: 'glass', frame: 'none' },
    { kicker: 'Baby Shower', name: 'Ya viene Mateo', sub: 'Una nueva aventura comienza', date: '2027-03-20T16:00:00', place: 'Salón Nubes de Algodón', addr: 'Zona Sur, La Paz' }),

  T('baby-shower-nina', 'familia', 'Baby Shower · Niña',
    'Rosados delicados, corazones y nubes para recibir a la princesa de la casa.',
    { mode: 'light', bg: 'linear-gradient(180deg,#fff0f6 0%,#ffd6e6 60%,#ffc0d9 100%)', ink: '#7a2a52', accent: '#c9356a', accent2: '#d99a2b' },
    { font: 'script', motif: 'hearts', colors: ['#ff8fb5', '#ffc0d9', '#ffffff', '#f06292'], icon: 'Baby', intro: 'gift', transition: 'rise', card: 'glass', frame: 'none' },
    { kicker: 'Baby Shower', name: 'Ya viene Sofía', sub: 'Dulce espera, gran amor', date: '2027-03-27T16:00:00', place: 'Jardín Los Pétalos', addr: 'Calacoto, La Paz' }),

  T('gender-reveal', 'familia', 'Gender Reveal · ¿Niño o Niña?',
    'Fondo partido en rosa y celeste, confeti doble y una gran revelación al abrir el regalo.',
    { mode: 'light', bg: 'linear-gradient(100deg,#ffd0e3 0%,#ffd0e3 49.5%,#c9e4ff 50.5%,#c9e4ff 100%)', ink: '#3a2a5e', accent: '#6d3fd0', accent2: '#e0a83a' },
    { font: 'playful', motif: 'confetti', colors: ['#ff6fa3', '#4aa3ff', '#ffc93c', '#ffffff'], icon: 'Gift', intro: 'gift', transition: 'zoom', card: 'solid', frame: 'none', introTitle: '¿Niño o niña?' },
    { kicker: 'Gender Reveal', name: '¿Niño o niña?', sub: 'Ven a descubrirlo con nosotros', date: '2027-04-10T17:00:00', place: 'Casa de los Futuros Papás', addr: 'Miraflores, La Paz' }),

  T('bautizo', 'familia', 'Bautizo · Blanco y Celeste',
    'Pureza en blanco y azul suave, nubes y destellos dorados con marco de esquinas.',
    { mode: 'light', bg: 'linear-gradient(180deg,#fdfdff 0%,#e8f0ff 60%,#d7e5ff 100%)', ink: '#2a3a5e', accent: '#4a6fc0', accent2: '#c9a227' },
    { font: 'elegant', motif: 'clouds', colors: ['#ffffff'], icon: 'Bird', intro: 'seal', transition: 'fade', card: 'glass', frame: 'corners' },
    { kicker: 'Mi bautizo', name: 'Santiago', sub: 'Recibiré la bendición de Dios', date: '2027-05-08T11:00:00', place: 'Parroquia Santa Teresita', addr: 'Zona Central, La Paz', place2: 'Salón de Eventos Gloria', addr2: 'Obrajes, La Paz', offset2: 150 }),

  T('primera-comunion', 'familia', 'Primera Comunión · Blanco y Oro',
    'Blanco puro con destellos dorados, una apertura de telón y esquinas ornamentales.',
    { mode: 'light', bg: 'linear-gradient(180deg,#fffdf5 0%,#f6efd8 60%,#efe2b8 100%)', ink: '#4a3b17', accent: '#8f6f10', accent2: '#d4af37' },
    { font: 'script', motif: 'gold', colors: ['#d4af37', '#f1dc92', '#ffffff'], icon: 'Church', intro: 'curtain', transition: 'rise', card: 'paper', frame: 'double' },
    { kicker: 'Mi Primera Comunión', name: 'Valentina', sub: 'Recibiré a Jesús por primera vez', date: '2027-06-05T10:00:00', place: 'Iglesia San Francisco', addr: 'Plaza San Francisco, La Paz', place2: 'Casa de la Familia', addr2: 'Sopocachi, La Paz', offset2: 150 })
];

export const INFANTIL = [
  T('unicornio', 'infantil', 'Infantil · Unicornio Mágico',
    'Arcoíris pastel, corazones y destellos. Un regalo mágico que explota en confeti.',
    { mode: 'light', bg: 'linear-gradient(165deg,#ffe3f4 0%,#e4d4ff 55%,#cdf0ff 100%)', ink: '#5a2a7a', accent: '#a23fcf', accent2: '#e0568f' },
    { font: 'kids', motif: 'hearts', colors: ['#ff8fd0', '#b794ff', '#7fd8ff', '#ffd27a'], icon: 'Rainbow', intro: 'gift', transition: 'drop', card: 'solid', frame: 'none' },
    { kicker: 'Fiesta mágica', name: 'Luna cumple 6', sub: '¡Ven a mi fiesta de unicornios!', date: '2027-03-13T15:00:00', place: 'Salón Arcoíris', addr: 'Zona Sur, La Paz' }),

  T('dinosaurios', 'infantil', 'Infantil · Dinosaurios',
    'Verdes selváticos, hojas que caen y un telón que se abre al mundo jurásico.',
    { mode: 'light', bg: 'linear-gradient(170deg,#e6f5c9 0%,#bfe08a 55%,#8fbf5a 100%)', ink: '#2f4a1a', accent: '#b8501a', accent2: '#3b7d2e' },
    { font: 'comic', motif: 'leaves', colors: ['#5f9a3a', '#8fc25a', '#3b7d2e', '#e8742a'], icon: 'PawPrint', intro: 'curtain', transition: 'zoom', card: 'solid', frame: 'none' },
    { kicker: '¡Rawr! Estás invitado', name: 'Thiago cumple 5', sub: 'La aventura jurásica te espera', date: '2027-04-03T15:00:00', place: 'Parque Jurásico Kids', addr: 'Achumani, La Paz' }),

  T('safari', 'infantil', 'Infantil · Safari Salvaje',
    'Tonos sabana, huellas y hojas. Una aventura de animales con apertura en sobre.',
    { mode: 'light', bg: 'linear-gradient(170deg,#fff0c9 0%,#f3cf7c 55%,#d79a3d 100%)', ink: '#4a2c0f', accent: '#9c4a0a', accent2: '#5b8a2e' },
    { font: 'kids', motif: 'petals', colors: ['#b5560f', '#7aa33a', '#e0a84a', '#5b8a2e'], icon: 'PawPrint', intro: 'envelope', transition: 'slide', card: 'solid', frame: 'none' },
    { kicker: 'Safari de cumpleaños', name: 'Emilio cumple 4', sub: 'Únete a la gran expedición', date: '2027-04-17T15:00:00', place: 'Granja Aventura', addr: 'Mallasilla, La Paz' }),

  T('espacio', 'infantil', 'Infantil · Aventura Espacial',
    'Estrellas, cohetes y neones sobre el universo. Un sello cósmico que despega al tocarlo.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#060a24 0%,#141a5a 55%,#2a0d4f 100%)', ink: '#eef1ff', accent: '#ffd24a', accent2: '#6fe3ff' },
    { font: 'tech', motif: 'stars', colors: ['#ffd24a', '#6fe3ff', '#ffffff'], icon: 'Rocket', intro: 'seal', transition: 'zoom', card: 'neon', frame: 'glow' },
    { kicker: 'Misión cumpleaños', name: 'Bruno cumple 7', sub: 'Despegue a las 15:00 hrs', date: '2027-05-01T15:00:00', place: 'Centro Espacial Kids', addr: 'Calacoto, La Paz' }),

  T('sirenas', 'infantil', 'Infantil · Sirenas y Mar',
    'Burbujas, azules marinos y destellos rosados. Un telón se abre al fondo del mar.',
    { mode: 'light', bg: 'linear-gradient(170deg,#c9f5f2 0%,#7fd8e6 55%,#4ea5d9 100%)', ink: '#0b3a5a', accent: '#c4306a', accent2: '#e0a83a' },
    { font: 'playful', motif: 'bubbles', colors: ['#ffffff', '#cdf5ff'], icon: 'Fish', intro: 'curtain', transition: 'slide', card: 'glass', frame: 'none' },
    { kicker: 'Fiesta bajo el mar', name: 'Aitana cumple 6', sub: 'Sirenas y tesoros te esperan', date: '2027-05-15T15:00:00', place: 'Salón Perla Marina', addr: 'Zona Sur, La Paz' }),

  T('superheroes', 'infantil', 'Infantil · Superhéroes',
    'Azul, rojo y amarillo con tarjetas de cómic. Un sello de poder y transiciones giratorias.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#0a1a4a 0%,#1d3fa0 55%,#8a1020 120%)', ink: '#ffffff', accent: '#ffd400', accent2: '#ff3b3b' },
    { font: 'comic', motif: 'stars', colors: ['#ffd400', '#ff3b3b', '#ffffff'], icon: 'Zap', intro: 'seal', transition: 'rotate', card: 'solid', frame: 'none' },
    { kicker: '¡Se necesitan héroes!', name: 'Dante cumple 8', sub: 'Salva el día en mi fiesta', date: '2027-06-19T15:00:00', place: 'Cuartel General Kids', addr: 'Obrajes, La Paz' }),

  T('princesas', 'infantil', 'Infantil · Princesas y Castillo',
    'Rosa y lila con coronas y estrellas. Un telón real se abre al castillo.',
    { mode: 'light', bg: 'linear-gradient(165deg,#ffe8f0 0%,#ffcfe0 55%,#e9c5ff 100%)', ink: '#6a1b4d', accent: '#b8286f', accent2: '#c9971b' },
    { font: 'script', motif: 'stars', colors: ['#f2c14e', '#ff8fb5', '#c9a6ff', '#ffffff'], icon: 'Castle', intro: 'curtain', transition: 'flip', card: 'glass', frame: 'corners' },
    { kicker: 'Baile real', name: 'Isabella cumple 7', sub: 'Su alteza te invita al castillo', date: '2027-06-26T15:00:00', place: 'Castillo de Eventos', addr: 'Calacoto, La Paz' }),

  T('futbol', 'infantil', 'Infantil · Fútbol Campeón',
    'Verde cancha, amarillo campeón y confeti de gol. Un sello que se rompe como la red.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#0b5a2a 0%,#118a3e 55%,#0a4a22 100%)', ink: '#ffffff', accent: '#ffd400', accent2: '#ffffff' },
    { font: 'comic', motif: 'confetti', colors: ['#ffd400', '#ffffff', '#1b6b34'], icon: 'Trophy', intro: 'seal', transition: 'slide', card: 'solid', frame: 'none' },
    { kicker: '¡Gol! Estás convocado', name: 'Gael cumple 9', sub: 'Partido de cumpleaños', date: '2027-07-03T15:00:00', place: 'Cancha Los Campeones', addr: 'Irpavi, La Paz' }),

  T('circo', 'infantil', 'Infantil · Gran Circo',
    'Telón rojo, carpa y confeti de colores. ¡Pasen y vean, comienza la función!',
    { mode: 'light', bg: 'linear-gradient(170deg,#fff3d6 0%,#ffd9a0 55%,#ffb3a0 100%)', ink: '#4a1020', accent: '#c4202e', accent2: '#1f7fd0' },
    { font: 'deco', motif: 'confetti', colors: ['#e63946', '#2a9df4', '#ffc93c', '#ffffff'], icon: 'Tent', intro: 'curtain', transition: 'drop', card: 'solid', frame: 'none' },
    { kicker: 'Gran función', name: 'Matías cumple 5', sub: 'Pasen y vean el mejor circo', date: '2027-07-10T15:00:00', place: 'Carpa Mágica', addr: 'Parque Urbano, La Paz' }),

  T('piratas', 'infantil', 'Infantil · Piratas y Tesoro',
    'Azul océano y dorado de tesoro. Una carta de mapa que se abre al zarpar.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#0e2a3a 0%,#164a5e 55%,#0a1e2a 100%)', ink: '#f3e6c6', accent: '#e0a63a', accent2: '#d6493a' },
    { font: 'comic', motif: 'bubbles', colors: ['#ffffff', '#9bd0e0'], icon: 'Anchor', intro: 'envelope', transition: 'rotate', card: 'outline', frame: 'double' },
    { kicker: '¡Al abordaje!', name: 'Joaquín cumple 7', sub: 'Zarpamos en busca del tesoro', date: '2027-07-24T15:00:00', place: 'Isla del Tesoro Kids', addr: 'Zona Sur, La Paz' })
];
