import { ShieldAlert, Gift, Hotel, Wifi, Hash } from 'lucide-react';
import config from '../data/config.json';
import { joinTitle, logisticsParts } from '../../themeContent';

export default function Logistics({ data }) {
  const activeData = data || config.boda || config;
  const { logistics, protocol, extras } = activeData;
  const { hasLogistics, hasProtocol } = logisticsParts({ logistics, protocol, extras });

  return (
    <div className="flex flex-col justify-center h-full px-6 py-10 max-w-lg mx-auto w-full">
      <div className="text-center mb-6">
        <p className="text-xs uppercase tracking-[0.25em] botanical-accent mb-1">Información Útil</p>
        <h2 className="font-serif text-3xl botanical-accent">{joinTitle(' & ', [hasLogistics, 'Logística'], [hasProtocol, 'Protocolo'])}</h2>
      </div>

      <div className="space-y-4 text-sm">
        {logistics?.rules && logistics.rules.length > 0 && (
          <div className="botanical-card p-5 rounded-xl shadow-sm flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 botanical-accent shrink-0 mt-0.5" />
            <div>
              <p className="font-serif font-semibold botanical-accent">Normas del Evento</p>
              <ul className="list-disc list-inside opacity-85 space-y-1 mt-1">
                {logistics.rules.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {protocol?.gifts && (
          <div className="botanical-card p-5 rounded-xl shadow-sm flex items-start gap-3">
            <Gift className="w-5 h-5 botanical-accent shrink-0 mt-0.5" />
            <div>
              <p className="font-serif font-semibold botanical-accent">Protocolo de Regalos</p>
              <p className="opacity-85 mt-1">{protocol.gifts}</p>
            </div>
          </div>
        )}

        {protocol?.accommodations && (
          <div className="botanical-card p-5 rounded-xl shadow-sm flex items-start gap-3">
            <Hotel className="w-5 h-5 botanical-accent shrink-0 mt-0.5" />
            <div>
              <p className="font-serif font-semibold botanical-accent">Hospedaje & Estancia</p>
              <p className="opacity-85 mt-1">{protocol.accommodations}</p>
            </div>
          </div>
        )}

        {extras && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {extras.hashtag && (
              <div className="botanical-card p-3.5 rounded-xl flex items-center gap-2 text-xs">
                <Hash className="w-4 h-4 botanical-accent shrink-0" />
                <span className="min-w-0 break-all font-medium">{extras.hashtag}</span>
              </div>
            )}
            {extras.wifi && (
              <div className="botanical-card p-3.5 rounded-xl flex items-center gap-2 text-xs">
                <Wifi className="w-4 h-4 botanical-accent shrink-0" />
                <span className="min-w-0 break-all">{extras.wifi}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
