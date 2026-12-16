import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock, ExternalLink, MessageCircle, QrCode, Upload, AlertCircle } from 'lucide-react';
import { getMyInvitation, listOrdersForInvitation, notifyPaymentRequest } from '../lib/panelApi';
import { amountToPayBs, clientPlanOf, orderPackageFor, templatePlanFor } from '../lib/plans';
import {
  BUSINESS_QR_CONFIG,
  PRICING_DISCLAIMER,
  PRICING_PACKAGES,
  formatPriceBs,
  getPackageById,
  isQrConfigPending,
} from '../landing-options/shared/pricing';
import { whatsappUrl } from '../landing-options/shared/contact';
import { getPaymentProvider, ORDER_STATUS_META } from '../lib/payments/PaymentProvider';
import { track } from '../landing-options/shared/analytics';

export default function OrderCheckout({ user, isAdmin = true, profile = null }) {
  const { id } = useParams();
  const provider = getPaymentProvider();

  const [invitation, setInvitation] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatingPkg, setCreatingPkg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [paymentRef, setPaymentRef] = useState('');
  const [qrImgError, setQrImgError] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [inv, list] = await Promise.all([
        getMyInvitation(id),
        listOrdersForInvitation(id),
      ]);
      if (!inv) {
        setError('No encontramos esta invitación o no tienes permiso.');
        return;
      }
      setInvitation(inv);
      setOrders(list);
    } catch (err) {
      setError(err?.message || 'Error al cargar la información de pago.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const activeOrder = orders[0] ?? null;
  // El administrador está pagando la invitación de un cliente (no la suya)
  const forClient = Boolean(invitation?.organizer_id && user?.id && invitation.organizer_id !== user.id);
  const activeMeta = activeOrder ? ORDER_STATUS_META[activeOrder.status] ?? ORDER_STATUS_META.pending : null;

  // Cliente: el monto sale solo (el mayor entre su plan y el precio del diseño que eligió)
  const clientPlan = clientPlanOf(profile);
  const templatePlan = invitation ? templatePlanFor(invitation.theme_slug, invitation.content?.exclusiveDesign) : 'basica';
  const clientAmount = amountToPayBs(templatePlan, clientPlan);
  const clientPkg = getPackageById(orderPackageFor(templatePlan, clientPlan)) || PRICING_PACKAGES[0];

  const handleSelectPackage = async (pkg) => {
    setError('');
    setNotice('');
    setCreatingPkg(pkg.id);
    track('clic_paquete', {
      placement: 'panel_checkout',
      package_id: pkg.id,
      invitation_slug: invitation?.slug,
    });
    try {
      // El pedido queda a nombre del dueño de la invitación (el cliente), aunque lo cree el administrador
      const { order } = await provider.createCheckout({
        organizerId: invitation?.organizer_id || user.id,
        invitationId: id,
        pkg,
      });
      setOrders((prev) => [order, ...prev]);
      if (!isAdmin) notifyPaymentRequest();
      setNotice(
        forClient
          ? 'Pedido creado a nombre del cliente. Cuando te pague, márcalo como pagado en "Pagos".'
          : 'Listo, ya nos avisó el sistema. Te escribiremos por WhatsApp con el QR. También puedes escribirnos tú con el botón verde.'
      );
    } catch (err) {
      setError(err?.message || 'No pudimos crear el pedido.');
    } finally {
      setCreatingPkg('');
    }
  };

  const handleReceiptUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeOrder) return;

    setError('');
    setNotice('');
    setUploading(true);
    try {
      const updated = await provider.submitProof({
        userId: user.id,
        orderId: activeOrder.id,
        file,
        paymentReference: paymentRef,
      });
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setPaymentRef('');
      setNotice('¡Comprobante recibido! Tu pedido pasó a revisión y te avisaremos apenas se apruebe.');
    } catch (err) {
      setError(err?.message || 'No pudimos subir el comprobante.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <p role="status" className="text-sm font-semibold text-[#5d5470]">
        Cargando opciones de pago...
      </p>
    );
  }

  if (!invitation) {
    return (
      <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-6 text-center">
        <p className="text-sm font-bold text-[#c82848]">{error || 'Invitación no disponible.'}</p>
        <Link to="/panel" className="mt-4 inline-block text-xs font-bold text-[#6742f5] underline">
          Volver a mis invitaciones
        </Link>
      </div>
    );
  }

  const canCreateNewOrder =
    !invitation.is_paid && (!activeOrder || ['cancelled', 'refunded'].includes(activeOrder.status));
  const canUploadProof = !forClient && activeOrder && ['pending', 'rejected'].includes(activeOrder.status);

  return (
    <section className="space-y-6">
      <div>
        <Link to="/panel" className="inline-flex items-center gap-1 text-xs font-bold text-[#6742f5] underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isAdmin ? 'Mis invitaciones' : 'Volver a mi panel'}</span>
        </Link>
        <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold">
          {isAdmin ? 'Activar con QR' : 'Pagar mi invitación'} · {invitation.content?.name || invitation.slug}
        </h1>
        <p className="mt-1 text-sm text-[#5d5470]">
          Pago local en Bolivia mediante <strong>{provider.label}</strong> (en Bs, sin datos de tarjetas).
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-3.5 text-xs font-bold text-[#c82848]">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-2xl border-2 border-[#09726a] bg-white p-3.5 text-xs font-bold text-[#09726a]">
          {notice}
        </p>
      )}

      {/* Diseño exclusivo: precio superior (la diferencia se coordina por WhatsApp; el pedido no la cobra) */}
      {isAdmin && invitation.content?.exclusiveDesign && (
        <p role="note" className="flex items-start gap-2.5 rounded-2xl border-2 border-[#c82848] bg-[#fff1f3] p-4 text-sm font-bold text-[#1b1230]">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#c82848]" aria-hidden="true" />
          <span>Este diseño es exclusivo y tiene un precio superior. Te contactaremos por WhatsApp para coordinar la diferencia.</span>
        </p>
      )}

      {/* Aviso de estado actual */}
      {invitation.is_paid ? (
        <div className="rounded-3xl border-2 border-[#1b1230] bg-[#25d366]/15 p-6 shadow-[5px_5px_0_#1b1230] space-y-3">
          <div className="flex items-center gap-2 font-serif text-xl font-extrabold text-[#09726a]">
            <Check className="h-6 w-6" aria-hidden="true" />
            <span>Invitación pagada y activa</span>
          </div>
          <p className="text-sm text-[#1b1230]">
            Límite habilitado: <strong>{invitation.max_guests} invitados</strong>
            {invitation.expires_at && (
              <>
                {' '}· Vigente hasta{' '}
                <strong>{new Date(invitation.expires_at).toLocaleDateString('es-BO')}</strong>
              </>
            )}
          </p>
          <a
            href={`/i/${invitation.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-5 py-2.5 text-xs font-extrabold text-white shadow-[3px_3px_0_#1b1230]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>Abrir invitación publicada (/i/{invitation.slug})</span>
          </a>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-[#1b1230] bg-[#ffc93c]/35 p-4 text-xs font-semibold text-[#1b1230] flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#1b1230]" aria-hidden="true" />
          <span>
            Mientras no se apruebe el pago, tu invitación permanece en <strong>borrador con marca de agua</strong> y no es visible públicamente en <code>/i/{invitation.slug}</code>.
          </span>
        </div>
      )}

      {/* Paso A: Elegir paquete si todavía no existe pedido activo */}
      {canCreateNewOrder && !isAdmin && (
        <div className="space-y-4 rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230]">
          <h2 className="font-serif text-xl font-extrabold">Resumen de tu pedido</h2>
          <dl className="space-y-2 text-base">
            <div className="flex justify-between gap-3">
              <dt className="text-[#5d5470]">Tu plan</dt>
              <dd className="font-bold">
                {getPackageById(clientPlan)?.name} · {formatPriceBs(getPackageById(clientPlan)?.priceBs)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#5d5470]">Diseño elegido</dt>
              <dd className={`font-bold ${clientAmount > (getPackageById(clientPlan)?.priceBs ?? 0) ? 'text-[#c82848]' : ''}`}>
                {templatePlan === 'exclusivo' ? 'Exclusivo' : getPackageById(templatePlan)?.name} · {formatPriceBs(amountToPayBs(templatePlan, 'basica'))}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t-2 border-[#1b1230]/10 pt-2 text-lg">
              <dt className="font-extrabold">Total a pagar</dt>
              <dd className="font-serif text-2xl font-extrabold">{formatPriceBs(clientAmount)}</dd>
            </div>
          </dl>
          <p className="text-sm text-[#5d5470]">
            Al tocar el botón nos llega el aviso. Te escribimos por WhatsApp con el QR; cuando confirmemos tu pago, tu invitación se publica sola.
          </p>
          <button
            type="button"
            disabled={Boolean(creatingPkg)}
            onClick={() => handleSelectPackage({ ...clientPkg, priceBs: clientAmount })}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-5 py-3 text-base font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230] disabled:opacity-60"
          >
            <QrCode className="h-5 w-5" aria-hidden="true" />
            <span>{creatingPkg ? 'Enviando…' : 'Pedir el pago'}</span>
          </button>
        </div>
      )}

      {canCreateNewOrder && isAdmin && (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-xl font-extrabold">1. Elige tu paquete</h2>
            <p className="mt-1 text-xs font-semibold text-[#5d5470]">{PRICING_DISCLAIMER}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRICING_PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                className="flex flex-col justify-between rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230]"
              >
                <div>
                  <span className="inline-block rounded-full border border-[#6742f5] bg-[#efe9ff] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#6742f5]">
                    {pkg.badge}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-extrabold">{pkg.name}</h3>
                  <p className="mt-1 font-serif text-2xl font-extrabold text-[#1b1230]">
                    {formatPriceBs(pkg.priceBs, { prefixDesde: true })}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#5d5470]">
                    {pkg.deliveryTime} · hasta {pkg.defaultMaxGuests} inv.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs text-[#1b1230]">
                    {pkg.includes.slice(0, 4).map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#09726a]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={Boolean(creatingPkg)}
                  onClick={() => handleSelectPackage(pkg)}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-4 py-2.5 text-xs font-extrabold text-white shadow-[3px_3px_0_#1b1230] disabled:opacity-60"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {creatingPkg === pkg.id
                      ? 'Generando pedido...'
                      : pkg.priceBs === null
                        ? `Solicitar ${pkg.name}`
                        : `Elegir ${pkg.name}`}
                  </span>
                </button>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Paso B: Pedido activo -> QR del banco (si existe) o WhatsApp + subida de comprobante */}
      {activeOrder && !invitation.is_paid && (() => {
        const orderPkg = getPackageById(activeOrder.package_id);
        const orderPriceRaw = activeOrder.price_bs ?? activeOrder.amount_bs;
        const orderPriceNum = orderPriceRaw !== null && orderPriceRaw !== undefined ? Number(orderPriceRaw) : null;
        const orderPriceLabel = formatPriceBs(orderPriceNum, { prefixDesde: orderPriceNum !== null });
        const qrPendingMeta = isQrConfigPending(BUSINESS_QR_CONFIG);
        const orderWaHref = whatsappUrl(
          `Hola Eventos & Papel, acabo de crear el pedido para mi invitación "${invitation.content?.name || invitation.slug}" (paquete ${orderPkg?.name || activeOrder.package_id}${orderPriceNum !== null ? `, ${formatPriceBs(orderPriceNum)}` : ''}). ¿Me comparten el QR para completar el pago?`
        );

        return (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-6 shadow-[5px_5px_0_#1b1230] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-extrabold flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-[#6742f5]" aria-hidden="true" />
                  <span>Pago del pedido</span>
                </h2>
                <span className="rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3 py-0.5 text-[11px] font-extrabold uppercase">
                  {activeMeta?.label}
                </span>
              </div>

              <p className="text-xs font-semibold text-[#5d5470]">
                Paquete: <strong className="text-[#1b1230]">{orderPkg?.name || activeOrder.package_id}</strong> ·{' '}
                <strong className="text-[#1b1230]">{orderPriceLabel}</strong>
              </p>

              {!qrImgError ? (
                <>
                  <p className="text-xs leading-relaxed text-[#5d5470]">{BUSINESS_QR_CONFIG.instructions}</p>
                  <div className="mx-auto max-w-[240px] overflow-hidden rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-3 text-center">
                    <img
                      src={BUSINESS_QR_CONFIG.qrImageUrl}
                      alt={`Código QR bancario de ${qrPendingMeta ? 'Eventos & Papel' : BUSINESS_QR_CONFIG.accountHolder}`}
                      onError={() => setQrImgError(true)}
                      className="mx-auto h-48 w-48 object-contain"
                    />
                    {!qrPendingMeta && (
                      <>
                        <p className="mt-2 text-xs font-extrabold text-[#1b1230]">{BUSINESS_QR_CONFIG.accountHolder}</p>
                        <p className="text-[11px] font-semibold text-[#5d5470]">{BUSINESS_QR_CONFIG.bankName}</p>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-4 space-y-3">
                  <p className="text-sm font-bold text-[#1b1230]">
                    Coordina tu pago directo por WhatsApp
                  </p>
                  <p className="text-xs leading-relaxed text-[#5d5470]">
                    Te enviaremos el código QR actualizado y confirmaremos el monto final en Bolivianos antes de pagar. Cuando realices el pago, puedes subir tu comprobante aquí mismo.
                  </p>
                  <a
                    href={orderWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      track('clic_whatsapp', {
                        placement: 'panel_checkout_qr_fallback',
                        package_id: activeOrder.package_id,
                        invitation_slug: invitation.slug,
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-4 py-2.5 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Pedir QR y pagar por WhatsApp</span>
                  </a>
                </div>
              )}

              {!qrImgError && (
                <a
                  href={orderWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    track('clic_whatsapp', {
                      placement: 'panel_checkout_help',
                      package_id: activeOrder.package_id,
                      invitation_slug: invitation.slug,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6742f5] underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>¿Necesitas confirmar el monto final? Escríbenos por WhatsApp</span>
                </a>
              )}
            </div>

            <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-6 shadow-[5px_5px_0_#1b1230] space-y-4">
              <h2 className="font-serif text-xl font-extrabold">Estado de tu pedido</h2>

              <div className="rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-4 space-y-1.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#6742f5]">
                  {activeMeta?.label}
                </p>
                <p className="text-sm text-[#1b1230]">{activeMeta?.notice}</p>
                {activeOrder.review_notes && (
                  <p className="text-xs font-bold text-[#c82848]">
                    Motivo: {activeOrder.review_notes}
                  </p>
                )}
              </div>

              {activeOrder.status === 'review' && (
                <div className="flex items-center gap-2 text-xs font-bold text-[#6742f5]">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>Comprobante enviado. Puedes recargar esta vista para consultar la aprobación.</span>
                </div>
              )}

              {forClient && activeOrder && ['pending', 'rejected', 'review'].includes(activeOrder.status) && (
                <div className="rounded-2xl border-2 border-[#1b1230] bg-[#fff1c2] p-3 text-sm font-semibold">
                  <p>
                    Este pedido es del cliente: él sube su comprobante desde su panel. Si ya te pagó (por QR o en
                    efectivo), márcalo como pagado.
                  </p>
                  <Link
                    to="/panel/admin/pagos"
                    className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-4 py-2 text-sm font-extrabold text-white"
                  >
                    Ir a Pagos para aprobarlo
                  </Link>
                </div>
              )}

              {canUploadProof && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label htmlFor="order-pay-ref" className="block text-xs font-extrabold mb-1">
                      N.º de operación o referencia (opcional)
                    </label>
                    <input
                      id="order-pay-ref"
                      type="text"
                      maxLength={80}
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      placeholder="Ej. QR-884512"
                      className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
                    />
                  </div>

                  <label className="w-full cursor-pointer inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-5 py-3 text-xs font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>{uploading ? 'Subiendo comprobante...' : 'Subir foto del comprobante (máx. 1 MB)'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploading}
                      onChange={handleReceiptUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </section>
  );
}
