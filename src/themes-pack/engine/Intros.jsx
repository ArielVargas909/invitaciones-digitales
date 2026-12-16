import { useEffect, useRef, useState } from 'react';
import { ICONS } from './icons';
import { fmtDate } from './defaults';
import Particles from './Particles';
import { CornerDecor } from './Scenes';
import { BurstLayer, useBurst } from './Burst';

/** Temporizadores que se limpian solos al desmontar. */
export function useTimers() {
  const timers = useRef([]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);
  return (fn, ms) => {
    timers.current.push(setTimeout(fn, ms));
  };
}

export function Shell({ t, leaving, children, withParticles = true, className = '' }) {
  return (
    <div className={`eng-intro ${leaving ? 'is-leaving' : ''} ${className}`}>
      {withParticles && <Particles t={t} />}
      <CornerDecor t={t} />
      <div className="eng-intro-body">{children}</div>
    </div>
  );
}

export function Titles({ t, guestName }) {
  return (
    <>
      {guestName && (
        <p className="eng-guest-pill">
          Invitación para <strong>{guestName}</strong>
        </p>
      )}
      <p className="eng-intro-title">{t.intro.title}</p>
      <p className="eng-intro-name">{t.content.name}</p>
    </>
  );
}

/* ---------------- Sobre ---------------- */
export function EnvelopeIntro({ t, guestName = null, onReveal, onDone }) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const later = useTimers();
  const Icon = ICONS[t.look.icon] ?? ICONS.Sparkles;

  const go = () => {
    if (open) return;
    setOpen(true);
    later(onReveal, 900);
    later(() => setLeaving(true), 1500);
    later(onDone, 2500);
  };

  return (
    <Shell t={t} leaving={leaving}>
      <Titles t={t} guestName={guestName} />
      <div className="eng-env-wrap">
        <button
          type="button"
          onClick={go}
          className={`eng-env ${open ? 'is-open' : ''}`}
          aria-label="Abrir el sobre"
        >
          <span className="eng-env-back" />
          <span className="eng-flap" />
          <span className="eng-letter">
            <span className="eng-letter-k">{t.content.kicker}</span>
            <span className="eng-letter-n">{t.content.name}</span>
            <span className="eng-letter-l" />
            <span className="eng-letter-d">{fmtDate(t.content.date)}</span>
          </span>
          <span className="eng-pocket" />
          <span className="eng-env-seal">
            <Icon />
          </span>
        </button>
      </div>
      <p className="eng-intro-hint">{t.intro.hint}</p>
    </Shell>
  );
}

/* ---------------- Telón ---------------- */
export function CurtainIntro({ t, guestName = null, onReveal, onDone }) {
  const [open, setOpen] = useState(false);
  const later = useTimers();
  const Icon = ICONS[t.look.icon] ?? ICONS.Sparkles;

  const go = () => {
    if (open) return;
    setOpen(true);
    onReveal();
    later(onDone, 1900);
  };

  return (
    <div className={`eng-intro is-curtain ${open ? 'is-open' : ''}`}>
      <div className="eng-curt eng-curt--l" />
      <div className="eng-curt eng-curt--r" />
      <div className="eng-curt-rod" />
      <button type="button" onClick={go} className="eng-curt-btn" aria-label="Abrir el telón">
        <span className="eng-emblem eng-emblem--lg">
          <Icon />
        </span>
        {guestName && (
          <span className="eng-guest-pill">
            Invitación para <strong>{guestName}</strong>
          </span>
        )}
        <span className="eng-intro-title">{t.intro.title}</span>
        <span className="eng-intro-name">{t.content.name}</span>
        <span className="eng-intro-hint">{t.intro.hint}</span>
      </button>
    </div>
  );
}

/* ---------------- Regalo ---------------- */
export function GiftIntro({ t, guestName = null, onReveal, onDone }) {
  const [state, setState] = useState('idle'); // idle | shaking | open
  const [leaving, setLeaving] = useState(false);
  const [bursts, fire] = useBurst();
  const giftRef = useRef(null);
  const later = useTimers();

  const go = () => {
    if (state !== 'idle') return;
    setState('shaking');
    later(() => {
      setState('open');
      onReveal();
      const rect = giftRef.current?.getBoundingClientRect();
      if (rect) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height * 0.35;
        fire(cx, cy);
        later(() => fire(cx - rect.width * 0.35, cy + 20), 180);
        later(() => fire(cx + rect.width * 0.35, cy + 20), 340);
      }
    }, 750);
    later(() => setLeaving(true), 1900);
    later(onDone, 2900);
  };

  return (
    <Shell t={t} leaving={leaving}>
      <Titles t={t} guestName={guestName} />
      <button
        ref={giftRef}
        type="button"
        onClick={go}
        className={`eng-gift is-${state}`}
        aria-label="Abrir el regalo"
      >
        <span className="eng-gift-rays" />
        <span className="eng-gift-box" />
        <span className="eng-gift-lid">
          <span className="eng-bow" />
        </span>
      </button>
      <p className="eng-intro-hint">{t.intro.hint}</p>
      <BurstLayer bursts={bursts} colors={t.look.colors} />
    </Shell>
  );
}

/* ---------------- Sello / medallón ---------------- */
export function SealIntro({ t, guestName = null, onReveal, onDone }) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [bursts, fire] = useBurst();
  const medalRef = useRef(null);
  const later = useTimers();
  const Icon = ICONS[t.look.icon] ?? ICONS.Sparkles;

  const go = () => {
    if (open) return;
    setOpen(true);
    const rect = medalRef.current?.getBoundingClientRect();
    if (rect) fire(rect.left + rect.width / 2, rect.top + rect.height / 2);
    later(onReveal, 500);
    later(() => setLeaving(true), 1300);
    later(onDone, 2300);
  };

  return (
    <Shell t={t} leaving={leaving}>
      <Titles t={t} guestName={guestName} />
      <button
        ref={medalRef}
        type="button"
        onClick={go}
        className={`eng-medal ${open ? 'is-open' : ''}`}
        aria-label="Entrar a la invitación"
      >
        <span className="eng-medal-ring eng-medal-ring--outer" />
        <span className="eng-medal-ring eng-medal-ring--inner" />
        <span className="eng-medal-core">
          <Icon />
        </span>
      </button>
      <p className="eng-intro-hint">{t.intro.hint}</p>
      <BurstLayer bursts={bursts} colors={t.look.colors} />
    </Shell>
  );
}

export const INTROS = {
  envelope: EnvelopeIntro,
  curtain: CurtainIntro,
  gift: GiftIntro,
  seal: SealIntro
};
