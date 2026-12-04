import { theme as T } from '../engine/defaults';

export const TEMATICAS = [
  T('retro-80s', 'tematica', 'Fiesta · Retro Años 80',
    'Violeta y rosa neón, píxeles que caen y tipografía retro. Un telón al estilo arcade.',
    { mode: 'dark', bg: 'linear-gradient(180deg,#14002e 0%,#4a0a78 55%,#a3156a 130%)', ink: '#ffffff', accent: '#00f0ff', accent2: '#ff3d9a' },
    { font: 'retro', motif: 'pixels', colors: ['#00f0ff', '#ff3d9a', '#ffe14d', '#ffffff'], icon: 'Gamepad2', intro: 'curtain', transition: 'rotate', card: 'neon', frame: 'glow' },
    { kicker: 'Back to the 80s', name: 'Noche Retro', sub: 'Ven con tu mejor look ochentero', date: '2027-04-10T21:00:00', place: 'Discoteca Arcade', addr: 'Sopocachi, La Paz' }),

  T('casino', 'tematica', 'Fiesta · Noche de Casino',
    'Verde mesa de juego, dorado y rojo. Fichas, telón y mucha elegancia.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#07150d 0%,#0f3a22 55%,#050d08 100%)', ink: '#f6f1dc', accent: '#d4af37', accent2: '#c8102e' },
    { font: 'deco', motif: 'gold', colors: ['#d4af37', '#f1dc92', '#c8102e'], icon: 'Dices', intro: 'curtain', transition: 'flip', card: 'glass', frame: 'double' },
    { kicker: 'Noche de Casino', name: 'Royal Night', sub: 'Haz tu apuesta, disfruta la noche', date: '2027-05-08T20:30:00', place: 'Club Royal', addr: 'Zona Central, La Paz' }),

  T('hawaiana', 'tematica', 'Fiesta · Hawaiana Tropical',
    'Naranjas atardecer, turquesa y flores de hibisco que caen. Con regalo sorpresa.',
    { mode: 'light', bg: 'linear-gradient(170deg,#fff4c9 0%,#ffd27a 50%,#ff9a6b 100%)', ink: '#5a2200', accent: '#0b7f8b', accent2: '#e6417a' },
    { font: 'playful', motif: 'petals', colors: ['#ff4f8b', '#ff8a3d', '#ffd24a', '#ffffff'], icon: 'Sun', intro: 'gift', transition: 'drop', card: 'solid', frame: 'none' },
    { kicker: '¡Aloha! Estás invitado', name: 'Luau de Verano', sub: 'Camisas floreadas obligatorias', date: '2027-01-23T17:00:00', place: 'Quinta Tropical', addr: 'Valle de Zongo, La Paz' }),

  T('fiesta-blanca', 'tematica', 'Fiesta · Total White',
    'Todo de blanco: burbujas, elegancia y un sello dorado discreto.',
    { mode: 'light', bg: 'linear-gradient(170deg,#ffffff 0%,#f1f1ef 60%,#e6e4de 100%)', ink: '#2b2b2b', accent: '#8a7238', accent2: '#d9d4c5' },
    { font: 'serif', motif: 'bubbles', colors: ['#ffffff', '#e6e4de'], icon: 'Sparkles', intro: 'seal', transition: 'fade', card: 'outline', frame: 'none' },
    { kicker: 'Dress code: blanco', name: 'White Party', sub: 'Elegancia en su forma más pura', date: '2027-02-27T20:00:00', place: 'Terraza Cielo', addr: 'Zona Sur, La Paz' }),

  T('asado-bbq', 'tematica', 'Fiesta · Asado y Parrilla',
    'Cálidos naranjas y brasas que suben. Perfecta para un asado entre amigos o familia.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#2a1308 0%,#5a2a10 55%,#1c0a04 100%)', ink: '#ffeccf', accent: '#ff8a2b', accent2: '#ffd166' },
    { font: 'comic', motif: 'fireflies', colors: ['#ff8a2b', '#ffd166', '#ff5a1f'], icon: 'Flame', intro: 'gift', transition: 'rise', card: 'solid', frame: 'none' },
    { kicker: '¡Se prendió la parrilla!', name: 'Gran Asado', sub: 'Trae hambre y buen humor', date: '2027-03-13T13:00:00', place: 'Quinta Los Parrilleros', addr: 'Mallasa, La Paz' }),

  T('karaoke', 'tematica', 'Fiesta · Noche de Karaoke',
    'Violeta y naranja con notas musicales que suben. Micrófono en mano y sello musical.',
    { mode: 'dark', bg: 'linear-gradient(160deg,#10002b 0%,#3c096c 55%,#240046 100%)', ink: '#ffffff', accent: '#c77dff', accent2: '#ff9e00' },
    { font: 'retro', motif: 'notes', colors: ['#c77dff', '#ff9e00', '#ffffff', '#ff6fb5'], icon: 'Mic', intro: 'seal', transition: 'rotate', card: 'neon', frame: 'glow' },
    { kicker: 'Noche de karaoke', name: 'Canta con Todos', sub: 'Prepara tu canción favorita', date: '2027-04-17T21:00:00', place: 'Bar Melodía', addr: 'Sopocachi, La Paz' }),

  T('pool-party', 'tematica', 'Fiesta · Pool Party',
    'Azul piscina, burbujas y toques coral. Un regalo que se abre y salpica de confeti.',
    { mode: 'light', bg: 'linear-gradient(180deg,#bff3ff 0%,#6fd6ff 55%,#2aa4e8 100%)', ink: '#04365a', accent: '#c93a3a', accent2: '#e0b01a' },
    { font: 'playful', motif: 'bubbles', colors: ['#ffffff', '#d9f6ff'], icon: 'Waves', intro: 'gift', transition: 'drop', card: 'glass', frame: 'none' },
    { kicker: '¡Al agua!', name: 'Pool Party', sub: 'Trae tu traje de baño y tu toalla', date: '2027-02-06T14:00:00', place: 'Quinta Aqua', addr: 'Valle de Luribay, La Paz' }),

  T('disfraces', 'tematica', 'Fiesta · Baile de Disfraces',
    'Violeta misterioso, confeti multicolor y máscaras. Un telón se abre a la fiesta.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#1b1035 0%,#3a1e6b 55%,#1b1035 100%)', ink: '#ffffff', accent: '#ffd23f', accent2: '#ee4266' },
    { font: 'comic', motif: 'confetti', colors: ['#ffd23f', '#ee4266', '#3bceac', '#ffffff'], icon: 'Drama', intro: 'curtain', transition: 'zoom', card: 'solid', frame: 'none' },
    { kicker: 'Baile de máscaras', name: 'Fiesta de Disfraces', sub: 'Premio al mejor disfraz', date: '2027-05-22T21:00:00', place: 'Salón Antifaz', addr: 'Calacoto, La Paz' }),

  T('despedida-soltera', 'tematica', 'Fiesta · Despedida de Soltera',
    'Rosa neón y dorado con confeti. Un regalo sorpresa para la última noche de soltera.',
    { mode: 'dark', bg: 'linear-gradient(160deg,#2a0a2e 0%,#5c1250 60%,#1a0620 100%)', ink: '#ffffff', accent: '#ff5fc0', accent2: '#ffd86b' },
    { font: 'playful', motif: 'confetti', colors: ['#ff5fc0', '#ffd86b', '#ffffff', '#c77dff'], icon: 'Wine', intro: 'gift', transition: 'rise', card: 'neon', frame: 'glow' },
    { kicker: 'La última noche de soltera', name: 'Team Novia', sub: 'Ven vestida de rosa', date: '2027-03-06T20:00:00', place: 'Lounge Pink', addr: 'Sopocachi, La Paz' })
];
