import { ShieldAlert, Gift, Car, Wifi, Hash, Shirt } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';
import { PARTY_COLORS } from './Decorations';

function InfoCard({ icon: Icon, title, children, delay, tone }) {
  return (
    <div className="bp-card bp-rise flex items-start gap-3" style={{ '--d': delay, '--c': PARTY_COLORS[tone % 6] }}>
      <span className="bp-ico-badge">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 text-left">
        <p className="bp-card-title">{title}</p>
        {children}
      </div>
    </div>
  );
}

export default function Logistics() {
  const { logistics, protocol, extras } = useThemeConfig(config);

  return (
    <section className="m-auto w-full max-w-lg px-6 py-4">
      <div className="mb-4 text-center">
        <p className="bp-eyebrow">Para que todo salga genial</p>
        <h2 className="bp-h2">Detalles de la fiesta</h2>
      </div>

      <div className="space-y-3">
        {logistics?.dressCode && (
          <InfoCard icon={Shirt} title="¿Qué me pongo?" delay="80ms" tone={0}>
            <p className="bp-text">{logistics.dressCode}</p>
          </InfoCard>
        )}

        {logistics?.rules?.length > 0 && (
          <InfoCard icon={ShieldAlert} title="Importante" delay="160ms" tone={1}>
            <ul className="bp-text list-inside list-disc space-y-1">
              {logistics.rules.map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
          </InfoCard>
        )}

        {protocol?.gifts && (
          <InfoCard icon={Gift} title="Regalos" delay="240ms" tone={2}>
            <p className="bp-text">{protocol.gifts}</p>
          </InfoCard>
        )}

        {protocol?.accommodations && (
          <InfoCard icon={Car} title="Parqueo" delay="320ms" tone={3}>
            <p className="bp-text">{protocol.accommodations}</p>
          </InfoCard>
        )}

        {extras && (
          <div className="bp-rise grid grid-cols-1 gap-3 sm:grid-cols-2" style={{ '--d': '400ms' }}>
            {extras.hashtag && (
              <div className="bp-card flex items-center gap-2 text-xs" style={{ '--c': PARTY_COLORS[4] }}>
                <Hash className="h-4 w-4 shrink-0 text-[color:var(--c)]" />
                <b className="min-w-0 break-all">{extras.hashtag}</b>
              </div>
            )}
            {extras.wifi && (
              <div className="bp-card flex items-center gap-2 text-xs" style={{ '--c': PARTY_COLORS[5] }}>
                <Wifi className="h-4 w-4 shrink-0 text-[color:var(--c)]" />
                <span className="min-w-0 break-all">{extras.wifi}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
