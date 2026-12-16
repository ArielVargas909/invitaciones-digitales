import { theme as T } from '../engine/defaults';

/**
 * Colección futurista / innovadora: cada tema usa una apertura distinta del motor
 * (constelación, portal, entrada VIP, holograma, terminal, raspa y descubre, vinilo, cámara instantánea)
 * y efectos nuevos (aurora, orbes, lluvia digital, rejilla synthwave). Todos se pueden vender desde el panel.
 */
export const FUTURISTAS = [
  T('boda-constelacion', 'bodas', 'Boda · Constelación',
    'Toca el cielo y las estrellas se unen dibujando un corazón. Aurora boreal y tarjetas holográficas.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 0%,#14234a 0%,#070b1f 55%,#03040c 100%)', base: '#070b1f', ink: '#eef3ff', accent: '#9fe7ff', accent2: '#f3b6ff' },
    { font: 'elegant', motif: 'aurora', colors: ['#3cf2c6', '#6f8bff', '#c86bff', '#3cf2c6'], icon: 'Star', intro: 'constellation', introShape: 'heart', transition: 'warp', card: 'holo', frame: 'glow' },
    { kicker: 'Nuestro destino', name: 'Isabel & Tomás', sub: 'Estaba escrito en las estrellas', date: '2027-10-09T19:00:00', place: 'Mirador Killi Killi', addr: 'Villa Pabón, La Paz' }),

  T('boda-polaroid', 'bodas', 'Boda · Revelado Instantáneo',
    'Una cámara instantánea dispara el flash y la foto de los novios se revela ante tus ojos.',
    { mode: 'light', bg: 'linear-gradient(170deg,#fbf6ee 0%,#f1e6d4 60%,#e6d3b8 100%)', ink: '#2f2620', accent: '#c4553a', accent2: '#3f7d74' },
    { font: 'hand', motif: 'orbs', colors: ['#f2b8a2', '#f6d9a8', '#a9d3c9'], icon: 'Camera', intro: 'polaroid', corners: 'flowers', sceneColors: ['#f2b8a2', '#f6e3c9', '#7f9a7a', '#c9a45c', '#fffaf3'], transition: 'blur', card: 'paper', frame: 'none' },
    { kicker: 'Guarda este momento', name: 'Mariana & Lucas', sub: 'Una foto, una promesa, para siempre', date: '2027-05-15T16:00:00', place: 'Casa de Campo Las Lomas', addr: 'Tiquipaya, Cochabamba' }),

  T('quince-galaxia', 'quince', '15 Años · Portal Galáctico',
    'Anillos de energía que giran hasta abrir un portal de luz. Orbes flotantes y transiciones de hiperespacio.',
    { mode: 'dark', bg: 'radial-gradient(ellipse at 50% 30%,#3a0f5c 0%,#170630 55%,#07020f 100%)', base: '#170630', ink: '#fbefff', accent: '#ff6bd6', accent2: '#7a5cff' },
    { font: 'script', motif: 'orbs', colors: ['#ff6bd6', '#7a5cff', '#58e1ff'], icon: 'Crown', intro: 'portal', transition: 'warp', card: 'holo', frame: 'glow' },
    { kicker: 'Mis XV años', name: 'Antonella', sub: 'Una noche fuera de este mundo', date: '2027-07-24T20:00:00', place: 'Salón Nebula', addr: 'Equipetrol, Santa Cruz' }),

  T('cumple-synthwave', 'cumpleanos', 'Cumpleaños · Synthwave 2099',
    'Entrada VIP que se corta al tocarla, suelo de neón en perspectiva y un sol retro a rayas.',
    { mode: 'dark', bg: 'linear-gradient(180deg,#0b0221 0%,#2b0548 55%,#5a0b5e 100%)', base: '#14042c', ink: '#ffeefe', accent: '#ff3fa4', accent2: '#2de2ff', onAccent: '#140214' },
    { font: 'synth', motif: 'grid', colors: ['#2de2ff', '#ff3fa4', '#ffe66d'], icon: 'Zap', intro: 'ticket', transition: 'glitch', card: 'neon', frame: 'hud', introTitle: 'Acceso VIP' },
    { kicker: 'Cumpleaños de', name: 'Mateo 30', sub: 'Regresamos al futuro por una noche', date: '2027-03-20T21:00:00', place: 'Club Arcadia', addr: 'Av. Monseñor Rivero, Santa Cruz' }),

  T('graduacion-futuro', 'graduacion', 'Graduación · Generación del Futuro',
    'La invitación llega como un holograma proyectado. Aurora azul y dorada con marco de interfaz.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#020814 0%,#06223d 55%,#0b1530 100%)', base: '#04142a', ink: '#eaf6ff', accent: '#4fd8ff', accent2: '#ffd36b' },
    { font: 'future', motif: 'aurora', colors: ['#1fb6ff', '#ffd36b', '#2f6bff'], icon: 'GraduationCap', intro: 'hologram', transition: 'warp', card: 'holo', frame: 'hud' },
    { kicker: 'Promoción 2027', name: 'Generación Futuro', sub: 'Lo mejor está por venir', date: '2027-12-03T19:30:00', place: 'Centro de Convenciones Fexpocruz', addr: 'Av. Roca y Coronado, Santa Cruz' }),

  T('fiesta-cyberpunk', 'tematica', 'Fiesta · Neón Cyberpunk',
    'Una terminal carga tu acceso línea por línea; lluvia digital, interferencias y tipografía de código.',
    { mode: 'dark', bg: 'linear-gradient(180deg,#05060a 0%,#0b1018 60%,#120a1c 100%)', base: '#07090f', ink: '#e8fff4', accent: '#39ff9c', accent2: '#ff2bd6', onAccent: '#02140a' },
    { font: 'mono', motif: 'rain', colors: ['#39ff9c', '#1ad1ff', '#ff2bd6'], icon: 'Cpu', intro: 'terminal', transition: 'glitch', card: 'terminal', frame: 'hud' },
    { kicker: 'Fiesta temática', name: 'Neo Tokio 2077', sub: 'Dress code: neón y cromo', date: '2027-06-19T22:00:00', place: 'Galpón Distrito 9', addr: 'Zona Norte, Cochabamba' }),

  T('revelacion-raspa', 'familia', 'Revelación · Raspa y Descubre',
    'Tus invitados raspan una tarjeta plateada con el dedo para descubrir el gran secreto. ¡Con confeti!',
    { mode: 'light', bg: 'linear-gradient(160deg,#fff4fb 0%,#f3f0ff 50%,#eaf7ff 100%)', ink: '#2b2350', accent: '#ff7eb6', accent2: '#5ab8ff' },
    { font: 'playful', motif: 'confetti', colors: ['#ff7eb6', '#5ab8ff', '#ffd166', '#b69cff'], icon: 'Baby', intro: 'scratch', introSecret: '¡Es niña!', transition: 'drop', card: 'solid', frame: 'none', introTitle: '¿Niño o niña?' },
    { kicker: 'Revelación de género', name: 'Familia Rojas', sub: 'Pronto llega alguien muy especial', date: '2027-02-27T16:00:00', place: 'Jardín Los Ceibos', addr: 'Urbarí, Santa Cruz' }),

  T('aniversario-vinilo', 'aniversario', 'Aniversario · Nuestra Canción',
    'Un disco de vinilo sale de su funda y empieza a girar mientras suena su canción. Ideal con música.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#1d0a10 0%,#3a1220 55%,#14060a 100%)', base: '#24090f', ink: '#fdeee6', accent: '#f2a65a', accent2: '#c2304f' },
    { font: 'deco', motif: 'notes', colors: ['#f2a65a', '#f7d6b5', '#c2304f'], icon: 'Disc3', intro: 'vinyl', transition: 'rotate', card: 'glass', frame: 'double' },
    { kicker: '20 años juntos', name: 'Ana & Ricardo', sub: 'Todavía bailamos la misma canción', date: '2027-04-10T20:00:00', place: 'Restaurante Gustu', addr: 'Calacoto, La Paz' }),

  T('corp-lanzamiento', 'corporativo', 'Corporativo · Lanzamiento de Producto',
    'Presentación tipo keynote: el producto aparece en holograma sobre un suelo de rejilla luminosa.',
    { mode: 'dark', bg: 'linear-gradient(180deg,#03050c 0%,#0a1226 60%,#101a3a 100%)', base: '#060a18', ink: '#eef4ff', accent: '#5b8cff', accent2: '#21e6c1' },
    { font: 'future', motif: 'grid', colors: ['#5b8cff', '#21e6c1', '#ffffff'], icon: 'Rocket', intro: 'hologram', transition: 'blur', card: 'holo', frame: 'hud', introTitle: 'Lanzamiento exclusivo' },
    { kicker: 'Te invitamos al lanzamiento', name: 'Nova One', sub: 'El futuro llega a Bolivia', date: '2027-09-02T18:30:00', place: 'Hotel Los Tajibos', addr: 'Av. San Martín, Santa Cruz' }),

  T('baby-shower-luna', 'familia', 'Baby Shower · Luna y Estrellas',
    'Estrellas que se unen formando una estrella mágica, cielo titilante y tonos lavanda de ensueño.',
    { mode: 'dark', bg: 'linear-gradient(180deg,#1b1840 0%,#2c2763 55%,#4a3f8c 100%)', base: '#221e4f', ink: '#f6f2ff', accent: '#ffd98a', accent2: '#b9a6ff' },
    { font: 'playful', motif: 'stars', colors: ['#ffd98a', '#ffffff', '#d9cfff'], icon: 'Moon', intro: 'constellation', introShape: 'star', transition: 'fade', card: 'glass', frame: 'none', introTitle: 'Una estrella está por llegar' },
    { kicker: 'Baby shower de', name: 'Emilia', sub: 'Te amamos hasta la luna y de regreso', date: '2027-01-23T15:30:00', place: 'Salón Arcoíris', addr: 'Sopocachi, La Paz' })
];
