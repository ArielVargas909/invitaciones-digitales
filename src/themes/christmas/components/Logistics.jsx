import { ShieldAlert, Gift, Car, Wifi, Hash, Shirt } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';

function InfoCard({ icon: Icon, title, children, delay }) {
  return (
    <div className="xmas-card xmas-rise flex items-start gap-3 p-4" style={{ '--d': delay }}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--xmas-gold)]" />
      <div className="min-w-0">
        <p className="font-serif text-sm font-bold text-[color:var(--xmas-gold)]">{title}</p>
        {children}
      </div>
    </div>
  );
}

export default function Logistics() {
  const { logistics, protocol, extras } = useThemeConfig(config);

  return (
    <section className="m-auto w-full max-w-lg px-6 py-6">
      <div className="mb-5 text-center">
        <p className="xmas-eyebrow">Detalles de la fiesta</p>
        <h2 className="xmas-glow-title font-script text-4xl">Antes de venir</h2>
      </div>

      <div className="space-y-3 text-sm">
        {logistics?.dressCode && (
          <InfoCard icon={Shirt} title="Vestimenta" delay="80ms">
            <p className="mt-1 text-xs text-[color:var(--xmas-snow)]">{logistics.dressCode}</p>
          </InfoCard>
        )}

        {logistics?.rules?.length > 0 && (
          <InfoCard icon={ShieldAlert} title="Para tener en cuenta" delay="160ms">
            <ul className="mt-1 list-inside list-disc space-y-1 text-xs text-[color:var(--xmas-snow)]">
              {logistics.rules.map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
          </InfoCard>
        )}

        {protocol?.gifts && (
          <InfoCard icon={Gift} title="Regalos" delay="240ms">
            <p className="mt-1 text-xs text-[color:var(--xmas-snow)]">{protocol.gifts}</p>
          </InfoCard>
        )}

        {protocol?.accommodations && (
          <InfoCard icon={Car} title="Parqueo y alojamiento" delay="320ms">
            <p className="mt-1 text-xs text-[color:var(--xmas-snow)]">{protocol.accommodations}</p>
          </InfoCard>
        )}

        {extras && (
          <div className="xmas-rise grid grid-cols-1 gap-3 sm:grid-cols-2" style={{ '--d': '400ms' }}>
            {extras.hashtag && (
              <div className="xmas-card flex items-center gap-2 p-3 text-xs">
                <Hash className="h-4 w-4 shrink-0 text-[color:var(--xmas-gold)]" />
                <span className="min-w-0 break-all font-semibold">{extras.hashtag}</span>
              </div>
            )}
            {extras.wifi && (
              <div className="xmas-card flex items-center gap-2 p-3 text-xs">
                <Wifi className="h-4 w-4 shrink-0 text-[color:var(--xmas-gold)]" />
                <span className="min-w-0 break-all">{extras.wifi}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
