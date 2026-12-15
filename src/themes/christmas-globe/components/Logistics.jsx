import { ShieldAlert, Gift, Car, Wifi, Hash, Shirt } from 'lucide-react';
import config from '../data/config.json';
import { useThemeConfig } from '../../themeContent';

function Row({ icon: Icon, title, children, delay }) {
  return (
    <div className="cg-card cg-rise flex items-start gap-2" style={{ '--d': delay }}>
      <Icon className="cg-ico" />
      <div className="min-w-0 text-left">
        <p className="cg-sm cg-gold font-bold">{title}</p>
        {children}
      </div>
    </div>
  );
}

export default function Logistics() {
  const { logistics, protocol, extras } = useThemeConfig(config);

  return (
    <section className="cg-slide">
      <div className="text-center">
        <p className="cg-eyebrow">Detalles de la fiesta</p>
        <h2 className="cg-h2 cg-glow">Antes de venir</h2>
      </div>

      {logistics?.dressCode && (
        <Row icon={Shirt} title="Vestimenta" delay="80ms">
          <p className="cg-xs">{logistics.dressCode}</p>
        </Row>
      )}

      {logistics?.rules?.length > 0 && (
        <Row icon={ShieldAlert} title="Para tener en cuenta" delay="160ms">
          <ul className="cg-xs cg-list">
            {logistics.rules.map((rule, i) => (
              <li key={i}>{rule}</li>
            ))}
          </ul>
        </Row>
      )}

      {protocol?.gifts && (
        <Row icon={Gift} title="Regalos" delay="240ms">
          <p className="cg-xs">{protocol.gifts}</p>
        </Row>
      )}

      {protocol?.accommodations && (
        <Row icon={Car} title="Parqueo" delay="320ms">
          <p className="cg-xs">{protocol.accommodations}</p>
        </Row>
      )}

      {extras && (
        <div className="cg-card cg-rise cg-xs flex flex-col gap-1" style={{ '--d': '400ms' }}>
          {extras.hashtag && (
            <span className="flex items-center gap-2">
              <Hash className="cg-ico" />
              <b>{extras.hashtag}</b>
            </span>
          )}
          {extras.wifi && (
            <span className="flex items-center gap-2">
              <Wifi className="cg-ico" />
              <span>{extras.wifi}</span>
            </span>
          )}
        </div>
      )}
    </section>
  );
}
