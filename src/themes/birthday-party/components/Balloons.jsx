import { useEffect, useRef, useState } from 'react';
import { ConfettiLayer, useConfetti } from './Confetti';
import { PARTY_COLORS } from './Decorations';

// Posiciones finales (arriba de la invitación). Valores fijos = render determinista.
const LEFTS = [5, 16, 27, 38, 49, 60, 71, 82, 92];
const WIDTHS = [44, 50, 46, 54, 48, 52, 44, 50, 46];

const INITIAL = LEFTS.map((left, i) => ({
  slot: i,
  left: `${left}%`,
  ty: i % 2 === 0 ? 36 : 62, // px desde arriba
  w: WIDTHS[i],
  c: PARTY_COLORS[i % PARTY_COLORS.length],
  rise: 3.4 + (i % 4) * 0.45,
  gen: 0,
  popped: false
}));

/**
 * Globos que aparecen desde abajo, suben hasta la parte superior de la invitación
 * y se quedan flotando ahí (balanceándose). Al tocarlos revientan con confeti y,
 * un momento después, otro globo vuelve a subir a ocupar su lugar.
 */
export default function Balloons() {
  const [balloons, setBalloons] = useState(INITIAL);
  const [bursts, fire] = useConfetti();
  const timers = useRef([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const pop = (e, slot) => {
    const rect = e.currentTarget.getBoundingClientRect();
    fire(rect.left + rect.width / 2, rect.top + rect.height * 0.4);
    setBalloons((list) => list.map((b) => (b.slot === slot ? { ...b, popped: true } : b)));

    const t = setTimeout(() => {
      setBalloons((list) =>
        list.map((b) => (b.slot === slot ? { ...b, popped: false, gen: b.gen + 1 } : b))
      );
    }, 1800);
    timers.current.push(t);
  };

  return (
    <>
      <div className="bp-balloons">
        {balloons.map((b) =>
          b.popped ? null : (
            <button
              key={`${b.slot}-${b.gen}`}
              type="button"
              className="bp-balloon"
              aria-label="Globo: tócalo para reventarlo"
              onClick={(e) => pop(e, b.slot)}
              style={{
                '--left': b.left,
                '--ty': `${b.ty}px`,
                '--w': `${b.w}px`,
                '--c': b.c,
                '--rise': `${b.rise}s`,
                '--d': b.gen === 0 ? `${b.slot * 0.2}s` : '0s',
                '--sx': `${((b.slot % 3) - 1) * 40}px`
              }}
            >
              <span className="bp-balloon-sway">
                <span className="bp-balloon-body" />
                <span className="bp-balloon-string" />
              </span>
            </button>
          )
        )}
      </div>
      <p className="bp-balloon-hint">Toca los globos para reventarlos</p>
      <ConfettiLayer bursts={bursts} />
    </>
  );
}
