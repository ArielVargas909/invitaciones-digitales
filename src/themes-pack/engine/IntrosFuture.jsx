import { useEffect, useMemo, useRef, useState } from 'react';
import { ICONS } from './icons';
import { fmtDate, fmtShort } from './defaults';
import { BurstLayer, useBurst } from './Burst';
import { Shell, Titles, useTimers } from './Intros';

/* ==========================================================================
   Aperturas de la colección futurista / innovadora.
   Todas reciben { t, guestName, onReveal, onDone } igual que las clásicas:
   onReveal() arma la invitación detrás y onDone() retira la apertura.
   ========================================================================== */

/* ---------------- Constelación: las estrellas se unen y dibujan una figura ---------------- */
function shapePoints(shape) {
  if (shape === 'star') {
    return Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 86 : 38;
      return [100 + Math.cos(a) * r, 104 + Math.sin(a) * r];
    });
  }
  // Corazón paramétrico (20 estrellas)
  return Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    const x = 16 * Math.sin(a) ** 3;
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    return [100 + x * 5.4, 92 - y * 5.4];
  });
}

export function ConstellationIntro({ t, guestName = null, onReveal, onDone }) {
  const [drawn, setDrawn] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const later = useTimers();
  const pts = useMemo(() => shapePoints(t.intro.shape), [t.intro.shape]);
  const path = `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L')} Z`;

  const go = () => {
    if (drawn) return;
    setDrawn(true);
    later(onReveal, 1900);
    later(() => setLeaving(true), 2400);
    later(onDone, 3300);
  };

  return (
    <Shell t={t} leaving={leaving} className="eng-intro--sky">
      <Titles t={t} guestName={guestName} />
      <button type="button" onClick={go} className={`eng-const ${drawn ? 'is-drawn' : ''}`} aria-label="Unir las estrellas">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <path className="eng-const-line" d={path} pathLength="1" />
          {pts.map(([x, y], i) => (
            <circle key={i} className="eng-const-star" cx={x} cy={y} r="2.6" style={{ '--i': i }} />
          ))}
        </svg>
        <span className="eng-const-date">{fmtShort(t.content.date)}</span>
      </button>
      <p className="eng-intro-hint">{t.intro.hint}</p>
    </Shell>
  );
}

/* ---------------- Portal: anillos de energía que giran y se abren ---------------- */
export function PortalIntro({ t, guestName = null, onReveal, onDone }) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const later = useTimers();
  const Icon = ICONS[t.look.icon] ?? ICONS.Sparkles;

  const go = () => {
    if (open) return;
    setOpen(true);
    later(onReveal, 700);
    later(() => setLeaving(true), 1200);
    later(onDone, 2100);
  };

  return (
    <Shell t={t} leaving={leaving} className={`eng-intro--portal ${open ? 'is-open' : ''}`}>
      <Titles t={t} guestName={guestName} />
      <button type="button" onClick={go} className="eng-portal" aria-label="Cruzar el portal">
        <span className="eng-portal-ring eng-portal-ring--1" />
        <span className="eng-portal-ring eng-portal-ring--2" />
        <span className="eng-portal-ring eng-portal-ring--3" />
        <span className="eng-portal-core">
          <Icon />
        </span>
      </button>
      <p className="eng-intro-hint">{t.intro.hint}</p>
      <span className="eng-portal-flash" aria-hidden="true" />
    </Shell>
  );
}

/* ---------------- Entrada / pase de abordar que se corta ---------------- */
export function TicketIntro({ t, guestName = null, onReveal, onDone }) {
  const [torn, setTorn] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [bursts, fire] = useBurst();
  const ref = useRef(null);
  const later = useTimers();
  const Icon = ICONS[t.look.icon] ?? ICONS.Ticket;
  const code = useMemo(() => [...t.slug].map((c) => (c.charCodeAt(0) % 3) + 1), [t.slug]);

  const go = () => {
    if (torn) return;
    setTorn(true);
    const r = ref.current?.getBoundingClientRect();
    if (r) later(() => fire(r.right - r.width * 0.2, r.top + r.height / 2), 250);
    later(onReveal, 900);
    later(() => setLeaving(true), 1400);
    later(onDone, 2300);
  };

  return (
    <Shell t={t} leaving={leaving}>
      <p className="eng-intro-title">{t.intro.title}</p>
      <button ref={ref} type="button" onClick={go} className={`eng-ticket ${torn ? 'is-torn' : ''}`} aria-label="Cortar la entrada">
        <span className="eng-ticket-main">
          <span className="eng-ticket-top">
            <Icon aria-hidden="true" />
            <span>{guestName ? `Pase de ${guestName}` : 'Admite uno'}</span>
          </span>
          <span className="eng-ticket-k">{t.content.kicker}</span>
          <span className="eng-ticket-n">{t.content.name}</span>
          <span className="eng-ticket-row">
            <span>
              <small>Fecha</small>
              {fmtShort(t.content.date)}
            </span>
            <span>
              <small>Lugar</small>
              {t.content.locations?.[0]?.name}
            </span>
          </span>
        </span>
        <span className="eng-ticket-stub">
          <span className="eng-ticket-bars" aria-hidden="true">
            {code.slice(0, 18).map((w, i) => (
              <i key={i} style={{ width: `${w}px` }} />
            ))}
          </span>
          <span className="eng-ticket-vip">VIP</span>
        </span>
      </button>
      <p className="eng-intro-hint">{t.intro.hint}</p>
      <BurstLayer bursts={bursts} colors={t.look.colors} />
    </Shell>
  );
}

/* ---------------- Holograma proyectado ---------------- */
export function HologramIntro({ t, guestName = null, onReveal, onDone }) {
  const [state, setState] = useState('idle'); // idle | glitch | beam
  const [leaving, setLeaving] = useState(false);
  const later = useTimers();
  const Icon = ICONS[t.look.icon] ?? ICONS.Sparkles;

  const go = () => {
    if (state !== 'idle') return;
    setState('glitch');
    later(() => setState('beam'), 450);
    later(onReveal, 900);
    later(() => setLeaving(true), 1300);
    later(onDone, 2200);
  };

  return (
    <Shell t={t} leaving={leaving} className={`eng-intro--holo is-${state}`}>
      <button type="button" onClick={go} className="eng-holo" aria-label="Proyectar la invitación">
        <span className="eng-holo-card">
          <span className="eng-holo-icon">
            <Icon aria-hidden="true" />
          </span>
          {guestName && <span className="eng-holo-guest">Para {guestName}</span>}
          <span className="eng-holo-k">{t.intro.title}</span>
          <span className="eng-holo-n" data-text={t.content.name}>
            {t.content.name}
          </span>
          <span className="eng-holo-d">{fmtDate(t.content.date)}</span>
        </span>
        <span className="eng-holo-beam" aria-hidden="true" />
        <span className="eng-holo-base" aria-hidden="true" />
      </button>
      <p className="eng-intro-hint">{t.intro.hint}</p>
    </Shell>
  );
}

/* ---------------- Terminal: carga de sistema y botón ENTRAR ---------------- */
export function TerminalIntro({ t, guestName = null, onReveal, onDone }) {
  const lines = useMemo(
    () => [
      '> iniciando eventos&papel.os v2.0',
      `> invitado: ${guestName ? guestName.toUpperCase() : 'ACCESO VIP'}`,
      `> evento: ${t.content.kicker}`,
      `> destino: ${t.content.locations?.[0]?.name ?? '---'}`,
      `> fecha: ${fmtShort(t.content.date)}`,
      '> credenciales verificadas ✓'
    ],
    [guestName, t.content]
  );
  const [shown, setShown] = useState(0);
  const [glitch, setGlitch] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const later = useTimers();

  useEffect(() => {
    if (shown >= lines.length) return undefined;
    const id = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 350 : 420);
    return () => clearTimeout(id);
  }, [shown, lines.length]);

  const ready = shown >= lines.length;
  const go = () => {
    if (glitch) return;
    setGlitch(true);
    later(onReveal, 450);
    later(() => setLeaving(true), 750);
    later(onDone, 1600);
  };

  return (
    <Shell t={t} leaving={leaving} className={`eng-intro--term ${glitch ? 'is-glitch' : ''}`}>
      <div className="eng-term" role="group" aria-label={t.intro.title}>
        <div className="eng-term-bar">
          <i />
          <i />
          <i />
          <span>{t.intro.title}</span>
        </div>
        <div className="eng-term-body" aria-live="polite">
          {lines.slice(0, shown).map((l, i) => (
            <p key={i}>{l}</p>
          ))}
          {!ready && <span className="eng-term-cursor" />}
          <div className="eng-term-prog">
            <span style={{ width: `${Math.round((shown / lines.length) * 100)}%` }} />
          </div>
          <p className="eng-term-name">{t.content.name}</p>
        </div>
      </div>
      <button type="button" onClick={go} disabled={!ready} className="eng-term-btn">
        [ ENTRAR ]
      </button>
      <p className="eng-intro-hint">{ready ? t.intro.hint : 'Cargando…'}</p>
    </Shell>
  );
}

/* ---------------- Raspa y descubre ---------------- */
export function ScratchIntro({ t, guestName = null, onReveal, onDone }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const drawing = useRef(false);
  const moves = useRef(0);
  const [done, setDone] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [bursts, fire] = useBurst();
  const later = useTimers();
  const secret = t.intro.secret || t.content.sub || t.content.name;

  // Pinta la capa plateada para raspar
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = c.getBoundingClientRect();
    c.width = width * dpr;
    c.height = height * dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, '#c9ccd6');
    g.addColorStop(0.45, '#f4f5f8');
    g.addColorStop(0.55, '#b3b7c4');
    g.addColorStop(1, '#e3e5ec');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(60,60,80,0.55)';
    ctx.font = '800 15px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ RASPA AQUÍ ✦', width / 2, height / 2 + 5);
  }, []);

  const finish = () => {
    if (done) return;
    setDone(true);
    const r = wrapRef.current?.getBoundingClientRect();
    if (r) {
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      fire(cx, cy);
      later(() => fire(cx - r.width * 0.4, cy), 200);
      later(() => fire(cx + r.width * 0.4, cy), 380);
    }
    later(onReveal, 1800);
    later(() => setLeaving(true), 2600);
    later(onDone, 3500);
  };

  const clearedRatio = () => {
    const c = canvasRef.current;
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) {
      total += 1;
      if (data[i] < 40) clear += 1;
    }
    return clear / total;
  };

  const scratch = (e) => {
    if (!drawing.current || done) return;
    const c = canvasRef.current;
    const rect = c.getBoundingClientRect();
    const dpr = c.width / rect.width;
    const ctx = c.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc((e.clientX - rect.left) * dpr, (e.clientY - rect.top) * dpr, 24 * dpr, 0, Math.PI * 2);
    ctx.fill();
    moves.current += 1;
    if (moves.current % 8 === 0 && clearedRatio() > 0.5) finish();
  };

  return (
    <Shell t={t} leaving={leaving}>
      <Titles t={t} guestName={guestName} />
      <div ref={wrapRef} className={`eng-scratch ${done ? 'is-done' : ''}`}>
        <div className="eng-scratch-secret">
          <span className="eng-scratch-k">{t.content.kicker}</span>
          <span className="eng-scratch-s">{secret}</span>
          <span className="eng-scratch-d">{fmtShort(t.content.date)}</span>
        </div>
        <canvas
          ref={canvasRef}
          className="eng-scratch-canvas"
          aria-label="Tarjeta para raspar"
          onPointerDown={(e) => {
            drawing.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            scratch(e);
          }}
          onPointerMove={scratch}
          onPointerUp={() => {
            drawing.current = false;
          }}
          onPointerCancel={() => {
            drawing.current = false;
          }}
        />
      </div>
      <p className="eng-intro-hint">{t.intro.hint}</p>
      {!done && (
        <button type="button" className="eng-scratch-skip" onClick={finish}>
          Revelar sin raspar
        </button>
      )}
      <BurstLayer bursts={bursts} colors={t.look.colors} />
    </Shell>
  );
}

/* ---------------- Disco de vinilo ---------------- */
export function VinylIntro({ t, guestName = null, onReveal, onDone }) {
  const [playing, setPlaying] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const later = useTimers();
  const Icon = ICONS[t.look.icon] ?? ICONS.Music;

  const go = () => {
    if (playing) return;
    setPlaying(true);
    later(onReveal, 1500);
    later(() => setLeaving(true), 2100);
    later(onDone, 3000);
  };

  return (
    <Shell t={t} leaving={leaving}>
      <Titles t={t} guestName={guestName} />
      <button type="button" onClick={go} className={`eng-vinyl ${playing ? 'is-playing' : ''}`} aria-label="Poner el disco">
        <span className="eng-vinyl-disc">
          <span className="eng-vinyl-label">
            <Icon aria-hidden="true" />
          </span>
        </span>
        <span className="eng-vinyl-sleeve">
          <span className="eng-vinyl-k">{t.content.kicker}</span>
          <span className="eng-vinyl-n">{t.content.name}</span>
          <span className="eng-vinyl-d">Lado A · {fmtShort(t.content.date)}</span>
        </span>
        <span className="eng-vinyl-arm" aria-hidden="true" />
        <span className="eng-vinyl-notes" aria-hidden="true">
          <i>♪</i>
          <i>♫</i>
          <i>♪</i>
          <i>♬</i>
        </span>
      </button>
      <p className="eng-intro-hint">{t.intro.hint}</p>
    </Shell>
  );
}

/* ---------------- Cámara instantánea: la foto se revela ---------------- */
export function PolaroidIntro({ t, guestName = null, onReveal, onDone }) {
  const [shot, setShot] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const later = useTimers();
  const Icon = ICONS[t.look.icon] ?? ICONS.Heart;

  const go = () => {
    if (shot) return;
    setShot(true);
    later(onReveal, 2600);
    later(() => setLeaving(true), 3200);
    later(onDone, 4100);
  };

  return (
    <Shell t={t} leaving={leaving} className={shot ? 'is-shot' : ''}>
      <Titles t={t} guestName={guestName} />
      <button type="button" onClick={go} className={`eng-cam ${shot ? 'is-shot' : ''}`} aria-label="Tomar la foto">
        <span className="eng-cam-photo">
          <span className="eng-cam-img">
            <Icon aria-hidden="true" />
            <span className="eng-cam-n">{t.content.name}</span>
          </span>
          <span className="eng-cam-cap">{fmtShort(t.content.date)}</span>
        </span>
        <span className="eng-cam-body">
          <span className="eng-cam-flashbulb" />
          <span className="eng-cam-lens" />
          <span className="eng-cam-btn" />
          <span className="eng-cam-stripe" />
        </span>
      </button>
      <p className="eng-intro-hint">{t.intro.hint}</p>
      <span className="eng-cam-flash" aria-hidden="true" />
    </Shell>
  );
}

export const FUTURE_INTROS = {
  constellation: ConstellationIntro,
  portal: PortalIntro,
  ticket: TicketIntro,
  hologram: HologramIntro,
  terminal: TerminalIntro,
  scratch: ScratchIntro,
  vinyl: VinylIntro,
  polaroid: PolaroidIntro
};
