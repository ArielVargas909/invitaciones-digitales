import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Database, ExternalLink, HardDrive, ShieldCheck, XCircle } from 'lucide-react';
import {
  adminGetUsage,
  adminListOrders,
  adminMarkOrderPaid,
  adminRejectOrder,
  getSignedReceiptUrl,
} from '../lib/panelApi';
import { formatPriceBs, getPackageById } from '../landing-options/shared/pricing';
import { ORDER_STATUS_META } from '../lib/payments/PaymentProvider';

const MANUAL_PAYMENT_METHODS = [
  { id: 'qr', label: 'QR bancario' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'efectivo', label: 'Efectivo' },
];

const PAYMENT_METHOD_LABELS = {
  qr: 'QR bancario',
  whatsapp: 'WhatsApp',
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
};

const formatMb = (bytes) => `${(Number(bytes || 0) / (1024 * 1024)).toFixed(1)} MB`;

function usageBarMeta(used, limit) {
  const pct = limit > 0 ? Math.min(100, (Number(used || 0) / limit) * 100) : 0;
  if (pct >= 90) {
    return { pct, barClass: 'bg-[#c82848]', textClass: 'text-[#c82848]', status: 'Crítico (≥90%)' };
  }
  if (pct >= 70) {
    return { pct, barClass: 'bg-[#f59e0b]', textClass: 'text-[#b45309]', status: 'Atención (≥70%)' };
  }
  return { pct, barClass: 'bg-[#25d366]', textClass: 'text-[#09726a]', status: 'Saludable' };
}

export default function AdminPayments() {
  const [filter, setFilter] = useState('review');
  const [orders, setOrders] = useState([]);
  const [usage, setUsage] = useState(null);
  const [showLimitsNote, setShowLimitsNote] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [draftConfig, setDraftConfig] = useState({});

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [data, usageData] = await Promise.all([
        adminListOrders(filter === 'todos' ? null : filter),
        adminGetUsage().catch(() => null),
      ]);
      setOrders(data);
      if (usageData) setUsage(usageData);
      const nextDrafts = {};
      data.forEach((o) => {
        const pkg = getPackageById(o.package_id);
        nextDrafts[o.id] = {
          method: MANUAL_PAYMENT_METHODS.some((m) => m.id === o.payment_method) ? o.payment_method : 'qr',
          days: o.granted_days ?? pkg?.defaultDays ?? 120,
          maxGuests: o.granted_max_guests ?? pkg?.defaultMaxGuests ?? 100,
          notes: '',
        };
      });
      setDraftConfig(nextDrafts);
    } catch (err) {
      setError(
        err?.message === 'admin_only'
          ? 'Acceso restringido: esta vista es exclusiva para administradores.'
          : err?.message || 'No pudimos cargar los pedidos.'
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateDraft = (orderId, patch) => {
    setDraftConfig((prev) => ({
      ...prev,
      [orderId]: { ...(prev[orderId] || { method: 'qr', days: 120, maxGuests: 100, notes: '' }), ...patch },
    }));
  };

  const handleOpenReceipt = async (receiptPath) => {
    try {
      const signedUrl = await getSignedReceiptUrl(receiptPath, 300);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err?.message || 'No pudimos abrir el comprobante.');
    }
  };

  const handleMarkPaid = async (order) => {
    const pkg = getPackageById(order.package_id);
    const cfg = draftConfig[order.id] || {
      method: 'qr',
      days: order.granted_days ?? pkg?.defaultDays ?? 120,
      maxGuests: order.granted_max_guests ?? pkg?.defaultMaxGuests ?? 100,
      notes: '',
    };
    setBusyId(order.id);
    setError('');
    try {
      await adminMarkOrderPaid({
        orderId: order.id,
        paymentMethod: cfg.method || 'qr',
        expiresDays: cfg.days,
        maxGuests: cfg.maxGuests,
        reviewNotes: cfg.notes,
      });
      await load();
    } catch (err) {
      setError(err?.message || 'No pudimos marcar el pedido como pagado.');
    } finally {
      setBusyId('');
    }
  };

  const handleReject = async (order) => {
    const cfg = draftConfig[order.id] || { notes: '' };
    if (!cfg.notes || cfg.notes.trim().length < 3) {
      setError('Escribe un motivo breve en el campo de notas antes de rechazar.');
      return;
    }
    setBusyId(order.id);
    setError('');
    try {
      await adminRejectOrder({ orderId: order.id, reviewNotes: cfg.notes.trim() });
      await load();
    } catch (err) {
      setError(err?.message || 'No pudimos rechazar el pedido.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <Link to="/panel" className="inline-flex items-center gap-1 text-xs font-bold text-[#6742f5] underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mis invitaciones</span>
        </Link>
        <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-[#6742f5]" aria-hidden="true" />
          <span>Aprobación de pagos QR</span>
        </h1>
        <p className="text-sm text-[#5d5470]">
          Revisa comprobantes, fija vigencia (<code>expires_at</code>) y límite de invitados, y activa invitaciones.
        </p>
      </div>

      {/* Tarjeta "Uso" del plan gratuito (BD vs 500 MB, Storage vs 1 GB) */}
      {usage && (() => {
        const dbLimit = usage.db_limit_bytes || 524288000;
        const stLimit = usage.storage_limit_bytes || 1073741824;
        const dbMeta = usageBarMeta(usage.db_bytes, dbLimit);
        const stMeta = usageBarMeta(usage.storage_bytes, stLimit);
        const buckets = Array.isArray(usage.buckets) ? usage.buckets : [];

        return (
          <section
            aria-label="Uso del plan gratuito"
            className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-lg font-extrabold">Uso del plan gratuito</h2>
                <p className="text-xs text-[#5d5470]">
                  Invitaciones activas: <strong className="text-[#1b1230]">{usage.active_invitations ?? 0}</strong> de{' '}
                  {usage.total_invitations ?? 0} totales · Archivos en Storage:{' '}
                  <strong className="text-[#1b1230]">{usage.storage_files ?? 0}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLimitsNote((prev) => !prev)}
                className="text-xs font-extrabold text-[#6742f5] underline"
              >
                {showLimitsNote ? 'Ocultar guía de límites' : 'Cuándo pasar a Supabase Pro (docs/LIMITES-GRATIS.md)'}
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1.5">
                    <Database className="h-4 w-4 text-[#6742f5]" aria-hidden="true" />
                    Base de datos
                  </span>
                  <span className={dbMeta.textClass}>
                    {formatMb(usage.db_bytes)} / 500 MB ({dbMeta.pct.toFixed(1)}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Consumo de base de datos"
                  aria-valuenow={Math.round(dbMeta.pct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 w-full overflow-hidden rounded-full border border-[#1b1230] bg-white"
                >
                  <div className={`h-full ${dbMeta.barClass}`} style={{ width: `${Math.max(2, dbMeta.pct)}%` }} />
                </div>
                <p className={`text-[11px] font-bold ${dbMeta.textClass}`}>{dbMeta.status}</p>
              </div>

              <div className="rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1.5">
                    <HardDrive className="h-4 w-4 text-[#6742f5]" aria-hidden="true" />
                    Archivos (Storage)
                  </span>
                  <span className={stMeta.textClass}>
                    {formatMb(usage.storage_bytes)} / 1 GB ({stMeta.pct.toFixed(1)}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Consumo de almacenamiento de archivos"
                  aria-valuenow={Math.round(stMeta.pct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 w-full overflow-hidden rounded-full border border-[#1b1230] bg-white"
                >
                  <div className={`h-full ${stMeta.barClass}`} style={{ width: `${Math.max(2, stMeta.pct)}%` }} />
                </div>
                <p className="text-[11px] font-semibold text-[#5d5470]">
                  <span className={`font-bold ${stMeta.textClass}`}>{stMeta.status}</span>
                  {buckets.length > 0 && (
                    <>
                      {' '}·{' '}
                      {buckets.map((b) => `${b.bucket_id}: ${b.files} (${formatMb(b.bytes)})`).join(' · ')}
                    </>
                  )}
                </p>
              </div>
            </div>

            {showLimitsNote && (
              <div className="rounded-2xl border-2 border-dashed border-[#1b1230]/40 bg-[#fff8f1] p-4 text-xs text-[#1b1230] space-y-1.5">
                <p className="font-extrabold">
                  Señales para pasar a Supabase Pro (ver detalle completo en <code>docs/LIMITES-GRATIS.md</code>):
                </p>
                <ul className="list-disc pl-5 space-y-1 text-[#5d5470]">
                  <li>Antes de la primera venta con fecha real confirmada (evita pausas y activa respaldos diarios).</li>
                  <li>Archivos en Storage &gt; ~700 MB (70%) o tráfico egresado &gt; ~3,5 GB/mes.</li>
                  <li>Base de datos &gt; ~350 MB (70%) o correos transaccionales &gt; ~80/día (límite Resend Free: 100/día).</li>
                </ul>
              </div>
            )}
          </section>
        );
      })()}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar pedidos por estado">
        {[
          ['review', 'En revisión'],
          ['pending', 'Pendientes'],
          ['paid', 'Pagados'],
          ['rejected', 'Observados'],
          ['todos', 'Todos'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`rounded-full border-2 border-[#1b1230] px-3.5 py-1.5 text-xs font-extrabold ${
              filter === key ? 'bg-[#ffc93c] text-[#1b1230] shadow-[2px_2px_0_#1b1230]' : 'bg-white text-[#5d5470]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-3.5 text-xs font-bold text-[#c82848]">
          {error}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm font-semibold text-[#5d5470]">
          Cargando pedidos...
        </p>
      ) : orders.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-[#1b1230]/30 bg-white p-6 text-center text-sm text-[#5d5470]">
          No hay pedidos en este estado.
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const cfg = draftConfig[o.id] || { days: o.granted_days, maxGuests: o.granted_max_guests, notes: '' };
            const meta = ORDER_STATUS_META[o.status] || { label: o.status };
            const canAct = o.status === 'review' || o.status === 'pending';

            return (
              <article
                key={o.id}
                className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230] space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-lg font-extrabold">
                        {o.invitation_title || o.invitation_slug || 'Sin invitación'}
                      </h2>
                      <span className="rounded-full border border-[#1b1230] bg-[#ffc93c] px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#5d5470]">
                      Organizador: <strong>{o.organizer_email}</strong> · Paquete:{' '}
                      <strong>{getPackageById(o.package_id)?.name || o.package_id}</strong> ·{' '}
                      <strong>
                        {formatPriceBs(
                          (o.price_bs ?? o.amount_bs) !== null && (o.price_bs ?? o.amount_bs) !== undefined
                            ? Number(o.price_bs ?? o.amount_bs)
                            : null
                        )}
                      </strong>
                      {o.payment_reference && ` · Ref: ${o.payment_reference}`}
                    </p>
                    {o.status === 'paid' && (
                      <p className="mt-1 text-[11px] font-semibold text-[#09726a]">
                        Pagado vía {PAYMENT_METHOD_LABELS[o.payment_method] || o.payment_method}
                        {(o.marked_paid_at || o.paid_at) &&
                          ` el ${new Date(o.marked_paid_at || o.paid_at).toLocaleString('es-BO')}`}
                        {o.marked_paid_by_email && ` · Aprobado por ${o.marked_paid_by_email}`}
                        {o.review_notes && ` · Nota: ${o.review_notes}`}
                      </p>
                    )}
                  </div>

                  {o.receipt_path && (
                    <button
                      type="button"
                      onClick={() => handleOpenReceipt(o.receipt_path)}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#efe9ff] px-3.5 py-1.5 text-xs font-extrabold text-[#6742f5]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ver comprobante</span>
                    </button>
                  )}
                </div>

                {canAct && (
                  <div className="grid gap-3 border-t border-[#1b1230]/15 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label htmlFor={`method-${o.id}`} className="block text-xs font-bold mb-1">
                        Método de pago
                      </label>
                      <select
                        id={`method-${o.id}`}
                        value={cfg.method || 'qr'}
                        onChange={(e) => updateDraft(o.id, { method: e.target.value })}
                        className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-1.5 text-sm font-semibold"
                      >
                        {MANUAL_PAYMENT_METHODS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`days-${o.id}`} className="block text-xs font-bold mb-1">
                        Vigencia (días)
                      </label>
                      <input
                        id={`days-${o.id}`}
                        type="number"
                        min={1}
                        max={730}
                        value={cfg.days}
                        onChange={(e) => updateDraft(o.id, { days: e.target.value })}
                        className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor={`maxg-${o.id}`} className="block text-xs font-bold mb-1">
                        Límite invitados
                      </label>
                      <input
                        id={`maxg-${o.id}`}
                        type="number"
                        min={1}
                        max={2000}
                        value={cfg.maxGuests}
                        onChange={(e) => updateDraft(o.id, { maxGuests: e.target.value })}
                        className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor={`notes-${o.id}`} className="block text-xs font-bold mb-1">
                        Nota / motivo de rechazo
                      </label>
                      <input
                        id={`notes-${o.id}`}
                        type="text"
                        maxLength={500}
                        value={cfg.notes}
                        onChange={(e) => updateDraft(o.id, { notes: e.target.value })}
                        placeholder="Ej. Pago verificado en banco"
                        className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-1.5 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-4">
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => handleMarkPaid(o)}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-4 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Marcar como pagado</span>
                      </button>

                      {o.status === 'review' && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => handleReject(o)}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#fff1f4] px-4 py-2 text-xs font-extrabold text-[#c82848]"
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Observar / Rechazar</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
