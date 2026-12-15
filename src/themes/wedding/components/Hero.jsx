import config from '../data/config.json';

function FloralCrestSVG({ className }) {
  return (
    <svg viewBox="0 0 260 72" fill="none" className={className} aria-hidden="true">
      {/* Ramas laterales en dorado suave */}
      <path
        d="M18 42C56 40 86 28 112 36M242 42C204 40 174 28 148 36"
        stroke="#C5A059"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Hojas palo rosa */}
      <path
        d="M58 36C48 24 34 24 26 34C38 42 50 42 58 36Z"
        fill="#D8A7B1"
        fillOpacity="0.55"
        stroke="#C5A059"
        strokeWidth="1"
      />
      <path
        d="M88 30C80 18 68 18 60 28C70 35 80 35 88 30Z"
        fill="#E8C5CC"
        fillOpacity="0.65"
        stroke="#C5A059"
        strokeWidth="1"
      />
      <path
        d="M202 36C212 24 226 24 234 34C222 42 210 42 202 36Z"
        fill="#D8A7B1"
        fillOpacity="0.55"
        stroke="#C5A059"
        strokeWidth="1"
      />
      <path
        d="M172 30C180 18 192 18 200 28C190 35 180 35 172 30Z"
        fill="#E8C5CC"
        fillOpacity="0.65"
        stroke="#C5A059"
        strokeWidth="1"
      />
      {/* Rosa central */}
      <g transform="translate(130, 36)">
        <circle cx="0" cy="0" r="16" fill="#FFFDF9" stroke="#C5A059" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="11" fill="#F4E3E6" stroke="#D8A7B1" strokeWidth="1" />
        <path
          d="M-6 -2C-2 -9 6 -9 8 -1C9 5 2 9 -4 7C-9 5 -8 -1 -3 -4"
          stroke="#B67686"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="0" cy="0" r="2.2" fill="#C5A059" />
      </g>
    </svg>
  );
}

export default function Hero({ data = config }) {
  const event = data?.event || config.event;

  return (
    <section className="relative z-10 min-h-full w-full flex items-center justify-center px-5 py-16">
      <div className="wedding-card relative w-full max-w-xl rounded-[32px] px-6 py-10 sm:px-12 sm:py-14 text-center overflow-hidden">
        {/* 1. PRIMERO: Detalles florales superiores (delay: 0s) */}
        <div className="wedding-stagger-floral flex flex-col items-center">
          <FloralCrestSVG className="w-52 sm:w-64 h-16 mb-3" />
          <span className="inline-block text-[11px] sm:text-xs uppercase tracking-[0.32em] text-[#967334] font-medium">
            {event.type}
          </span>
          <p className="wedding-serif italic text-sm sm:text-base text-[#756268] mt-1">
            {event.subtitle}
          </p>
        </div>

        {/* 2. SEGUNDO (+0.2s): Nombres de los novios con fade-in hacia arriba */}
        <div className="wedding-stagger-names my-7 sm:my-9">
          <h1 className="wedding-script text-5xl sm:text-7xl text-[#3B2E32] leading-tight">
            <span className="block">{event.bride}</span>
            {event.groom && (
              <>
                <span className="inline-block my-1 text-3xl sm:text-4xl text-[#C5A059] font-normal">
                  {event.connector || '&'}
                </span>
                <span className="block">{event.groom}</span>
              </>
            )}
          </h1>
        </div>

        {/* 3. TERCERO (+0.4s, es decir 0.2s después de los nombres): Fecha y Hora */}
        <div className="wedding-stagger-date flex flex-col items-center">
          <div className="wedding-gold-divider w-44 mb-4" />
          <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-4 px-6 py-2.5 rounded-full bg-[#FAF6F0]/90 border border-[#C5A059]/40">
            <span className="wedding-serif text-lg sm:text-xl font-semibold tracking-[0.16em] uppercase text-[#3B2E32]">
              {event.displayDate}
            </span>
            <span className="hidden sm:inline text-[#C5A059]">•</span>
            <span className="text-xs tracking-[0.24em] uppercase text-[#967334] font-semibold">
              {event.displayTime}
            </span>
          </div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#756268] mt-3">
            {event.city}
          </p>
          <div className="wedding-gold-divider w-44 mt-4" />
        </div>

        {/* 4. CUARTO (+0.6s): Cita romántica y detalle floral inferior */}
        <div className="wedding-stagger-quote mt-6 max-w-md mx-auto">
          <blockquote className="wedding-serif italic text-base sm:text-lg text-[#5A464C] leading-relaxed">
            “{event.quote}”
          </blockquote>
          {event.quoteAuthor && (
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#967334] mt-1.5">
              — {event.quoteAuthor}
            </p>
          )}
          <FloralCrestSVG className="w-44 h-12 mx-auto mt-4 -scale-y-100 opacity-80" />
        </div>
      </div>
    </section>
  );
}
