import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldAlert, Gift, Hotel, Wifi, Hash, Shirt, PartyPopper } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig, joinTitle, logisticsParts } from '../../themeContent';
import { CapIcon } from './Decorations';

const POP_COLORS = ['#F5C84C', '#FFE08A', '#E8ECF8', '#7F9BFF'];

// Valores deterministas para la explosión de celebración
const BURST_CAPS = Array.from({ length: 9 }, (_, i) => ({
  bx: `${(i - 4) * 34}px`,
  by: `${-(170 + (i % 3) * 55)}px`,
  br: `${(i % 2 ? 1 : -1) * (360 + i * 45)}deg`,
  bd: `${i * 60}ms`
}));

const BURST_POPS = Array.from({ length: 20 }, (_, i) => {
  const angle = (i / 20) * Math.PI * 2;
  const radius = 90 + (i % 4) * 28;
  return {
    px: `${Math.round(Math.cos(angle) * radius)}px`,
    py: `${Math.round(Math.sin(angle) * radius) - 50}px`,
    c: POP_COLORS[i % POP_COLORS.length],
    bd: `${(i % 6) * 40}ms`
  };
});

function InfoCard({ icon: Icon, title, children, delay }) {
  return (
    <div className="hsg-card hsg-rise flex items-start gap-3 p-4" style={{ '--d': delay }}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--hsg-gold)]" />
      <div className="min-w-0">
        <p className="font-display text-sm font-bold text-[color:var(--hsg-gold)]">{title}</p>
        {children}
      </div>
    </div>
  );
}

export default function Logistics() {
  const { logistics, protocol, extras } = useThemeConfig(config);
  const { hasLogistics, hasProtocol } = logisticsParts({ logistics, protocol, extras });
  const hasInfo = hasLogistics || hasProtocol;
  const [burst, setBurst] = useState(0);
  const clearTimer = useRef(null);

  const fire = useCallback(() => {
    setBurst((n) => n + 1);
    clearTimeout(clearTimer.current);
    clearTimer.current = setTimeout(() => setBurst(0), 2600);
  }, []);

  // Lanzamiento automático al entrar a la diapositiva
  useEffect(() => {
    const t = setTimeout(fire, 600);
    return () => {
      clearTimeout(t);
      clearTimeout(clearTimer.current);
    };
  }, [fire]);

  return (
    <section className="m-auto w-full max-w-lg px-6 py-6">
      <div className="mb-5 text-center">
        {/* Sin indicaciones cargadas, la sección queda solo con el juego: el título invita a jugar */}
        <p className="hsg-eyebrow">{hasInfo ? 'Indicaciones' : 'Fin de una etapa'}</p>
        <h2 className="font-display text-2xl font-bold md:text-3xl">
          {hasInfo ? joinTitle(' y ', [hasLogistics, 'Logística'], [hasProtocol, 'Protocolo']) : '¡A celebrar!'}
        </h2>
        {!hasInfo && (
          <p className="mt-2 text-sm text-[color:var(--hsg-silver)]">Toca el botón y lanza tu birrete con nosotros.</p>
        )}
      </div>

      <div className={hasInfo ? 'space-y-3 text-sm' : 'hidden'}>
        {logistics?.dressCode && (
          <InfoCard icon={Shirt} title="Vestimenta" delay="80ms">
            <p className="mt-1 text-xs text-[color:var(--hsg-silver)]">{logistics.dressCode}</p>
          </InfoCard>
        )}

        {logistics?.rules?.length > 0 && (
          <InfoCard icon={ShieldAlert} title="Indicaciones importantes" delay="160ms">
            <ul className="mt-1 list-inside list-disc space-y-1 text-xs text-[color:var(--hsg-silver)]">
              {logistics.rules.map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
          </InfoCard>
        )}

        {protocol?.gifts && (
          <InfoCard icon={Gift} title="Presentes" delay="240ms">
            <p className="mt-1 text-xs text-[color:var(--hsg-silver)]">{protocol.gifts}</p>
          </InfoCard>
        )}

        {protocol?.accommodations && (
          <InfoCard icon={Hotel} title="Parqueo y hospedaje" delay="320ms">
            <p className="mt-1 text-xs text-[color:var(--hsg-silver)]">{protocol.accommodations}</p>
          </InfoCard>
        )}

        {extras && (
          <div className="hsg-rise grid grid-cols-1 gap-3 sm:grid-cols-2" style={{ '--d': '400ms' }}>
            {extras.hashtag && (
              <div className="hsg-card flex items-center gap-2 p-3 text-xs">
                <Hash className="h-4 w-4 shrink-0 text-[color:var(--hsg-gold)]" />
                <span className="min-w-0 break-all font-semibold">{extras.hashtag}</span>
              </div>
            )}
            {extras.wifi && (
              <div className="hsg-card flex items-center gap-2 p-3 text-xs">
                <Wifi className="h-4 w-4 shrink-0 text-[color:var(--hsg-gold)]" />
                <span className="min-w-0 break-all">{extras.wifi}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Celebración: birretes al aire + confeti */}
      <div className="hsg-rise relative mt-7 flex justify-center" style={{ '--d': '480ms' }}>
        {burst > 0 && (
          <div key={burst} className="hsg-burst" aria-hidden="true">
            {BURST_CAPS.map((c, i) => (
              <CapIcon
                key={`cap-${i}`}
                className="hsg-burst-cap"
                style={{ '--bx': c.bx, '--by': c.by, '--br': c.br, '--bd': c.bd }}
              />
            ))}
            {BURST_POPS.map((p, i) => (
              <i
                key={`pop-${i}`}
                className="hsg-pop"
                style={{ '--px': p.px, '--py': p.py, '--c': p.c, '--bd': p.bd }}
              />
            ))}
          </div>
        )}

        <button type="button" onClick={fire} className="hsg-btn">
          <PartyPopper className="h-4 w-4" />
          ¡Lanza tu birrete!
        </button>
      </div>
    </section>
  );
}
