// Partículas orgánicas de pétalos de rosa en CSS puro + detalles de encaje botánico y siluetas de aves

const PETALS = [
  { id: 1, left: '6%', size: 18, duration: '11.5s', delay: '0s', drift: 'left', tone: '#D8A7B1' },
  { id: 2, left: '14%', size: 14, duration: '14.2s', delay: '1.8s', drift: 'right', tone: '#E8C5CC' },
  { id: 3, left: '23%', size: 22, duration: '12.8s', delay: '0.7s', drift: 'left', tone: '#C98CA7' },
  { id: 4, left: '32%', size: 16, duration: '15.4s', delay: '3.2s', drift: 'right', tone: '#D8A7B1' },
  { id: 5, left: '41%', size: 20, duration: '13.1s', delay: '2.1s', drift: 'left', tone: '#E5C98B' },
  { id: 6, left: '50%', size: 15, duration: '16.0s', delay: '4.5s', drift: 'right', tone: '#E8C5CC' },
  { id: 7, left: '59%', size: 21, duration: '12.2s', delay: '1.1s', drift: 'left', tone: '#D8A7B1' },
  { id: 8, left: '68%', size: 17, duration: '14.8s', delay: '2.9s', drift: 'right', tone: '#C98CA7' },
  { id: 9, left: '77%', size: 19, duration: '13.6s', delay: '0.4s', drift: 'left', tone: '#E8C5CC' },
  { id: 10, left: '85%', size: 15, duration: '15.1s', delay: '3.8s', drift: 'right', tone: '#E5C98B' },
  { id: 11, left: '92%', size: 18, duration: '12.5s', delay: '1.5s', drift: 'left', tone: '#D8A7B1' },
  { id: 12, left: '46%', size: 13, duration: '13.9s', delay: '5.2s', drift: 'right', tone: '#C98CA7' }
];

function RosePetalSVG({ size, tone }) {
  return (
    <svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 32 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 2C7.5 6.8 2 15.6 3.2 25.4C4.2 33.4 10.6 38.5 16 38.8C21.4 38.5 27.8 33.4 28.8 25.4C30 15.6 24.5 6.8 16 2Z"
        fill={tone}
        fillOpacity="0.68"
      />
      <path
        d="M16 6C13.5 14 13.5 24 16 35"
        stroke="#FFFDF9"
        strokeWidth="0.9"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LaceCornerSVG({ className }) {
  return (
    <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
      {/* Encaje botánico marfil y dorado suave */}
      <path
        d="M8 212C12 118 82 42 198 12"
        stroke="#C5A059"
        strokeWidth="1.2"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      <path
        d="M24 212C34 134 94 68 206 32"
        stroke="#D8A7B1"
        strokeWidth="1"
        strokeDasharray="4 5"
        strokeOpacity="0.55"
      />
      {/* Pétalos de encaje en la esquina */}
      <g opacity="0.5">
        <circle cx="56" cy="56" r="28" stroke="#C5A059" strokeWidth="1" fill="#FFFDF9" fillOpacity="0.5" />
        <circle cx="56" cy="56" r="18" stroke="#D8A7B1" strokeWidth="0.9" strokeDasharray="3 3" />
        <circle cx="56" cy="56" r="4" fill="#C5A059" />
        <path
          d="M36 56C44 42 68 42 76 56C68 70 44 70 36 56Z"
          stroke="#C5A059"
          strokeWidth="0.9"
          fill="#F4E3E6"
          fillOpacity="0.45"
        />
        <path
          d="M56 36C70 44 70 68 56 76C42 68 42 44 56 36Z"
          stroke="#C5A059"
          strokeWidth="0.9"
          fill="#F4E3E6"
          fillOpacity="0.45"
        />
      </g>
      {/* Hojas estilizadas */}
      <path
        d="M96 34C112 18 134 16 148 26C132 38 112 42 96 34Z"
        fill="#D8A7B1"
        fillOpacity="0.28"
        stroke="#C5A059"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
      <path
        d="M34 96C18 112 16 134 26 148C38 132 42 112 34 96Z"
        fill="#D8A7B1"
        fillOpacity="0.28"
        stroke="#C5A059"
        strokeWidth="0.9"
        strokeOpacity="0.5"
      />
    </svg>
  );
}

function RomanticDoveSVG({ className }) {
  return (
    <svg viewBox="0 0 120 90" fill="none" className={className} aria-hidden="true">
      <path
        d="M62 46C50 24 28 12 8 10C16 24 26 36 40 44C26 43 14 45 4 50C18 54 34 55 48 54C36 62 24 72 16 84C30 78 44 70 56 64C64 72 74 78 86 80C78 70 74 62 72 54C88 48 102 40 114 32C104 30 92 34 78 40C88 26 100 14 112 6C92 14 74 28 62 46Z"
        fill="#C5A059"
        fillOpacity="0.22"
        stroke="#C5A059"
        strokeWidth="1"
        strokeOpacity="0.48"
      />
    </svg>
  );
}

export default function Decorations() {
  return (
    <div className="wedding-decorations-layer" aria-hidden="true">
      {/* Marco interior sutil en dorado suave */}
      <div className="absolute inset-3 md:inset-6 border border-[#C5A059]/25 rounded-[28px] pointer-events-none" />
      <div className="absolute inset-5 md:inset-8 border border-[#D8A7B1]/30 rounded-[22px] pointer-events-none" />

      {/* Encaje botánico en las 4 esquinas */}
      <LaceCornerSVG className="absolute top-0 left-0 w-40 h-40 md:w-56 md:h-56" />
      <LaceCornerSVG className="absolute top-0 right-0 w-40 h-40 md:w-56 md:h-56 -scale-x-100" />
      <LaceCornerSVG className="absolute bottom-0 left-0 w-40 h-40 md:w-56 md:h-56 -scale-y-100" />
      <LaceCornerSVG className="absolute bottom-0 right-0 w-40 h-40 md:w-56 md:h-56 -scale-x-100 -scale-y-100" />

      {/* Siluetas estáticas sutiles de aves románticas */}
      <RomanticDoveSVG className="wedding-bird-float absolute top-14 left-[12%] w-16 h-12 md:w-24 md:h-18" />
      <RomanticDoveSVG className="wedding-bird-float absolute top-20 right-[12%] w-14 h-10 md:w-20 md:h-16 -scale-x-100" />

      {/* Lluvia de pétalos de rosa en CSS puro */}
      {PETALS.map((petal) => (
        <div
          key={petal.id}
          className={`wedding-petal ${
            petal.drift === 'left' ? 'wedding-petal--drift-left' : 'wedding-petal--drift-right'
          }`}
          style={{
            left: petal.left,
            animationDuration: petal.duration,
            animationDelay: petal.delay
          }}
        >
          <RosePetalSVG size={petal.size} tone={petal.tone} />
        </div>
      ))}
    </div>
  );
}
