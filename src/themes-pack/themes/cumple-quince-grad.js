import { theme as T } from '../engine/defaults';

export const CUMPLEANOS = [
  T('cumple-dorado-50', 'cumpleanos', 'Cumpleaños · Dorado Elegante',
    'Negro y oro para celebrar una cifra redonda con estilo. Telón dorado y marco doble.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#0c0c0c 0%,#1d1a12 60%,#000000 100%)', ink: '#f6e7b4', accent: '#d4af37', accent2: '#ffffff' },
    { font: 'deco', motif: 'gold', colors: ['#d4af37', '#f1dc92', '#c59b27'], icon: 'Wine', intro: 'curtain', transition: 'zoom', card: 'glass', frame: 'double' },
    { kicker: 'Celebremos juntos', name: 'Roberto cumple 50', sub: 'Medio siglo de historias', date: '2027-03-27T20:00:00', place: 'Salón Imperial', addr: 'Av. 6 de Agosto #1800, La Paz' }),

  T('cumple-disco', 'cumpleanos', 'Cumpleaños · Noche de Disco',
    'Neones magenta y cian, luces de pista y estrellas. Un sello que explota en confeti.',
    { mode: 'dark', bg: 'linear-gradient(160deg,#0a0420 0%,#2a0a5e 55%,#10052a 100%)', ink: '#ffffff', accent: '#ff3df2', accent2: '#3de8ff' },
    { font: 'retro', motif: 'stars', colors: ['#ff3df2', '#3de8ff', '#ffe14d', '#ffffff'], icon: 'Disc3', intro: 'seal', transition: 'rotate', card: 'neon', frame: 'glow' },
    { kicker: 'Noche de disco', name: 'Andrea cumple 30', sub: 'La pista es nuestra', date: '2027-04-24T21:00:00', place: 'Club Estrella', addr: 'Sopocachi, La Paz' }),

  T('cumple-jardin', 'cumpleanos', 'Cumpleaños · Té en el Jardín',
    'Pétalos, verdes frescos y rosados suaves para un cumpleaños tipo garden party.',
    { mode: 'light', bg: 'linear-gradient(170deg,#f1fbea 0%,#d8f0c9 55%,#f8d9e4 100%)', ink: '#35502a', accent: '#b8326f', accent2: '#5f8f3f' },
    { font: 'dancing', motif: 'petals', colors: ['#f08fb4', '#ffc9dc', '#8fc26a', '#ffffff'], icon: 'Flower2', intro: 'envelope', transition: 'rise', card: 'paper', frame: 'corners' },
    { kicker: 'Té de cumpleaños', name: 'Mariana cumple 35', sub: 'Una tarde de flores y risas', date: '2027-05-29T16:00:00', place: 'Jardín Las Camelias', addr: 'Achumani, La Paz' })
];

export const QUINCE = [
  T('quince-mariposas', 'quince', '15 Años · Mariposas Lila',
    'Lilas, rosas y pétalos que flotan como mariposas. Telón suave y marco luminoso.',
    { mode: 'light', bg: 'linear-gradient(165deg,#f3e8ff 0%,#d9b8ff 60%,#b78cf2 100%)', ink: '#3b1a66', accent: '#7a3fc4', accent2: '#d9609f' },
    { font: 'script', motif: 'petals', colors: ['#c9a6ff', '#ff9fd0', '#ffffff', '#9b6bff'], icon: 'Flower2', intro: 'curtain', transition: 'flip', card: 'glass', frame: 'glow' },
    { kicker: 'Mis XV años', name: 'Antonella', sub: 'Una noche para volar', date: '2027-08-21T20:00:00', place: 'Salón Versalles', addr: 'Calacoto, La Paz' }),

  T('quince-rojo-pasion', 'quince', '15 Años · Rojo Pasión',
    'Rojos intensos con dorado, pétalos de rosa y un sello real. Para una quinceañera con carácter.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#2a0510 0%,#5a0f22 60%,#1a0308 100%)', ink: '#ffe9ee', accent: '#ff4d6d', accent2: '#f2c14e' },
    { font: 'script', motif: 'petals', colors: ['#ff4d6d', '#c1121f', '#f2c14e', '#ffd1dc'], icon: 'Crown', intro: 'seal', transition: 'zoom', card: 'glass', frame: 'double' },
    { kicker: 'Mis XV años', name: 'Gabriela', sub: 'Una noche inolvidable', date: '2027-09-04T20:00:00', place: 'Gran Salón Real', addr: 'Zona Central, La Paz' }),

  T('quince-neon', 'quince', '15 Años · Neón Moderno',
    'Cian y magenta sobre fondo oscuro, tipografía futurista y tarjetas de neón.',
    { mode: 'dark', bg: 'linear-gradient(160deg,#07071a 0%,#14103a 60%,#0a0720 100%)', ink: '#f4f6ff', accent: '#00e5ff', accent2: '#ff3df2' },
    { font: 'tech', motif: 'lines', colors: ['#00e5ff', '#ff3df2', '#ffffff'], icon: 'Sparkles', intro: 'curtain', transition: 'blur', card: 'neon', frame: 'glow' },
    { kicker: 'XV años · Edición neón', name: 'Camila', sub: 'Prende la noche', date: '2027-09-25T21:00:00', place: 'Club Neón', addr: 'Sopocachi, La Paz' })
];

export const GRADUACION = [
  T('graduacion-universitaria', 'graduacion', 'Graduación · Universitaria Borgoña',
    'Borgoña profundo y dorado académico, con un sello de honor y marco doble.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#1d0a10 0%,#4a1423 55%,#180509 100%)', ink: '#f8ecd8', accent: '#e0b457', accent2: '#ffffff' },
    { font: 'serif', motif: 'confetti', colors: ['#e0b457', '#8c2a3f', '#f8ecd8'], icon: 'GraduationCap', intro: 'seal', transition: 'slide', card: 'glass', frame: 'double' },
    { kicker: 'Graduación 2027', name: 'Lic. Daniela Rojas', sub: 'Ingeniería Comercial', date: '2027-11-27T19:00:00', place: 'Aula Magna UMSA', addr: 'Av. Villazón, La Paz', place2: 'Salón de Gala Imperial', addr2: 'Sopocachi, La Paz', offset2: 180 }),

  T('graduacion-kinder', 'graduacion', 'Graduación · Kinder Colorido',
    'Colores alegres, confeti y un regalo sorpresa para los pequeños graduados.',
    { mode: 'light', bg: 'linear-gradient(165deg,#fff7d6 0%,#ffe1a8 55%,#ffc2d8 100%)', ink: '#3a2a5e', accent: '#d9531e', accent2: '#2a8fd0' },
    { font: 'kids', motif: 'confetti', colors: ['#ff7a45', '#3bb5e8', '#ffc93c', '#7cd17a', '#ff6fa3'], icon: 'GraduationCap', intro: 'gift', transition: 'drop', card: 'solid', frame: 'none' },
    { kicker: '¡Ya soy un graduado!', name: 'Mateo, Kinder 2027', sub: 'Mi primera graduación', date: '2027-12-03T10:00:00', place: 'Unidad Educativa Arcoíris', addr: 'Zona Sur, La Paz' })
];
