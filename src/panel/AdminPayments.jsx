import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ExternalLink, ShieldCheck, XCircle } from 'lucide-react';
import {
  adminApproveOrder,
  adminListOrders,
  adminRejectOrder,
  getSignedReceiptUrl,
} from '../lib/panelApi';
import { formatPriceBs, getPackageById } from '../landing-options/shared/pricing';
import { ORDER_STATUS_META } from '../lib/payments/PaymentProvider';

export default function AdminPayments() {
  const [filter, setFilter] = useState('review');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [draftConfig, setDraftConfig] = useState({});

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const data = await adminListOrders(filter === 'todos' ? null : filter);
      setOrders(data);
      const nextDrafts = {};
      data.forEach((o) => {
        nextDrafts[o.id] = {
          days: o.granted_days ?? 90,
          maxGuests: o.granted_max_guests ?? 150,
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
      [orderId]: { ...(prev[orderId] || { days: 90, maxGuests: 150, notes: '' }), ...patch },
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

  const handleApprove = async (order) => {
    const cfg = draftConfig[order.id] || { days: order.granted_days, maxGuests: order.granted_max_guests, notes: '' };
    setBusyId(order.id);
    setError('');
    try {
      await adminApproveOrder({
        orderId: order.id,
        expiresDays: cfg.days,
        maxGuests: cfg.maxGuests,
        reviewNotes: cfg.notes,
      });
      await load();
    } catch (err) {
      setError(err?.message || 'No pudimos aprobar el pedido.');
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
                  <div className="grid gap-3 border-t border-[#1b1230]/15 pt-4 sm:grid-cols-3">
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
                        placeholder="Opcional al aprobar; obligatorio al rechazar"
                        className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-1.5 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 sm:col-span-3">
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => handleApprove(o)}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-4 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Aprobar y activar invitación</span>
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
