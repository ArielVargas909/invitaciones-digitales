import { theme as T } from '../engine/defaults';

export const FESTIVIDADES = [
  T('halloween', 'festividades', 'Festividad · Halloween',
    'Naranja calabaza y verde tóxico, luciérnagas y tipografía tenebrosa. Un sello embrujado.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#0d0614 0%,#2b0f3a 55%,#1a0a0a 100%)', ink: '#ffe8d0', accent: '#ff7a1a', accent2: '#8aff6b' },
    { font: 'spooky', motif: 'fireflies', colors: ['#ff7a1a', '#8aff6b', '#ffd27a'], icon: 'Ghost', intro: 'seal', transition: 'flip', card: 'neon', frame: 'glow' },
    { kicker: 'Truco o trato', name: 'Noche de Brujas', sub: 'Atrévete a venir disfrazado', date: '2027-10-30T20:00:00', place: 'Casona Embrujada', addr: 'Zona Central, La Paz' }),

  T('ano-nuevo', 'festividades', 'Festividad · Año Nuevo',
    'Negro y dorado con confeti de medianoche. Un telón se abre para recibir el nuevo año.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#04040a 0%,#10122e 55%,#1a0f2e 100%)', ink: '#fff6d6', accent: '#f5c84c', accent2: '#c0c0d8' },
    { font: 'deco', motif: 'confetti', colors: ['#f5c84c', '#c0c0d8', '#ffffff'], icon: 'Bell', intro: 'curtain', transition: 'zoom', card: 'glass', frame: 'double' },
    { kicker: 'Cuenta regresiva', name: 'Feliz Año Nuevo', sub: 'Brindemos por lo que viene', date: '2026-12-31T21:00:00', place: 'Salón Medianoche', addr: 'Zona Sur, La Paz' }),

  T('san-valentin', 'festividades', 'Festividad · San Valentín',
    'Granates y rosados con corazones que suben. Una carta de amor en sobre.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#3a0716 0%,#8a1230 55%,#2a050f 100%)', ink: '#ffe8ee', accent: '#ff5c7a', accent2: '#ffd1dc' },
    { font: 'script', motif: 'hearts', colors: ['#ff5c7a', '#ffd1dc', '#ff9fb4', '#ffffff'], icon: 'Heart', intro: 'envelope', transition: 'rise', card: 'glass', frame: 'glow' },
    { kicker: 'Cena de San Valentín', name: 'Noche de Amor', sub: 'Una velada para dos', date: '2027-02-14T20:00:00', place: 'Restaurante Cupido', addr: 'Sopocachi, La Paz' }),

  T('dia-de-la-madre', 'festividades', 'Festividad · Día de la Madre',
    'Rosas y pétalos para homenajear a mamá. Sobre de papel y esquinas delicadas.',
    { mode: 'light', bg: 'linear-gradient(170deg,#fff0f3 0%,#ffd9e2 55%,#ffc4d3 100%)', ink: '#6b2a3e', accent: '#b8324f', accent2: '#c9971b' },
    { font: 'dancing', motif: 'petals', colors: ['#ff9fb4', '#ffc4d3', '#e0526f', '#ffffff'], icon: 'Flower2', intro: 'envelope', transition: 'fade', card: 'paper', frame: 'corners' },
    { kicker: 'Día de la Madre', name: 'Para mamá, con amor', sub: 'Un almuerzo para consentirla', date: '2027-05-27T13:00:00', place: 'Restaurante Jardín de Rosas', addr: 'Calacoto, La Paz' }),

  T('fiestas-patrias', 'festividades', 'Festividad · Día de la Patria (6 de Agosto)',
    'Rojo, amarillo y verde de la bandera boliviana, con confeti y un telón patrio.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#0a1a10 0%,#13351f 55%,#0a1a10 100%)', ink: '#ffffff', accent: '#f9e300', accent2: '#d52b1e' },
    { font: 'elegant', motif: 'confetti', colors: ['#d52b1e', '#f9e300', '#2bb55a', '#ffffff'], icon: 'Flag', intro: 'curtain', transition: 'slide', card: 'solid', frame: 'glow' },
    { kicker: 'Día de la Patria', name: '6 de Agosto', sub: 'Celebremos juntos nuestra Bolivia', date: '2027-08-06T11:00:00', place: 'Plaza Murillo', addr: 'Centro, La Paz' }),

  T('carnaval', 'festividades', 'Festividad · Carnaval',
    'Colores a todo volumen, confeti sin parar y un regalo que explota de alegría.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#2a0a4a 0%,#6a1b9a 55%,#c25a00 130%)', ink: '#ffffff', accent: '#ffe14d', accent2: '#00e5a8' },
    { font: 'playful', motif: 'confetti', colors: ['#ffe14d', '#00e5a8', '#ff4f8b', '#4ea8ff', '#ff8a3d'], icon: 'PartyPopper', intro: 'gift', transition: 'rotate', card: 'solid', frame: 'none' },
    { kicker: '¡Llegó el Carnaval!', name: 'Gran Carnaval', sub: 'Trae tu agua, tu espuma y tu alegría', date: '2027-02-06T16:00:00', place: 'Quinta El Carnaval', addr: 'Zona Sur, La Paz' })
];

export const CORPORATIVO = [
  T('corp-tecnologia', 'corporativo', 'Corporativo · Lanzamiento Tech',
    'Azul eléctrico y violeta sobre negro, tipografía futurista y tarjetas de neón.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#050a14 0%,#0a1f3a 55%,#041018 100%)', ink: '#e6f1ff', accent: '#00d4ff', accent2: '#7c5cff' },
    { font: 'tech', motif: 'lines', colors: ['#00d4ff', '#7c5cff', '#ffffff'], icon: 'Cpu', intro: 'seal', transition: 'slide', card: 'neon', frame: 'glow' },
    { kicker: 'Lanzamiento de producto', name: 'NovaTech 2027', sub: 'El futuro empieza aquí', date: '2027-03-18T18:30:00', place: 'Centro de Convenciones', addr: 'Zona Sur, La Paz' }),

  T('corp-inauguracion', 'corporativo', 'Corporativo · Gran Inauguración',
    'Beige, verde petróleo y dorado. Un telón se abre como el corte de cinta.',
    { mode: 'light', bg: 'linear-gradient(170deg,#f6f1e6 0%,#e3d7bd 55%,#c7b48a 100%)', ink: '#2a2418', accent: '#0f6f6a', accent2: '#b8901f' },
    { font: 'serif', motif: 'gold', colors: ['#b8901f', '#e3c878', '#0f6f6a'], icon: 'Scissors', intro: 'curtain', transition: 'rise', card: 'paper', frame: 'double' },
    { kicker: 'Gran inauguración', name: 'Sucursal Central', sub: 'Corte de cinta y coctel de bienvenida', date: '2027-02-18T18:00:00', place: 'Av. del Libertador #450', addr: 'Zona Central, Cochabamba' }),

  T('corp-aniversario', 'corporativo', 'Corporativo · Aniversario Empresarial',
    'Azul marino y dorado para celebrar la trayectoria de tu empresa. Sobre y marco de esquinas.',
    { mode: 'dark', bg: 'linear-gradient(165deg,#0b1730 0%,#14264d 60%,#070f20 100%)', ink: '#f0f4ff', accent: '#d4af37', accent2: '#8fb0ff' },
    { font: 'elegant', motif: 'gold', colors: ['#d4af37', '#f1dc92', '#8fb0ff'], icon: 'Trophy', intro: 'envelope', transition: 'zoom', card: 'glass', frame: 'corners' },
    { kicker: '25 años de trayectoria', name: 'Aniversario 25', sub: 'Gracias por ser parte de nuestra historia', date: '2027-04-23T19:30:00', place: 'Hotel Presidente', addr: 'Av. Potosí, La Paz' }),

  T('corp-networking', 'corporativo', 'Corporativo · Networking y Coctel',
    'Azul claro moderno con detalles ámbar. Limpio, directo y profesional.',
    { mode: 'light', bg: 'linear-gradient(170deg,#f4f7fb 0%,#e1e9f5 60%,#cdd9ee 100%)', ink: '#14213d', accent: '#2457c5', accent2: '#e08a0b' },
    { font: 'modern', motif: 'bubbles', colors: ['#ffffff', '#cdd9ee'], icon: 'Handshake', intro: 'seal', transition: 'slide', card: 'outline', frame: 'none' },
    { kicker: 'Networking night', name: 'Conecta & Crece', sub: 'Coctel de negocios', date: '2027-03-04T19:00:00', place: 'Rooftop Business Club', addr: 'Zona Sur, La Paz' }),

  T('corp-conferencia', 'corporativo', 'Corporativo · Conferencia y Congreso',
    'Negro y naranja con tipografía moderna. Ideal para congresos, charlas y seminarios.',
    { mode: 'dark', bg: 'linear-gradient(170deg,#101010 0%,#1f1f1f 60%,#0a0a0a 100%)', ink: '#f5f5f5', accent: '#ff5a36', accent2: '#ffc857' },
    { font: 'modern', motif: 'lines', colors: ['#ff5a36', '#ffc857', '#ffffff'], icon: 'Presentation', intro: 'curtain', transition: 'rise', card: 'outline', frame: 'none' },
    { kicker: 'Congreso 2027', name: 'Innova Summit', sub: 'Dos días de ideas que transforman', date: '2027-05-13T08:30:00', place: 'Centro de Convenciones Cochabamba', addr: 'Cochabamba' })
];
