import { memo } from 'react';
import './scenes.css';

/* ==========================================================================
   Ilustraciones de escena (SVG propio, inspiradas en las referencias de imagenes/).
   Cada escena usa 5 colores del tema (look.sceneColors):
     a = principal (flores, globos, adornos)   b = secundario / claro
     c = follaje u objeto oscuro               d = metal (dorado, plateado)
     e = blanco / crema
   Se dibujan en un lienzo de 240 × 240 y se animan solo con CSS (fluido en celular).
   ========================================================================== */

// Pseudo-aleatorio determinista: misma ilustración en cada render
function rnd(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rad = (deg) => (deg * Math.PI) / 180;
const onCircle = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

/* ----------------------------- Primitivas ----------------------------- */
function Leaf({ x, y, rot, len = 16, fill, opacity = 1 }) {
  const w = len * 0.32;
  return (
    <path
      d={`M0 0 Q${len * 0.5} ${-w} ${len} 0 Q${len * 0.5} ${w} 0 0Z`}
      transform={`translate(${x} ${y}) rotate(${rot})`}
      fill={fill}
      opacity={opacity}
    />
  );
}

function Rose({ x, y, r = 8, fill, shade }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={fill} />
      <path
        d={`M${-r * 0.55} ${r * 0.1} A${r * 0.6} ${r * 0.6} 0 1 1 ${r * 0.35} ${r * 0.45} M${-r * 0.2} ${-r * 0.05} A${r * 0.28} ${r * 0.28} 0 1 1 ${r * 0.15} ${r * 0.2}`}
        fill="none"
        stroke={shade}
        strokeWidth={Math.max(0.8, r * 0.12)}
        strokeLinecap="round"
        opacity="0.55"
      />
    </g>
  );
}

function Blossom({ x, y, r = 7, fill, center }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.62} rx={r * 0.42} ry={r * 0.62} fill={fill} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.3} fill={center} />
    </g>
  );
}

function Pampas({ x, y, rot, len = 30, fill }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity="0.85">
      <path d={`M0 0 L${len} 0`} stroke={fill} strokeWidth="0.8" />
      <ellipse cx={len * 0.62} cy="0" rx={len * 0.42} ry={len * 0.13} fill={fill} opacity="0.75" />
      <ellipse cx={len * 0.7} cy="0" rx={len * 0.3} ry={len * 0.08} fill="#fff" opacity="0.35" />
    </g>
  );
}

function Balloon({ x, y, r, fill, light = '#fff' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={fill} />
      <ellipse cx={-r * 0.35} cy={-r * 0.38} rx={r * 0.28} ry={r * 0.18} fill={light} opacity="0.55" transform="rotate(-35)" />
    </g>
  );
}

/** Racimo de flores y follaje a lo largo de un arco (para arcos y columnas). */
function FlowerRun({ cx, cy, r, from, to, seed, col, step = 7, big = 1 }) {
  const rand = rnd(seed);
  const items = [];
  for (let a = from, i = 0; a <= to; a += step, i += 1) {
    const [x, y] = onCircle(cx, cy, r + (rand() - 0.5) * 10, a);
    items.push(<Leaf key={`l${i}`} x={x} y={y} rot={a + 90 + (rand() - 0.5) * 80} len={14 + rand() * 10} fill={col.c} opacity={0.75 + rand() * 0.25} />);
    items.push(<Leaf key={`m${i}`} x={x} y={y} rot={a - 90 + (rand() - 0.5) * 80} len={12 + rand() * 8} fill={col.c} opacity={0.6} />);
  }
  for (let a = from + step, i = 0; a < to; a += step * 1.6, i += 1) {
    const [x, y] = onCircle(cx, cy, r + (rand() - 0.5) * 8, a);
    const pick = rand();
    if (pick < 0.18) items.push(<Pampas key={`p${i}`} x={x} y={y} rot={a + (rand() - 0.5) * 70} len={26 + rand() * 14} fill={col.b} />);
    else if (pick < 0.62) items.push(<Rose key={`r${i}`} x={x} y={y} r={(6 + rand() * 4) * big} fill={rand() < 0.6 ? col.a : col.b} shade={col.c} />);
    else items.push(<Blossom key={`b${i}`} x={x} y={y} r={(5 + rand() * 3) * big} fill={rand() < 0.5 ? col.e : col.b} center={col.d} />);
  }
  return <g>{items}</g>;
}

/* ------------------------------- Escenas ------------------------------- */

/** Aro dorado con flores, eucalipto y pampas (bodas, 15 años). */
function FloralArch({ col }) {
  return (
    <>
      <circle cx="120" cy="116" r="86" fill="none" stroke={col.d} strokeWidth="2.4" />
      <circle cx="120" cy="116" r="80" fill={col.e} opacity="0.08" />
      <g className="sc-sway" style={{ transformOrigin: '60px 70px' }}>
        <FlowerRun cx={120} cy={116} r={86} from={150} to={262} seed={7} col={col} />
      </g>
      <g className="sc-sway sc-sway--b" style={{ transformOrigin: '190px 170px' }}>
        <FlowerRun cx={120} cy={116} r={86} from={-28} to={70} seed={19} col={col} />
      </g>
      <g className="sc-twinkle">
        <circle cx="120" cy="40" r="1.6" fill={col.d} />
        <circle cx="196" cy="98" r="1.3" fill={col.d} />
        <circle cx="44" cy="150" r="1.4" fill={col.d} />
      </g>
    </>
  );
}

/** Puertas blancas de jardín con flores arriba (bodas al aire libre). Se abren en la apertura. */
function GardenDoors({ col }) {
  const pane = (x0) =>
    [0, 1].flatMap((cx) =>
      [0, 1, 2, 3].map((cy) => (
        <rect key={`${cx}-${cy}`} x={x0 + 8 + cx * 28} y={62 + cy * 30} width="24" height="26" rx="1.5" fill="url(#sc-sky)" />
      ))
    );
  return (
    <>
      <defs>
        <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={col.b} stopOpacity="0.55" />
          <stop offset="1" stopColor={col.c} stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id="sc-glow" cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor={col.e} stopOpacity="0.95" />
          <stop offset="1" stopColor={col.e} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="214" rx="110" ry="16" fill={col.c} opacity="0.55" />
      <path d="M104 212 L112 120 L128 120 L136 212Z" fill={col.e} opacity="0.5" />
      <ellipse cx="120" cy="130" rx="70" ry="90" fill="url(#sc-glow)" className="sc-pulse" />
      <g className="sc-door sc-door--l">
        <rect x="40" y="54" width="72" height="158" rx="3" fill={col.e} stroke={col.d} strokeWidth="1.2" />
        {pane(40)}
        <circle cx="106" cy="140" r="2" fill={col.d} />
      </g>
      <g className="sc-door sc-door--r">
        <rect x="128" y="54" width="72" height="158" rx="3" fill={col.e} stroke={col.d} strokeWidth="1.2" />
        {pane(128)}
        <circle cx="134" cy="140" r="2" fill={col.d} />
      </g>
      <g className="sc-sway" style={{ transformOrigin: '120px 50px' }}>
        <FlowerRun cx={120} cy={250} r={205} from={236} to={304} seed={31} col={col} step={5} big={1.1} />
      </g>
      <FlowerRun cx={40} cy={206} r={14} from={180} to={360} seed={5} col={col} step={30} />
      <FlowerRun cx={200} cy={206} r={14} from={180} to={360} seed={9} col={col} step={30} />
    </>
  );
}

/** Moño gigante con cortinas y columnas de flores (15 años). */
function BowDrape({ col }) {
  return (
    <>
      <path d="M0 10 Q60 30 92 70 Q70 150 30 232 L0 232Z" fill={col.a} opacity="0.92" />
      <path d="M240 10 Q180 30 148 70 Q170 150 210 232 L240 232Z" fill={col.a} opacity="0.92" />
      <path d="M8 18 Q52 40 74 76 Q56 150 22 228" fill="none" stroke={col.b} strokeWidth="3" opacity="0.6" />
      <path d="M232 18 Q188 40 166 76 Q184 150 218 228" fill="none" stroke={col.b} strokeWidth="3" opacity="0.6" />
      <g className="sc-swing" style={{ transformOrigin: '120px 56px' }}>
        <path d="M120 56 C88 14 40 24 54 62 C62 86 100 72 120 56Z" fill={col.a} stroke={col.c} strokeOpacity="0.25" />
        <path d="M120 56 C152 14 200 24 186 62 C178 86 140 72 120 56Z" fill={col.a} stroke={col.c} strokeOpacity="0.25" />
        <path d="M120 56 C96 40 68 44 70 58" fill="none" stroke={col.b} strokeWidth="2.5" opacity="0.7" />
        <path d="M120 56 C144 40 172 44 170 58" fill="none" stroke={col.b} strokeWidth="2.5" opacity="0.7" />
        <path d="M114 60 Q100 110 86 150 L98 146 L104 156 Q114 110 120 64Z" fill={col.a} opacity="0.95" />
        <path d="M126 60 Q140 110 154 150 L142 146 L136 156 Q126 110 120 64Z" fill={col.a} opacity="0.95" />
        <ellipse cx="120" cy="57" rx="11" ry="13" fill={col.b} stroke={col.c} strokeOpacity="0.2" />
      </g>
      <FlowerRun cx={-150} cy={150} r={190} from={-28} to={26} seed={41} col={col} step={4} />
      <FlowerRun cx={390} cy={150} r={190} from={154} to={208} seed={43} col={col} step={4} />
    </>
  );
}

/** Arco de globos alrededor de un aro luminoso (15 años, cumpleaños, infantil, navidad). */
/** Globos metálicos con forma de número (la edad que se cumple). */
function FoilNumber({ age, col, y = 128, size = 78 }) {
  const text = String(Math.round(age));
  const fs = text.length > 2 ? size * 0.72 : size;
  return (
    <g className="sc-bob" style={{ animationDelay: '-0.7s' }}>
      <defs>
        <linearGradient id="sc-foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor={col.d} />
          <stop offset="0.7" stopColor={col.d} />
          <stop offset="1" stopColor="#7a5a1e" />
        </linearGradient>
      </defs>
      <text x="120" y={y + fs * 0.34} textAnchor="middle" fontFamily="'Fredoka', 'Inter', sans-serif" fontWeight="700" fontSize={fs} fill="url(#sc-foil)" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.4" letterSpacing="-2">
        {text}
      </text>
      <path d={`M120 ${y + fs * 0.42} q-4 14 2 26 q5 10 -2 22`} fill="none" stroke={col.e} strokeWidth="0.8" opacity="0.7" />
    </g>
  );
}

function BalloonArch({ col, age = null }) {
  const rand = rnd(77);
  const colors = [col.a, col.b, col.d, col.e, col.a, col.d];
  const balloons = [];
  for (let a = 196, i = 0; a >= -24; a -= 5.2, i += 1) {
    const ring = 84 + (rand() - 0.5) * 22;
    const [x, y] = onCircle(120, 124, ring, a - 180);
    balloons.push({ x, y, r: 7 + rand() * 9, fill: colors[Math.floor(rand() * colors.length)], i });
  }
  return (
    <>
      <circle cx="120" cy="124" r="70" fill={col.e} opacity="0.1" />
      <circle cx="120" cy="124" r="70" fill="none" stroke={col.d} strokeWidth="2" className="sc-glow" />
      <g className="sc-twinkle">
        {[...Array(10)].map((_, i) => {
          const [x, y] = onCircle(120, 124, 56, i * 36);
          return <circle key={i} cx={x} cy={y} r="1.3" fill={col.d} />;
        })}
      </g>
      <g className="sc-bob">
        {balloons
          .sort((p, q) => p.r - q.r)
          .map((b) => (
            <Balloon key={b.i} x={b.x} y={b.y} r={b.r} fill={b.fill} />
          ))}
      </g>
      {age ? <FoilNumber age={age} col={col} /> : null}
      <Leaf x={52} y={206} rot={-120} len={22} fill={col.c} />
      <Leaf x={60} y={210} rot={-60} len={20} fill={col.c} />
      <Leaf x={186} y={208} rot={-50} len={20} fill={col.c} />
    </>
  );
}

/** Árbol de Navidad con luces, esferas, estrella y regalos. */
function XmasTree({ col }) {
  const rand = rnd(13);
  const balls = [];
  const lights = [];
  for (let i = 0; i < 22; i += 1) {
    const yy = 64 + rand() * 120;
    const half = ((yy - 40) / 150) * 62;
    balls.push({ x: 120 + (rand() - 0.5) * half * 1.6, y: yy, r: 3 + rand() * 3, f: rand() < 0.55 ? col.a : col.d, i });
  }
  for (let i = 0; i < 26; i += 1) {
    const yy = 58 + i * 5;
    const half = ((yy - 40) / 150) * 62;
    lights.push({ x: 120 + Math.sin(i * 1.3) * half * 0.85, y: yy, i });
  }
  return (
    <>
      <ellipse cx="120" cy="214" rx="92" ry="10" fill={col.c} opacity="0.35" />
      <path d="M120 34 L168 104 L148 104 L186 158 L162 158 L200 200 L40 200 L78 158 L54 158 L92 104 L72 104Z" fill={col.c} />
      <path d="M120 34 L168 104 L148 104 L186 158 L162 158 L200 200 L120 200Z" fill="#000" opacity="0.14" />
      <rect x="111" y="200" width="18" height="14" fill={col.d} opacity="0.7" />
      <path d="M86 100 Q120 116 154 96 M70 152 Q122 172 176 146 M60 192 Q120 206 186 186" fill="none" stroke={col.d} strokeWidth="1.4" opacity="0.8" />
      {balls.map((b) => (
        <Balloon key={b.i} x={b.x} y={b.y} r={b.r} fill={b.f} />
      ))}
      <g>
        {lights.map((l) => (
          <circle key={l.i} cx={l.x} cy={l.y} r="1.6" fill={col.e} className="sc-twinkle" style={{ animationDelay: `${-(l.i % 7) * 0.35}s` }} />
        ))}
      </g>
      <g className="sc-glow" style={{ transformOrigin: '120px 30px' }}>
        <path d="M120 16 L124.5 27 L136 28 L127 35.5 L130 47 L120 40.5 L110 47 L113 35.5 L104 28 L115.5 27Z" fill={col.d} />
      </g>
      <g>
        <rect x="52" y="194" width="30" height="22" rx="2" fill={col.a} />
        <rect x="64" y="194" width="6" height="22" fill={col.d} />
        <path d="M67 194 C58 184 54 192 67 194 C76 184 80 192 67 194Z" fill={col.d} />
        <rect x="160" y="198" width="26" height="18" rx="2" fill={col.e} />
        <rect x="170" y="198" width="6" height="18" fill={col.a} />
        <rect x="88" y="204" width="20" height="12" rx="2" fill={col.d} />
      </g>
    </>
  );
}

/** Chimenea encendida con calcetines y coronas (Navidad en familia). */
function Fireplace({ col }) {
  const wreath = (x, y, s) => (
    <g transform={`translate(${x} ${y})`} className="sc-swing" style={{ transformOrigin: `${x}px ${y - 30}px` }}>
      <line x1="0" y1={-30} x2="0" y2={-s} stroke={col.d} strokeWidth="0.8" />
      {[...Array(14)].map((_, i) => {
        const [cx, cy] = onCircle(0, 0, s, i * (360 / 14));
        return <circle key={i} cx={cx} cy={cy} r={s * 0.28} fill={i % 2 ? col.a : col.c} />;
      })}
      <path d={`M0 ${-s} C${-8} ${-s - 9} ${-10} ${-s + 2} 0 ${-s} C8 ${-s - 9} 10 ${-s + 2} 0 ${-s}Z`} fill={col.e} />
    </g>
  );
  return (
    <>
      <rect x="30" y="96" width="180" height="120" fill={col.e} />
      <rect x="22" y="88" width="196" height="12" rx="2" fill={col.e} stroke={col.d} strokeOpacity="0.35" />
      <path d="M62 216 L62 138 Q120 112 178 138 L178 216Z" fill="#1d1210" />
      <g className="sc-flicker" style={{ transformOrigin: '120px 206px' }}>
        <path d="M96 206 C92 180 110 176 106 156 C124 170 118 150 128 140 C130 162 150 170 144 206Z" fill={col.d} />
        <path d="M106 206 C104 188 116 186 114 172 C126 184 124 170 130 164 C132 182 140 188 136 206Z" fill={col.b} />
      </g>
      <rect x="84" y="204" width="72" height="8" rx="4" fill="#5b3a26" />
      <path d="M24 90 Q70 108 120 92 Q170 108 216 90" fill="none" stroke={col.c} strokeWidth="9" strokeLinecap="round" />
      {[...Array(9)].map((_, i) => (
        <circle key={i} cx={34 + i * 22} cy={96 + Math.sin(i) * 4} r="2" fill={i % 2 ? col.d : col.a} className="sc-twinkle" style={{ animationDelay: `${-i * 0.4}s` }} />
      ))}
      <g className="sc-swing" style={{ transformOrigin: '48px 100px' }}>
        <path d="M40 100 L58 100 L58 132 Q58 146 44 146 L32 146 Q26 138 36 134 L40 132Z" fill={col.a} />
        <rect x="38" y="100" width="22" height="8" rx="2" fill={col.e} stroke={col.d} strokeOpacity="0.3" />
      </g>
      <g className="sc-swing sc-swing--b" style={{ transformOrigin: '196px 100px' }}>
        <path d="M188 100 L206 100 L206 132 Q206 146 192 146 L180 146 Q174 138 184 134 L188 132Z" fill={col.c} />
        <rect x="186" y="100" width="22" height="8" rx="2" fill={col.e} stroke={col.d} strokeOpacity="0.3" />
      </g>
      {wreath(78, 54, 12)}
      {wreath(120, 44, 14)}
      {wreath(162, 54, 12)}
      <rect x="198" y="70" width="6" height="18" fill={col.e} />
      <ellipse cx="201" cy="66" rx="2.4" ry="4" fill={col.d} className="sc-flicker" style={{ transformOrigin: '201px 70px' }} />
    </>
  );
}

/** Brindis con champaña y fuegos artificiales (Año Nuevo, graduación, fiestas). */
function Champagne({ col, age = null }) {
  const burst = (x, y, r, color, delay) => (
    <g transform={`translate(${x} ${y})`}>
      <g className="sc-burst" style={{ animationDelay: delay }}>
        {[...Array(12)].map((_, i) => {
          const [x2, y2] = onCircle(0, 0, r, i * 30);
          const [x1, y1] = onCircle(0, 0, r * 0.35, i * 30);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.6" strokeLinecap="round" />;
        })}
      </g>
    </g>
  );
  const flute = (rot, ox) => (
    <g transform={`rotate(${rot} ${ox} 210)`}>
      <path d={`M${ox - 15} 70 L${ox + 15} 70 L${ox + 10} 140 Q${ox} 152 ${ox - 10} 140Z`} fill={col.e} opacity="0.22" stroke={col.e} strokeOpacity="0.7" />
      <path d={`M${ox - 13} 92 L${ox + 13} 92 L${ox + 9.5} 138 Q${ox} 149 ${ox - 9.5} 138Z`} fill={col.d} opacity="0.85" />
      <rect x={ox - 1.2} y="148" width="2.4" height="54" fill={col.e} opacity="0.8" />
      <ellipse cx={ox} cy="204" rx="16" ry="4" fill={col.e} opacity="0.8" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={ox - 5 + i * 3.5} cy="134" r="1.3" fill="#fff" className="sc-rise" style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
    </g>
  );
  return (
    <>
      {burst(60, 52, 30, col.a, '0s')}
      {burst(178, 40, 24, col.d, '-1.2s')}
      {burst(196, 104, 18, col.b, '-0.6s')}
      {burst(40, 120, 16, col.d, '-1.8s')}
      {age ? (
        <text x="120" y="190" textAnchor="middle" fontFamily="'Playfair Display', serif" fontWeight="800" fontSize="88" fill="none" stroke={col.d} strokeWidth="2" opacity="0.85" className="sc-glow">
          {Math.round(age)}
        </text>
      ) : null}
      {flute(-14, 104)}
      {flute(14, 136)}
      <g className="sc-glow" style={{ transformOrigin: '120px 76px' }}>
        <path d="M120 62 L123 72 L133 75 L123 78 L120 88 L117 78 L107 75 L117 72Z" fill={col.d} />
      </g>
    </>
  );
}

/** Ramo redondo de flores con lazo (bautizo, aniversario, día especial). */
function Bouquet({ col }) {
  return (
    <>
      <path d="M108 150 L96 214 L144 214 L132 150Z" fill={col.c} opacity="0.75" />
      <path d="M100 180 Q120 196 140 180 L146 198 Q120 210 94 198Z" fill={col.e} />
      <path d="M120 190 C100 176 92 204 118 196 M122 190 C142 176 150 204 124 196" fill="none" stroke={col.d} strokeWidth="2.2" />
      <g className="sc-sway" style={{ transformOrigin: '120px 170px' }}>
        <FlowerRun cx={120} cy={110} r={44} from={0} to={360} seed={61} col={col} step={14} big={1.25} />
        <FlowerRun cx={120} cy={110} r={22} from={0} to={360} seed={67} col={col} step={30} big={1.3} />
        <Rose x={120} y={110} r={12} fill={col.a} shade={col.c} />
      </g>
    </>
  );
}

/** Llama de vela (se apaga y sale humito cuando `blown`). */
function Flame({ x, y, blown, i = 0 }) {
  return blown ? (
    <g className="sc-smoke" style={{ animationDelay: `${-i * 0.2}s` }}>
      <path d={`M${x} ${y + 4} q-3 -6 0 -10 q3 -5 0 -10`} fill="none" stroke="#b9b3c4" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
    </g>
  ) : (
    <g>
      <ellipse cx={x} cy={y} rx="7" ry="9" fill="#ffd34d" opacity="0.22" className="sc-twinkle" />
      <ellipse cx={x} cy={y} rx="3.4" ry="6" fill="#ffcc4d" className="sc-flicker" style={{ transformOrigin: `${x}px ${y + 6}px`, animationDelay: `${-i * 0.3}s` }} />
      <ellipse cx={x} cy={y + 1.5} rx="1.4" ry="2.6" fill="#fff6d0" />
    </g>
  );
}

/**
 * Pastel de tres pisos (cumpleaños, infantil). Con `age`: hasta 10 años, una velita por año;
 * desde 11, velas con forma de número. `blown` = velas apagadas (al soplar).
 */
function Cake({ col, age = null, blown = false }) {
  const tier = (y, w, h, fill, drip) => (
    <g>
      <rect x={120 - w / 2} y={y} width={w} height={h} rx="6" fill={fill} />
      <path
        d={`M${120 - w / 2} ${y + 6} ${[...Array(Math.round(w / 12))]
          .map((_, i) => `Q${120 - w / 2 + i * 12 + 6} ${y + 18 + (i % 2) * 6} ${120 - w / 2 + (i + 1) * 12} ${y + 6}`)
          .join(' ')} L${120 + w / 2} ${y} L${120 - w / 2} ${y}Z`}
        fill={drip}
      />
    </g>
  );
  const rand = rnd(5);
  const n = Number.isFinite(age) && age > 0 ? Math.round(age) : null;
  let candles;
  if (n && n > 10) {
    const digits = String(n).split('');
    const w = 24;
    const x0 = 120 - ((digits.length - 1) * w) / 2;
    candles = digits.map((d, i) => (
      <g key={i}>
        <text x={x0 + i * w} y="78" textAnchor="middle" fontFamily="'Fredoka', 'Inter', sans-serif" fontWeight="700" fontSize="34" fill={col.d} stroke="#fff" strokeWidth="1.5" paintOrder="stroke">
          {d}
        </text>
        <rect x={x0 + i * w - 0.6} y="44" width="1.2" height="9" fill="#4a3b2a" />
        <Flame x={x0 + i * w} y={38} blown={blown} i={i} />
      </g>
    ));
  } else {
    const count = n || 3;
    const span = Math.min(64, 12 + count * 7);
    candles = [...Array(count)].map((_, i) => {
      const x = count === 1 ? 120 : 120 - span / 2 + (span * i) / (count - 1);
      const y = 56 + (i % 2) * 3;
      return (
        <g key={i}>
          <rect x={x - 2.2} y={y} width="4.4" height={78 - y} rx="1.5" fill={[col.a, col.d, col.c][i % 3]} />
          <path d={`M${x - 2.2} ${y + 5} l4.4 -2 M${x - 2.2} ${y + 11} l4.4 -2`} stroke="#fff" strokeWidth="1" opacity="0.7" />
          <Flame x={x} y={y - 6} blown={blown} i={i} />
        </g>
      );
    });
  }
  return (
    <>
      <ellipse cx="120" cy="214" rx="90" ry="9" fill={col.d} opacity="0.55" />
      {tier(160, 150, 52, col.e, col.a)}
      {tier(116, 112, 46, col.b, col.e)}
      {tier(78, 74, 40, col.e, col.a)}
      {[...Array(22)].map((_, i) => (
        <rect key={i} x={54 + rand() * 132} y={124 + rand() * 84} width="5" height="1.8" rx="1" fill={[col.a, col.d, col.c][i % 3]} transform={`rotate(${rand() * 180} ${60 + i * 6} 170)`} />
      ))}
      {[...Array(9)].map((_, i) => (
        <circle key={`p${i}`} cx={50 + i * 17.5} cy="164" r="3" fill={i % 2 ? col.d : col.e} stroke={col.d} strokeWidth="0.6" />
      ))}
      {candles}
    </>
  );
}

/** Globos aerostáticos entre nubes (infantil, baby shower). */
function HotAir({ col }) {
  const air = (x, y, s, c1, c2, delay) => (
    <g className="sc-bob" style={{ animationDelay: delay }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0 -34 C24 -34 30 -10 18 8 L6 22 L-6 22 L-18 8 C-30 -10 -24 -34 0 -34Z" fill={c1} />
        <path d="M0 -34 C10 -34 12 -10 7 8 L3 22 L-3 22 L-7 8 C-12 -10 -10 -34 0 -34Z" fill={c2} />
        <path d="M-6 22 L-5 32 M6 22 L5 32" stroke={col.c} strokeWidth="1" />
        <rect x="-6" y="31" width="12" height="9" rx="2" fill={col.d} />
        <ellipse cx="-8" cy="-20" rx="4" ry="7" fill="#fff" opacity="0.3" />
      </g>
    </g>
  );
  const cloud = (x, y, s) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={col.e}>
      <circle cx="0" cy="0" r="12" />
      <circle cx="14" cy="-6" r="14" />
      <circle cx="30" cy="0" r="11" />
      <rect x="0" y="0" width="30" height="11" />
    </g>
  );
  return (
    <>
      <g className="sc-drift">{cloud(18, 70, 1)}</g>
      <g className="sc-drift sc-drift--b">{cloud(166, 160, 1.2)}</g>
      {air(122, 92, 1.75, col.a, col.b, '0s')}
      {air(56, 150, 1, col.b, col.e, '-1.4s')}
      {air(190, 66, 0.9, col.d, col.a, '-2.4s')}
      <g className="sc-drift">{cloud(70, 196, 1.1)}</g>
    </>
  );
}

/** Laureles dorados con birrete y diploma (graduación). */
function Laurel({ col, center = 'cap' }) {
  const branch = (dir) => {
    const leaves = [];
    for (let i = 0; i < 11; i += 1) {
      const a = 120 + i * 12;
      const [x, y] = onCircle(120, 120, 80, dir > 0 ? a : 180 - a);
      leaves.push(<Leaf key={`o${i}`} x={x} y={y} rot={(dir > 0 ? a : 180 - a) + (dir > 0 ? -60 : 60) + 180} len={20} fill={col.d} />);
      leaves.push(<Leaf key={`i${i}`} x={x} y={y} rot={(dir > 0 ? a : 180 - a) + (dir > 0 ? 50 : -50) + 180} len={16} fill={col.d} opacity="0.75" />);
    }
    return leaves;
  };
  return (
    <>
      <path d="M58 170 A80 80 0 0 1 64 64" fill="none" stroke={col.d} strokeWidth="1.6" transform="rotate(0)" />
      <path d="M182 170 A80 80 0 0 0 176 64" fill="none" stroke={col.d} strokeWidth="1.6" />
      {branch(1)}
      {branch(-1)}
      {center === 'cap' ? (
        <g className="sc-bob">
          <path d="M120 70 L172 92 L120 114 L68 92Z" fill={col.c} stroke={col.d} strokeWidth="1" />
          <path d="M90 102 L90 126 Q120 142 150 126 L150 102 L120 114Z" fill={col.c} />
          <g className="sc-swing" style={{ transformOrigin: '120px 92px' }}>
            <path d="M120 92 L156 100 L156 126" fill="none" stroke={col.d} strokeWidth="1.6" />
            <path d="M152 126 L160 126 L162 140 L150 140Z" fill={col.d} />
          </g>
          <circle cx="120" cy="92" r="3" fill={col.d} />
        </g>
      ) : (
        <g className="sc-bob">
          <path d="M96 76 L144 76 L140 112 Q120 132 100 112Z" fill={col.d} />
          <path d="M96 82 Q78 82 82 98 Q86 110 100 108 M144 82 Q162 82 158 98 Q154 110 140 108" fill="none" stroke={col.d} strokeWidth="4" />
          <rect x="114" y="122" width="12" height="16" fill={col.d} />
          <rect x="102" y="138" width="36" height="9" rx="2" fill={col.c} stroke={col.d} />
          <path d="M120 86 L123 94 L131 95 L125 100 L127 108 L120 104 L113 108 L115 100 L109 95 L117 94Z" fill={col.e} />
        </g>
      )}
      <g transform="translate(120 172)">
        <rect x="-34" y="-7" width="68" height="14" rx="7" fill={col.e} />
        <circle cx="-34" cy="0" r="7" fill={col.b} />
        <circle cx="34" cy="0" r="7" fill={col.b} />
        <rect x="-5" y="-9" width="10" height="18" fill={col.a} />
        <path d="M-2 9 L-6 22 L0 18 L6 22 L2 9Z" fill={col.a} />
      </g>
    </>
  );
}

const Trophy = (props) => <Laurel {...props} center="trophy" />;

/** Ciudad iluminada de noche (corporativo, graduación). */
function Skyline({ col }) {
  const rand = rnd(29);
  const blds = [];
  let x = 10;
  while (x < 230) {
    const w = 14 + rand() * 18;
    const h = 40 + rand() * 110;
    blds.push({ x, w, h });
    x += w + 2;
  }
  return (
    <>
      <circle cx="176" cy="58" r="18" fill={col.e} opacity="0.85" className="sc-glow" style={{ transformOrigin: '176px 58px' }} />
      <g className="sc-twinkle">
        {[...Array(12)].map((_, i) => (
          <circle key={i} cx={14 + rand() * 212} cy={18 + rand() * 60} r={0.6 + rand()} fill={col.e} />
        ))}
      </g>
      {blds.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={200 - b.h} width={b.w} height={b.h} fill={col.c} opacity={0.8 + (i % 3) * 0.07} />
          {[...Array(Math.floor(b.h / 12))].map((_, r) =>
            [...Array(Math.floor(b.w / 7))].map((__, cIdx) =>
              rand() < 0.42 ? (
                <rect
                  key={`${r}-${cIdx}`}
                  x={b.x + 3 + cIdx * 7}
                  y={200 - b.h + 6 + r * 12}
                  width="3.4"
                  height="5"
                  fill={rand() < 0.75 ? col.d : col.a}
                  className={rand() < 0.2 ? 'sc-twinkle' : undefined}
                  style={{ animationDelay: `${-rand() * 3}s` }}
                />
              ) : null
            )
          )}
        </g>
      ))}
      <rect x="0" y="200" width="240" height="2" fill={col.d} opacity="0.8" />
      <rect x="0" y="204" width="240" height="20" fill={col.c} opacity="0.25" />
    </>
  );
}

/** Carpa de circo con banderines (infantil). */
function Circus({ col }) {
  return (
    <>
      <path d="M10 40 Q60 62 120 44 Q180 62 230 40" fill="none" stroke={col.d} strokeWidth="1" />
      {[...Array(10)].map((_, i) => (
        <path key={i} d={`M${18 + i * 22} ${46 + Math.sin((i / 9) * Math.PI) * 8} l10 0 l-5 12Z`} fill={[col.a, col.b, col.d][i % 3]} className="sc-swing" style={{ transformOrigin: `${23 + i * 22}px 46px`, animationDelay: `${-i * 0.2}s` }} />
      ))}
      <path d="M120 58 L200 140 L40 140Z" fill={col.a} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M120 58 L${60 + i * 40} 140 L${80 + i * 40} 140Z`} fill={col.e} />
      ))}
      <rect x="48" y="140" width="144" height="70" fill={col.e} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={48 + i * 24} y="140" width="12" height="70" fill={col.a} />
      ))}
      <path d="M100 210 L100 168 Q120 150 140 168 L140 210Z" fill={col.c} />
      <path d="M40 140 Q66 156 94 140 Q120 156 146 140 Q172 156 200 140" fill={col.d} />
      <line x1="120" y1="58" x2="120" y2="36" stroke={col.c} strokeWidth="2" />
      <path d="M120 36 L136 41 L120 46Z" fill={col.b} className="sc-swing" style={{ transformOrigin: '120px 41px' }} />
      <g className="sc-twinkle">
        <path d="M30 100 l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 l5 -1Z" fill={col.d} />
        <path d="M210 96 l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 l5 -1Z" fill={col.d} />
      </g>
    </>
  );
}

/** Arcoíris entre nubes (baby shower, infantil). */
function RainbowClouds({ col }) {
  const bands = [col.a, col.d, col.b, col.c];
  return (
    <>
      {bands.map((c, i) => (
        <path key={i} d={`M${34 + i * 12} 170 A${86 - i * 12} ${86 - i * 12} 0 0 1 ${206 - i * 12} 170`} fill="none" stroke={c} strokeWidth="11" strokeLinecap="round" />
      ))}
      {[
        [36, 172, 1.2],
        [204, 172, 1.2],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill={col.e} className="sc-bob" style={{ animationDelay: `${-i}s` }}>
          <circle cx="-14" cy="0" r="12" />
          <circle cx="0" cy="-8" r="15" />
          <circle cx="15" cy="0" r="12" />
          <rect x="-14" y="0" width="29" height="12" rx="6" />
        </g>
      ))}
      <g className="sc-twinkle">
        {[
          [60, 60],
          [180, 52],
          [120, 30],
          [36, 112],
          [208, 110],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 6} L${x + 1.6} ${y - 1.6} L${x + 6} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 6} L${x - 1.6} ${y + 1.6} L${x - 6} ${y} L${x - 1.6} ${y - 1.6}Z`} fill={col.d} />
        ))}
      </g>
      <g className="sc-bob" style={{ animationDelay: '-0.8s' }}>
        <path d="M120 150 C106 136 92 150 120 172 C148 150 134 136 120 150Z" fill={col.a} />
      </g>
    </>
  );
}

const SCENE_COMPONENTS = {
  'floral-arch': FloralArch,
  'garden-doors': GardenDoors,
  'bow-drape': BowDrape,
  'balloon-arch': BalloonArch,
  'xmas-tree': XmasTree,
  fireplace: Fireplace,
  champagne: Champagne,
  bouquet: Bouquet,
  cake: Cake,
  'hot-air': HotAir,
  laurel: Laurel,
  trophy: Trophy,
  skyline: Skyline,
  circus: Circus,
  rainbow: RainbowClouds,
};

export const SCENE_NAMES = Object.keys(SCENE_COMPONENTS);

/** Colores de la escena a partir del tema (look.sceneColors) con respaldo en la paleta. */
export function sceneColors(t) {
  const [a, b, c, d, e] = t.look.sceneColors ?? [];
  const p = t.palette;
  return {
    a: a ?? p.accent,
    b: b ?? p.accent2,
    c: c ?? (p.mode === 'dark' ? '#0f3b2c' : '#7d9b74'),
    d: d ?? '#d8b25a',
    e: e ?? '#fffaf2',
  };
}

/**
 * Ilustración de escena. `name` = clave de SCENE_COMPONENTS; `col` = colores {a,b,c,d,e}.
 * `open` (opcional) activa la animación de apertura (puertas que se abren, etc.).
 */
const SceneArt = memo(function SceneArt({ name, col, className = '', open = false, paused = false, age = null, blown = false }) {
  const Comp = SCENE_COMPONENTS[name];
  if (!Comp) return null;
  return (
    <svg
      viewBox="0 0 240 240"
      className={`sc-art ${open ? 'is-open' : ''} ${paused ? 'is-paused' : ''} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <Comp col={col} age={age} blown={blown} />
    </svg>
  );
});

export default SceneArt;

/* ==========================================================================
   Adornos de borde (look.corners): flores en las esquinas, encaje y banderines.
   'flowers' | 'lace' | 'flowers-lace' | 'bunting'
   ========================================================================== */

/** Encaje: festón con calados a lo largo de los dos bordes de la esquina. */
function LaceCorner({ col }) {
  const items = [];
  for (let i = 0; i < 12; i += 1) {
    const x = i * 17;
    // borde superior
    items.push(
      <g key={`t${i}`}>
        <path d={`M${x} 16 a8.5 8.5 0 0 0 17 0`} fill={col.e} stroke={col.d} strokeWidth="0.9" />
        <path d={`M${x + 3} 16 a5.5 5.5 0 0 0 11 0`} fill="none" stroke={col.d} strokeWidth="0.6" strokeDasharray="1.2 1.6" />
        <circle cx={x + 8.5} cy="19" r="1.8" fill="none" stroke={col.d} strokeWidth="0.8" />
        <circle cx={x + 8.5} cy="8" r="2.4" fill="none" stroke={col.d} strokeWidth="0.7" />
        <path d={`M${x + 8.5} 3.5 l1.2 2.2 l-1.2 2.2 l-1.2 -2.2Z`} fill={col.d} opacity="0.8" />
      </g>
    );
    // borde izquierdo
    items.push(
      <g key={`l${i}`}>
        <path d={`M16 ${x} a8.5 8.5 0 0 1 0 17`} fill={col.e} stroke={col.d} strokeWidth="0.9" />
        <path d={`M16 ${x + 3} a5.5 5.5 0 0 1 0 11`} fill="none" stroke={col.d} strokeWidth="0.6" strokeDasharray="1.2 1.6" />
        <circle cx="19" cy={x + 8.5} r="1.8" fill="none" stroke={col.d} strokeWidth="0.8" />
        <circle cx="8" cy={x + 8.5} r="2.4" fill="none" stroke={col.d} strokeWidth="0.7" />
      </g>
    );
  }
  return (
    <g>
      <rect x="0" y="0" width="204" height="16" fill={col.e} opacity="0.96" />
      <rect x="0" y="0" width="16" height="204" fill={col.e} opacity="0.96" />
      {items}
      <path d="M0 16 H204 M16 0 V204" stroke={col.d} strokeWidth="0.8" opacity="0.9" />
    </g>
  );
}

/** Ramo de flores y hojas que nace en la esquina (rosas grandes, flores pequeñas y follaje). */
function FlowerCorner({ col, seed }) {
  const rand = rnd(seed);
  const leaves = [];
  for (let i = 0; i < 16; i += 1) {
    const along = 30 + i * 9;
    const side = i % 2;
    const [x, y] = side ? [along, 14 + rand() * 14] : [14 + rand() * 14, along];
    leaves.push(<Leaf key={i} x={x} y={y} rot={side ? (rand() - 0.5) * 70 : 90 + (rand() - 0.5) * 70} len={16 + rand() * 12} fill={col.c} opacity={0.7 + rand() * 0.3} />);
  }
  const roses = [
    [26, 26, 17, col.a],
    [58, 18, 12, col.b],
    [18, 58, 12, col.b],
    [52, 48, 10, col.a],
    [86, 16, 8, col.a],
    [16, 86, 8, col.a],
  ];
  return (
    <g className="sc-sway" style={{ transformOrigin: '0px 0px' }}>
      <FlowerRun cx={0} cy={0} r={96} from={2} to={88} seed={seed + 3} col={col} step={11} />
      {leaves}
      <Leaf x={40} y={40} rot={45} len={34} fill={col.c} />
      <Leaf x={30} y={44} rot={70} len={28} fill={col.c} opacity="0.85" />
      <Leaf x={44} y={30} rot={20} len={28} fill={col.c} opacity="0.85" />
      {roses.map(([x, y, r, f], i) => (
        <Rose key={i} x={x} y={y} r={r} fill={f} shade={col.c} />
      ))}
      <Blossom x={72} y={34} r={7} fill={col.e} center={col.d} />
      <Blossom x={34} y={72} r={7} fill={col.e} center={col.d} />
      <Blossom x={104} y={30} r={5} fill={col.e} center={col.d} />
      <Blossom x={30} y={104} r={5} fill={col.e} center={col.d} />
      <Pampas x={60} y={60} rot={45} len={46} fill={col.b} />
    </g>
  );
}

/** Banderines "FELIZ CUMPLE" de lado a lado (cumpleaños e infantiles). */
function Bunting({ col }) {
  const word = 'FELIZ CUMPLE'.split('');
  const n = word.length;
  return (
    <svg viewBox="0 0 360 64" className="sc-bunting" aria-hidden="true" focusable="false">
      <path d="M0 6 Q180 34 360 6" fill="none" stroke={col.d} strokeWidth="1.2" />
      {word.map((ch, i) => {
        if (ch === ' ') return null;
        const x = 14 + i * ((360 - 28) / (n - 1));
        const tt = x / 360;
        const y = 6 + 56 * tt * (1 - tt) - 1;
        return (
          <g key={i} className="sc-swing" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${-i * 0.25}s` }}>
            <path d={`M${x - 12} ${y} L${x + 12} ${y} L${x} ${y + 30}Z`} fill={[col.a, col.d, col.b, col.c][i % 4]} />
            <text x={x} y={y + 14} textAnchor="middle" fontFamily="'Fredoka', 'Inter', sans-serif" fontWeight="700" fontSize="11" fill="#fff">
              {ch}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const CORNER_POS = ['tl', 'tr', 'bl', 'br'];

/** Capa de adornos de borde del tema (no recibe toques). */
export function CornerDecor({ t }) {
  if (!t.look.corners) return null;
  return <CornerArt type={t.look.corners} col={sceneColors(t)} />;
}

/** Adornos de borde a partir del tipo y los colores (también en las vistas previas del catálogo). */
export function CornerArt({ type, col }) {
  if (!type) return null;
  if (type === 'bunting') {
    return (
      <div className="sc-corners" aria-hidden="true">
        <Bunting col={col} />
      </div>
    );
  }
  const lace = type === 'lace' || type === 'flowers-lace';
  const flowers = type === 'flowers' || type === 'flowers-lace';
  return (
    <div className="sc-corners" aria-hidden="true">
      {CORNER_POS.map((pos, i) => (
        <svg key={pos} viewBox="0 0 200 200" className={`sc-corner sc-corner--${pos} ${flowers && (pos === 'tl' || pos === 'br') ? 'is-big' : ''}`} focusable="false">
          {lace && <LaceCorner col={col} />}
          {flowers && (pos === 'tl' || pos === 'br' || !lace) && <FlowerCorner col={col} seed={11 + i * 13} />}
        </svg>
      ))}
    </div>
  );
}
