import config from '../data/config.json';
import Countdown from './Countdown';
import InteractiveExperience from './InteractiveExperience';

const CoupleWithFloralBouquet = ({ photoUrl, title }) => (
  <div className="relative flex flex-col items-center mb-2">
    <div className="w-36 h-36 md:w-44 md:h-44 rounded-t-full overflow-hidden flex items-center justify-center shadow-md border border-current/15">
      {photoUrl ? (
        <img src={photoUrl} alt={title} className="w-full h-full object-cover" />
      ) : (
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle cx="82" cy="52" r="18" fill="#3B302A" />
          <path d="M46,165 C46,105 62,82 82,82 C102,82 118,105 118,165 Z" fill="#1F2421" />
          <circle cx="126" cy="64" r="17" fill="#5A4235" />
          <path d="M100,165 C102,115 112,92 128,92 C144,92 154,115 156,165 Z" fill="#F7F5F0" stroke="#D6D3CD" />
        </svg>
      )}
    </div>

    {/* Bouquet central de 3 flores blancas y hojas de olivo */}
    <svg viewBox="0 0 320 90" className="w-56 md:w-64 -mt-10 z-10 drop-shadow-sm">
      <path d="M20,30 Q80,65 160,55 Q240,65 300,30" stroke="#6B8E5A" strokeWidth="2.5" fill="none" />
      <ellipse cx="45" cy="42" rx="16" ry="7" transform="rotate(22 45 42)" fill="#789A64" />
      <ellipse cx="75" cy="52" rx="16" ry="7" transform="rotate(15 75 52)" fill="#5C7C4B" />
      <ellipse cx="275" cy="42" rx="16" ry="7" transform="rotate(-22 275 42)" fill="#789A64" />
      <ellipse cx="245" cy="52" rx="16" ry="7" transform="rotate(-15 245 52)" fill="#5C7C4B" />
      <g transform="translate(105, 50) scale(0.75)">
        <circle cx="0" cy="-16" r="15" fill="#FAFAF8" stroke="#E5E5DF" />
        <circle cx="16" cy="-5" r="15" fill="#F2F2EE" stroke="#E5E5DF" />
        <circle cx="10" cy="14" r="15" fill="#FAFAF8" stroke="#E5E5DF" />
        <circle cx="-10" cy="14" r="15" fill="#F2F2EE" stroke="#E5E5DF" />
        <circle cx="-16" cy="-5" r="15" fill="#FAFAF8" stroke="#E5E5DF" />
        <circle cx="0" cy="0" r="6" fill="#4A6B3B" />
      </g>
      <g transform="translate(215, 50) scale(0.75)">
        <circle cx="0" cy="-16" r="15" fill="#FAFAF8" stroke="#E5E5DF" />
        <circle cx="16" cy="-5" r="15" fill="#F2F2EE" stroke="#E5E5DF" />
        <circle cx="10" cy="14" r="15" fill="#FAFAF8" stroke="#E5E5DF" />
        <circle cx="-10" cy="14" r="15" fill="#F2F2EE" stroke="#E5E5DF" />
        <circle cx="-16" cy="-5" r="15" fill="#FAFAF8" stroke="#E5E5DF" />
        <circle cx="0" cy="0" r="6" fill="#4A6B3B" />
      </g>
      <g transform="translate(160, 46)">
        <circle cx="0" cy="-18" r="17" fill="#FFFFFF" stroke="#E5E5DF" />
        <circle cx="18" cy="-6" r="17" fill="#F4F4F0" stroke="#E5E5DF" />
        <circle cx="11" cy="15" r="17" fill="#FFFFFF" stroke="#E5E5DF" />
        <circle cx="-11" cy="15" r="17" fill="#F4F4F0" stroke="#E5E5DF" />
        <circle cx="-18" cy="-6" r="17" fill="#FFFFFF" stroke="#E5E5DF" />
        <circle cx="0" cy="0" r="7" fill="#4A6B3B" />
      </g>
    </svg>
  </div>
);

const ChurchLineIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8 mx-auto mb-1 opacity-80">
    <path d="M24 4V12M20 8H28" />
    <path d="M16 20L24 12L32 20V42H16V20Z" />
    <path d="M8 28L16 24V42H8V28Z" />
    <path d="M32 24L40 28V42H32V24Z" />
    <path d="M21 42V32C21 30.3 22.3 29 24 29C25.7 29 27 30.3 27 32V42" />
  </svg>
);

const SparkBurstIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8 mx-auto mb-1 opacity-80">
    <path d="M24 6V16M24 32V42M6 24H16M32 24H42" />
    <path d="M11 11L18 18M30 30L37 37M37 11L30 18M18 30L11 37" />
    <circle cx="24" cy="24" r="3" />
  </svg>
);

export default function Hero({ data, tipoEvento = 'boda' }) {
  const activeData = data || config[tipoEvento] || config.boda || config;
  const { event, locations, gallery } = activeData;
  const ceremony = locations && locations[0];
  const reception = locations && locations[1];
  const dateObj = new Date(event.date);

  const weekday = dateObj.toLocaleDateString('es-ES', { weekday: 'long' }).toUpperCase();
  const month = dateObj.toLocaleDateString('es-ES', { month: 'long' }).toUpperCase();
  const day = dateObj.getDate();

  return (
    <div className="flex flex-col items-center justify-center min-h-full px-5 py-6 text-center max-w-lg mx-auto w-full">
      {/* Si NO es 15 años, muestra el retrato circular con ramillete; si ES 15 años, la silueta interactiva es la protagonista */}
      {tipoEvento !== '15-anos' && (
        <CoupleWithFloralBouquet photoUrl={gallery && gallery[0]} title={event.title} />
      )}

      {/* Etiqueta del tipo de evento */}
      <span className="text-xs uppercase tracking-[0.25em] botanical-accent font-semibold mb-1">
        Nuestra celebración de {event.type}
      </span>

      {/* Título principal dinámico según tipoEvento */}
      <h1 className="font-script text-4xl md:text-6xl my-0.5 tracking-wide">
        {event.title}
      </h1>

      {/* Experiencia Interactiva Única según el Tipo de Evento (incluye la Silueta de 15 años) */}
      <InteractiveExperience tipoEvento={tipoEvento} />

      {/* Cinta de fecha de 3 bloques con líneas horizontales arriba y abajo */}
      <div className="flex items-center justify-center w-full max-w-md my-2 gap-4">
        <div className="flex-1 border-y border-current/60 py-1 text-xs md:text-sm font-serif tracking-[0.2em]">
          {weekday}
        </div>
        <div className="text-4xl md:text-5xl font-serif font-normal px-2 leading-none">
          {day}
        </div>
        <div className="flex-1 border-y border-current/60 py-1 text-xs md:text-sm font-serif tracking-[0.2em]">
          {month}
        </div>
      </div>

      {/* Dos columnas: Primera Sede y Segunda Sede */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-md my-1.5 font-serif text-xs">
        {ceremony && (
          <div className="flex flex-col items-center px-1">
            <ChurchLineIcon />
            <p className="uppercase tracking-wider font-semibold text-[11px]">{ceremony.name}</p>
            <p className="uppercase tracking-wide opacity-80 text-[10px]">{ceremony.address}</p>
            <p className="mt-0.5 font-semibold">{ceremony.time}</p>
          </div>
        )}
        {reception && (
          <div className="flex flex-col items-center px-1">
            <SparkBurstIcon />
            <p className="uppercase tracking-wider font-semibold text-[11px]">{reception.name}</p>
            <p className="uppercase tracking-wide opacity-80 text-[10px]">{reception.address}</p>
            <p className="mt-0.5 font-semibold">{reception.time}</p>
          </div>
        )}
      </div>

      {/* Contador compacto */}
      <div className="w-full max-w-sm mt-2">
        <Countdown date={event.date} />
      </div>
    </div>
  );
}
