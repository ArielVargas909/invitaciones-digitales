import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../../lib/motion.js';
import { Sparkles, Wine, GraduationCap, Cake, Flame } from 'lucide-react';

// Silueta vectorial de alta definición de la Quinceañera sosteniendo el vestido de gala
export const QuinceaneraSilhouetteSVG = ({ className, dressColor = 'currentColor', foldColor = '#FFFFFF' }) => (
  <svg viewBox="0 0 400 500" className={className} xmlns="http://www.w3.org/2000/svg">
    <g fill={dressColor}>
      {/* Moño alto con mechones */}
      <circle cx="182" cy="34" r="18" />
      <path d="M166,26 C160,16 175,10 186,16" stroke={dressColor} strokeWidth="2.5" fill="none" />
      <path d="M174,48 C166,52 165,60 170,64" stroke={dressColor} strokeWidth="2" fill="none" />
      {/* Cabeza de perfil mirando a la derecha */}
      <path d="M180,30 C202,28 218,40 218,56 C218,62 221,66 219,70 C217,74 218,78 215,82 C212,86 205,86 201,85 L202,98 L178,98 L180,76 C173,70 170,56 174,42 Z" />
      <path d="M214,42 C222,48 223,58 218,64" stroke={dressColor} strokeWidth="1.8" fill="none" />

      {/* Cuello, hombros, brazos extendidos y corsé entallado */}
      <path d="
        M178,95
        C168,100 152,102 142,108
        C132,115 124,138 114,156
        C102,175 76,184 56,196
        L48,206
        L64,204
        C86,194 114,184 128,166
        C138,150 146,130 154,122
        C156,142 164,162 168,180
        L232,180
        C236,162 244,142 246,122
        C254,130 262,150 272,166
        C286,184 314,194 336,204
        L352,206
        L344,196
        C324,184 298,175 286,156
        C276,138 268,115 258,108
        C248,102 232,100 222,95
        Z
      " />

      {/* Gran falda de gala sostenida por ambas manos con caída ondulada */}
      <path d="
        M168,178
        C150,202 132,248 110,252
        C88,255 72,226 54,200
        L10,335
        C14,348 34,355 32,374
        C30,396 42,415 58,430
        C76,448 92,462 104,468
        L102,478
        C128,486 154,490 182,484
        C212,480 250,488 286,478
        L284,468
        C300,448 320,425 342,398
        C362,374 374,358 370,342
        C366,332 356,326 358,318
        C362,312 378,320 392,314
        L346,200
        C328,226 312,255 290,252
        C268,248 250,202 232,178
        Z
      " />

      {/* Tacones en la base inferior */}
      <path d="M168,480 L172,496 L186,496 L188,482 Z" />
      <path d="M192,482 L192,498 L195,498 L196,482 Z" />
      <path d="M200,482 L201,498 L204,498 L204,482 Z" />
      <path d="M206,482 L210,498 L226,498 L222,480 Z" />
    </g>

    {/* Líneas de pliegues del vestido y espalda idénticas a la imagen */}
    <path d="M188,124 C185,136 186,148 190,156" stroke={foldColor} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M210,124 C213,136 212,148 208,156" stroke={foldColor} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M82,240 C94,264 112,272 130,266" stroke={foldColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M86,274 C100,290 118,292 132,282" stroke={foldColor} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M262,248 C282,272 304,276 322,268" stroke={foldColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M242,262 C264,296 292,312 318,310" stroke={foldColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M368,316 C352,324 354,336 368,342" stroke={foldColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </svg>
);

export default function InteractiveExperience({ tipoEvento = 'boda' }) {
  const prefersReducedMotion = useReducedMotion();
  // 1. Estado para BODA (Brindis y lluvia de pétalos/corazones)
  const [toasts, setToasts] = useState(0);
  const [petals, setPetals] = useState([]);

  // 2. Estado para 15 AÑOS (Cambio de color de vestido de la silueta y mariposas mágicas)
  const dressPalette = [
    { name: 'Dorado Imperial', color: '#D4AF37', glow: 'drop-shadow(0 0 18px rgba(212,175,55,0.65))' },
    { name: 'Rosa Princesa', color: '#EC4899', glow: 'drop-shadow(0 0 18px rgba(236,72,153,0.65))' },
    { name: 'Azul Cenicienta', color: '#38BDF8', glow: 'drop-shadow(0 0 18px rgba(56,189,248,0.65))' },
    { name: 'Lila Encantado', color: '#A855F7', glow: 'drop-shadow(0 0 18px rgba(168,85,247,0.65))' },
    { name: 'Silueta Clásica', color: '#1F2937', glow: 'drop-shadow(0 0 14px rgba(255,255,255,0.5))' }
  ];
  const [dressIdx, setDressIdx] = useState(0);
  const [butterflies, setButterflies] = useState([]);

  // 3. Estado para GRADUACIÓN (Lanzar birretes al aire)
  const [capsLaunched, setCapsLaunched] = useState(0);
  const [flyingCaps, setFlyingCaps] = useState([]);

  // 4. Estado para CUMPLEAÑOS (Soplar las 5 velitas del pastel)
  const [candles, setCandles] = useState([true, true, true, true, true]);

  // Acción Boda
  const handleWeddingToast = () => {
    setToasts((prev) => prev + 1);
    const newPetals = Array.from({ length: 8 }).map((_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 240 - 120,
      emoji: i % 2 === 0 ? '🌹' : '🥂'
    }));
    setPetals((prev) => [...prev, ...newPetals]);
    setTimeout(() => {
      setPetals((prev) => prev.slice(newPetals.length));
    }, 1800);
  };

  // Acción 15 Años
  const handleQuinceMagic = () => {
    setDressIdx((prev) => (prev + 1) % dressPalette.length);
    const newButterflies = Array.from({ length: 7 }).map((_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 220 - 110,
      y: -(Math.random() * 140 + 60),
      emoji: i % 2 === 0 ? '🦋' : '✨'
    }));
    setButterflies((prev) => [...prev, ...newButterflies]);
    setTimeout(() => {
      setButterflies((prev) => prev.slice(newButterflies.length));
    }, 1800);
  };

  // Acción Graduación
  const handleThrowCaps = () => {
    setCapsLaunched((prev) => prev + 1);
    const newCaps = Array.from({ length: 6 }).map((_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 220 - 110,
      rot: Math.random() * 360 - 180
    }));
    setFlyingCaps((prev) => [...prev, ...newCaps]);
    setTimeout(() => {
      setFlyingCaps((prev) => prev.slice(newCaps.length));
    }, 1600);
  };

  // Acción Cumpleaños
  const toggleCandle = (index) => {
    setCandles((prev) => prev.map((lit, i) => (i === index ? false : lit)));
  };
  const relightCandles = () => setCandles([true, true, true, true, true]);
  const allBlownOut = candles.every((c) => !c);

  // --- RENDERIZADO INTERACTIVO POR TIPO DE EVENTO ---
  if (tipoEvento === '15-anos') {
    const currentDress = dressPalette[dressIdx];
    return (
      <div className="relative my-3 p-4 rounded-2xl botanical-card flex flex-col items-center w-full max-w-sm">
        <p className="text-[11px] uppercase tracking-widest botanical-accent font-semibold mb-1">
          ✨ Interactivo: Toca la silueta para cambiar el vestido ✨
        </p>

        <div
          onClick={handleQuinceMagic}
          className="relative cursor-pointer group flex flex-col items-center py-1"
        >
          <motion.div
            key={dressIdx}
            initial={{ scale: 0.92, rotate: -2 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            style={{ filter: currentDress.glow }}
          >
            <QuinceaneraSilhouetteSVG
              className="w-36 h-44 md:w-44 md:h-52 transition-all duration-300 group-hover:scale-105"
              dressColor={currentDress.color}
              foldColor="#FFFFFF"
            />
          </motion.div>

          {/* Mariposas y destellos que salen al tocar */}
          <AnimatePresence>
            {butterflies.map((b) => (
              <motion.span
                key={b.id}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
                animate={{ opacity: 0, x: b.x, y: b.y, scale: 1.4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="pointer-events-none absolute top-1/2 left-1/2 text-xl"
              >
                {b.emoji}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={handleQuinceMagic}
          className="botanical-btn mt-1 px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm hover:opacity-90 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Estilo: {currentDress.name} (Toca para cambiar)
        </button>
      </div>
    );
  }

  if (tipoEvento === 'graduacion') {
    return (
      <div className="relative my-3 p-4 rounded-2xl botanical-card flex flex-col items-center w-full max-w-sm overflow-visible">
        <p className="text-[11px] uppercase tracking-widest botanical-accent font-semibold mb-2">
          🎓 Interactivo: ¡Celebra con la Promoción!
        </p>

        <button
          type="button"
          onClick={handleThrowCaps}
          className="botanical-btn px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-2 shadow-md active:scale-95 transition-transform"
        >
          <GraduationCap className="w-4 h-4" />
          ¡Lanzar Birrete al Aire! ({capsLaunched})
        </button>

        <AnimatePresence>
          {flyingCaps.map((cap) => (
            <motion.div
              key={cap.id}
              initial={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: -170, x: cap.x, rotate: cap.rot, scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="pointer-events-none absolute top-2 left-1/2 text-2xl"
            >
              🎓
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    );
  }

  if (tipoEvento === 'cumpleanos') {
    return (
      <div className="relative my-3 p-4 rounded-2xl botanical-card flex flex-col items-center w-full max-w-sm">
        <p className="text-[11px] uppercase tracking-widest botanical-accent font-semibold mb-2">
          🎂 {allBlownOut ? '¡Deseo pedido! 🎉 Feliz Cumpleaños' : 'Toca cada velita para soplarla y pedir un deseo'}
        </p>

        {/* Velitas interactivas */}
        <div className="flex items-end justify-center gap-4 my-2">
          {candles.map((isLit, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => toggleCandle(idx)}
              className="flex flex-col items-center group cursor-pointer"
              title="Toca para apagar la velita"
            >
              <div className="h-6 flex items-center justify-center">
                {isLit ? (
                  <motion.div
                    animate={prefersReducedMotion ? undefined : { scale: [1, 1.2, 1], rotate: [-4, 4, -4] }}
                    transition={prefersReducedMotion ? undefined : { repeat: Infinity, duration: 0.7 }}
                  >
                    <Flame className="w-5 h-5 text-amber-500 fill-amber-400 drop-shadow" aria-hidden="true" />
                  </motion.div>
                ) : (
                  <span className="text-xs opacity-50">💨</span>
                )}
              </div>
              <div className="w-3 h-8 rounded-t-sm bg-gradient-to-b from-pink-400 to-rose-500 border border-white shadow-sm" />
            </button>
          ))}
        </div>

        <div className="w-40 h-5 bg-amber-200 rounded-t-lg border-b-4 border-pink-400 flex items-center justify-center">
          <Cake className="w-3.5 h-3.5 text-rose-600" />
        </div>

        {allBlownOut && (
          <button
            type="button"
            onClick={relightCandles}
            className="botanical-btn mt-3 px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm"
          >
            🔥 Volver a encender velitas
          </button>
        )}
      </div>
    );
  }

  // Por defecto: BODA (Brindis de los Novios y lluvia de pétalos)
  return (
    <div className="relative my-3 p-4 rounded-2xl botanical-card flex flex-col items-center w-full max-w-sm overflow-visible">
      <p className="text-[11px] uppercase tracking-widest botanical-accent font-semibold mb-2">
        🥂 ¡Haz un brindis virtual por los novios!
      </p>

      <button
        type="button"
        onClick={handleWeddingToast}
        className="botanical-btn px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 shadow-md active:scale-95 transition-transform"
      >
        <Wine className="w-4 h-4" />
        ¡Chocar las Copas & Lanzar Pétalos! ({toasts})
      </button>

      <AnimatePresence>
        {petals.map((p) => (
          <motion.span
            key={p.id}
            initial={{ opacity: 1, y: 0, x: 0, scale: 0.7 }}
            animate={{ opacity: 0, y: -150, x: p.x, scale: 1.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="pointer-events-none absolute top-2 left-1/2 text-xl"
          >
            {p.emoji}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

