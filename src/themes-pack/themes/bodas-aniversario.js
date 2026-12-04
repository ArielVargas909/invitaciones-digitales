import { theme as T } from '../engine/defaults';

export const BODAS_ANIVERSARIO = [
  T('boda-rustica', 'bodas', 'Boda · Rústica Campestre',
    'Madera, follaje y luces cálidas para una boda al aire libre, con apertura en sobre de papel.',
    { mode: 'light', bg: 'linear-gradient(170deg,#f6eedd 0%,#e6d6b6 60%,#cdb78c 100%)', ink: '#3b2f1d', accent: '#4f7a3a', accent2: '#a8742a' },
    { font: 'dancing', motif: 'petals', colors: ['#9bb97a', '#cfae6d', '#e8d9b5', '#7d9b5a'], icon: 'Leaf', intro: 'envelope', transition: 'rise', card: 'paper', frame: 'double' },
    { kicker: 'Nos casamos', name: 'Camila & Andrés', sub: 'Una boda bajo los árboles', date: '2027-04-17T16:00:00', place: 'Hacienda Los Algarrobos', addr: 'Valle de Sacaba, Cochabamba' }),

  T('boda-playa', 'bodas', 'Boda · Playa y Brisa',
    'Turquesas, burbujas y arena dorada para una boda frente al mar. Se abre como un telón.',
    { mode: 'light', bg: 'linear-gradient(180deg,#eafcff 0%,#bfeaf2 55%,#f6e6c4 100%)', ink: '#0d3b4c', accent: '#0b7f8b', accent2: '#e29a4a' },
    { font: 'script', motif: 'bubbles', colors: ['#ffffff', '#bfeaf2'], icon: 'Waves', intro: 'curtain', transition: 'slide', card: 'glass', frame: 'none' },
    { kicker: 'Nos casamos', name: 'Valeria & Diego', sub: 'Con los pies en la arena', date: '2027-03-06T17:00:00', place: 'Club Náutico Las Palmas', addr: 'Costa del Sol, Santa Cruz' }),

  T('boda-vintage', 'bodas', 'Boda · Vintage Sepia',
    'Papel envejecido, esquinas ornamentales y tipografía clásica de otra época.',
    { mode: 'light', bg: 'linear-gradient(160deg,#f4e8d2 0%,#e2cba5 100%)', ink: '#4a3523', accent: '#8c4a3a', accent2: '#a98648' },
    { font: 'deco', motif: 'gold', colors: ['#a98648', '#d9bf8a', '#8c4a3a'], icon: 'Feather', intro: 'envelope', transition: 'fade', card: 'paper', frame: 'corners' },
    { kicker: 'Con alegría les invitamos', name: 'Lucía & Fernando', sub: 'Como en los viejos tiempos', date: '2027-05-22T17:00:00', place: 'Casona La Sepia', addr: 'Centro Histórico, Sucre' }),

  T('boda-minimal', 'bodas', 'Boda · Minimalista Blanco',
    'Líneas finas, mucho aire y una tipografía moderna. Elegancia en blanco y negro.',
    { mode: 'light', bg: 'linear-gradient(180deg,#ffffff 0%,#f3f2ee 100%)', ink: '#161616', accent: '#161616', accent2: '#8d8d8d' },
    { font: 'modern', motif: 'lines', colors: ['#161616', '#8d8d8d'], icon: 'Heart', intro: 'seal', transition: 'fade', card: 'outline', frame: 'none' },
    { kicker: 'Save the date', name: 'Sofía & Martín', sub: 'Menos es más', date: '2027-06-12T18:00:00', place: 'Galería Espacio Blanco', addr: 'Zona Sur, La Paz' }),

  T('boda-bohemia', 'bodas', 'Boda · Bohemia Terracota',
    'Tonos tierra, pétalos secos y letra manuscrita para una boda libre y natural.',
    { mode: 'light', bg: 'linear-gradient(170deg,#fcf1e6 0%,#f1d2b8 60%,#dba98d 100%)', ink: '#5a3a2e', accent: '#b3562b', accent2: '#7d8c5a' },
    { font: 'hand', motif: 'petals', colors: ['#c78060', '#e6b79a', '#9aa878', '#f3dcc8'], icon: 'Flower2', intro: 'seal', transition: 'rotate', card: 'paper', frame: 'none' },
    { kicker: 'Nos casamos', name: 'Paula & Joaquín', sub: 'Un amor sin reglas', date: '2027-09-18T16:30:00', place: 'Jardín El Pampero', addr: 'Valle de la Luna, La Paz' }),

  T('boda-noche-estrellada', 'bodas', 'Boda · Noche Estrellada',
    'Azul medianoche, estrellas titilantes y detalles dorados. Un telón se abre al cielo.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#050b1f 0%,#0d1b3f 60%,#1a1040 100%)', ink: '#f4efe0', accent: '#e8c46a', accent2: '#8fa8ff' },
    { font: 'elegant', motif: 'stars', colors: ['#e8c46a', '#ffffff', '#8fa8ff'], icon: 'Moon', intro: 'curtain', transition: 'zoom', card: 'glass', frame: 'glow' },
    { kicker: 'Bajo las estrellas', name: 'Daniela & Rodrigo', sub: 'Escrito en el cielo', date: '2027-08-14T20:00:00', place: 'Observatorio Los Cielos', addr: 'Valle de Achocalla, La Paz' }),

  T('bodas-de-oro', 'aniversario', 'Aniversario · Bodas de Oro',
    '50 años de amor en dorado profundo, con un sello que se rompe al abrir la invitación.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#2a1d05 0%,#4a3410 55%,#1b1203 100%)', ink: '#fff2c9', accent: '#f0c34e', accent2: '#fff0b8' },
    { font: 'deco', motif: 'gold', colors: ['#f0c34e', '#fff0b8', '#c9a227'], icon: 'Heart', intro: 'seal', transition: 'flip', card: 'glass', frame: 'double' },
    { kicker: 'Bodas de Oro', name: 'Rosa & Manuel', sub: '50 años juntos', date: '2027-02-20T19:00:00', place: 'Salón Imperial', addr: 'Av. Arce #2100, La Paz' }),

  T('bodas-de-plata', 'aniversario', 'Aniversario · Bodas de Plata',
    '25 años de historia en plata brillante, con esquinas elegantes y destellos suaves.',
    { mode: 'light', bg: 'linear-gradient(165deg,#f1f3f8 0%,#d3d9e6 55%,#a3aec3 100%)', ink: '#1f2937', accent: '#4a5b78', accent2: '#8b97ad' },
    { font: 'serif', motif: 'stars', colors: ['#ffffff', '#c5cddc', '#8b97ad'], icon: 'Gem', intro: 'envelope', transition: 'rotate', card: 'glass', frame: 'corners' },
    { kicker: 'Bodas de Plata', name: 'Elena & Javier', sub: '25 años de amor', date: '2027-01-30T19:30:00', place: 'Club Social Los Pinos', addr: 'Calacoto, La Paz' }),

  T('compromiso', 'aniversario', 'Compromiso · Pedida de Mano',
    'Rosa cuarzo, corazones flotantes y un regalo sorpresa para anunciar el sí.',
    { mode: 'light', bg: 'linear-gradient(165deg,#ffeaf0 0%,#ffc9d8 60%,#f6a7bd 100%)', ink: '#5a1f33', accent: '#c9356a', accent2: '#d99a2b' },
    { font: 'script', motif: 'hearts', colors: ['#ff6f9a', '#ffb3c8', '#c9356a', '#ffd1dc'], icon: 'Gem', intro: 'gift', transition: 'zoom', card: 'glass', frame: 'none' },
    { kicker: '¡Dijo que sí!', name: 'Carla & Sebastián', sub: 'Celebra con nosotros nuestro compromiso', date: '2027-02-13T19:00:00', place: 'Terraza Mirador', addr: 'Sopocachi, La Paz' })
];
