import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart3, RefreshCw } from 'lucide-react';
import { getAnalyticsSummary } from '../lib/panelApi';

const FUNNEL_STEPS = [
  { key: 'ver_plantilla', label: 'Vieron plantilla', color: '#ffc93c' },
  { key: 'abrir_demo', label: 'Abrieron demo', color: '#6742f5' },
  { key: 'clic_whatsapp', label: 'Clic en WhatsApp', color: '#25d366' },
  { key: 'clic_paquete', label: 'Clic en paquete', color: '#c82848' },
  { key: 'abrir_invitacion', label: 'Abrieron invitación', color: '#09726a' },
  { key: 'rsvp_enviado', label: 'Confirmación enviada', color: '#1b1230' },
];

export default function MetricsView() {
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const data = await getAnalyticsSummary(days);
      setSummary(data);
    } catch (err) {
      setError(err?.message || 'No pudimos cargar las métricas.');
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  const funnel = summary?.funnel || {};
  const byTemplate = Array.isArray(summary?.by_template) ? summary.by_template : [];
  const byInvitation = Array.isArray(summary?.by_invitation) ? summary.by_invitation : [];
  const maxFunnel = Math.max(1, ...FUNNEL_STEPS.map((s) => Number(funnel[s.key] || 0)));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/panel" className="inline-flex items-center gap-1 text-xs font-bold text-[#6742f5] underline">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mis invitaciones</span>
          </Link>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-[#6742f5]" aria-hidden="true" />
            <span>Métricas y embudo</span>
          </h1>
          <p className="text-xs text-[#5d5470]">
            Conteos anónimos sin cookies de terceros ni datos personales. Respeta Do Not Track.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1" role="group" aria-label="Rango de días">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={days === d}
                onClick={() => setDays(d)}
                className={`rounded-full border-2 border-[#1b1230] px-3 py-1 text-xs font-extrabold ${
                  days === d ? 'bg-[#ffc93c] text-[#1b1230]' : 'bg-white text-[#5d5470]'
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={load}
            aria-label="Actualizar métricas"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#1b1230] bg-white"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-3.5 text-xs font-bold text-[#c82848]">
          {error}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm font-semibold text-[#5d5470]">
          Cargando métricas...
        </p>
      ) : (
        <>
          {/* 1. Embudo */}
          <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 sm:p-6 shadow-[5px_5px_0_#1b1230] space-y-4">
            <h2 className="font-serif text-xl font-extrabold">Embudo (últimos {days} días)</h2>
            <div className="space-y-3">
              {FUNNEL_STEPS.map((step) => {
                const count = Number(funnel[step.key] || 0);
                const pct = Math.round((count / maxFunnel) * 100);
                return (
                  <div key={step.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>{step.label}</span>
                      <span>{count}</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full border border-[#1b1230] bg-[#fff8f1]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${count > 0 ? Math.max(4, pct) : 0}%`, background: step.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Métricas por plantilla */}
          <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 sm:p-6 shadow-[5px_5px_0_#1b1230] space-y-3">
            <h2 className="font-serif text-xl font-extrabold">Por plantilla</h2>
            {byTemplate.length === 0 ? (
              <p className="text-xs text-[#5d5470]">Sin eventos por plantilla en este período.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b-2 border-[#1b1230] uppercase tracking-wider text-[#5d5470]">
                      <th className="py-2 pr-3">Plantilla</th>
                      <th className="py-2 px-2 text-right">Vistas</th>
                      <th className="py-2 px-2 text-right">Demos</th>
                      <th className="py-2 pl-2 text-right">WhatsApp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byTemplate.map((row) => (
                      <tr key={row.template_slug} className="border-b border-[#1b1230]/10">
                        <td className="py-2.5 pr-3 font-mono font-bold">{row.template_slug}</td>
                        <td className="py-2.5 px-2 text-right font-semibold">{row.ver_plantilla}</td>
                        <td className="py-2.5 px-2 text-right font-semibold text-[#6742f5]">{row.abrir_demo}</td>
                        <td className="py-2.5 pl-2 text-right font-bold text-[#09726a]">{row.clic_whatsapp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 3. Métricas por invitación */}
          <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 sm:p-6 shadow-[5px_5px_0_#1b1230] space-y-3">
            <h2 className="font-serif text-xl font-extrabold">Por invitación</h2>
            {byInvitation.length === 0 ? (
              <p className="text-xs text-[#5d5470]">Aún no tienes invitaciones registradas.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b-2 border-[#1b1230] uppercase tracking-wider text-[#5d5470]">
                      <th className="py-2 pr-3">Invitación</th>
                      <th className="py-2 px-2 text-right">Aperturas</th>
                      <th className="py-2 px-2 text-right">Confirmaciones</th>
                      <th className="py-2 pl-2 text-right">Tasa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byInvitation.map((row) => {
                      const rate =
                        row.abrir_invitacion > 0
                          ? `${Math.round((row.rsvp_enviado / row.abrir_invitacion) * 100)}%`
                          : '—';
                      return (
                        <tr key={row.invitation_id} className="border-b border-[#1b1230]/10">
                          <td className="py-2.5 pr-3">
                            <span className="font-serif font-bold text-sm">{row.title}</span>
                            <span className="block font-mono text-[11px] text-[#5d5470]">
                              /i/{row.invitation_slug}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right font-semibold">{row.abrir_invitacion}</td>
                          <td className="py-2.5 px-2 text-right font-bold text-[#09726a]">{row.rsvp_enviado}</td>
                          <td className="py-2.5 pl-2 text-right font-extrabold text-[#6742f5]">{rate}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
