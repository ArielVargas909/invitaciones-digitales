import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink, Share2, Copy, Check, Users, ListChecks, QrCode, CheckCircle2, MessageCircle, RefreshCw, PenLine, Plus, Clock,
} from 'lucide-react';
import { listMyInvitations, listOrdersForInvitation } from '../lib/panelApi';
import { whatsappUrl } from '../landing-options/shared/contact';
import TemplatePreview from '../landing-options/shared/TemplatePreview';
import { EXTRA_EDIT_PRICE_BS, FREE_EDITS_AFTER_PUBLISH, formatPriceBs, planName } from '../landing-options/shared/pricing';
import { clientPlanOf, planPriceBs } from '../lib/plans';

const DATE_FMT = new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const text = DATE_FMT.format(d);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const BTN = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-[#1b1230] px-3 py-2.5 text-base font-extrabold text-center';

/** Estado de la invitación en palabras simples. */
function statusOf(inv, order) {
  if (inv.status === 'published') return { label: 'Publicada', tone: 'bg-[#25d366]' };
  if (inv.is_paid) return { label: 'Pagada · publicándose', tone: 'bg-[#25d366]' };
  if (order && ['pending', 'review'].includes(order.status)) return { label: 'Esperando tu pago', tone: 'bg-[#ffc93c]' };
  return { label: 'Borrador', tone: 'bg-[#efe9ff]' };
}

/**
 * Panel del cliente (diagrama de actividades): arma su invitación, la guarda, pide el pago y,
 * una vez publicada, la comparte. Después de publicarla tiene 4 ediciones gratis.
 */
export default function ClientHome({ profile }) {
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const plan = clientPlanOf(profile);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const list = await listMyInvitations();
      setItems(list);
      const pairs = await Promise.all(
        list.map(async (inv) => [inv.id, (await listOrdersForInvitation(inv.id).catch(() => []))[0] ?? null])
      );
      setOrders(Object.fromEntries(pairs));
    } catch {
      setError('No pudimos cargar tu invitación. Revisa tu conexión a internet e intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const copyLink = async (inv, url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(inv.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt('Copia el enlace de tu invitación:', url);
    }
  };

  const firstName = (profile?.full_name || '').split(' ')[0];

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold">{firstName ? `¡Hola, ${firstName}!` : '¡Hola!'}</h1>
        <p className="mt-1 text-base text-[#5d5470]">
          Tu plan: <strong className="text-[#1b1230]">{planName(plan)} · {formatPriceBs(planPriceBs(plan))}</strong>
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-4 text-sm font-bold text-[#c82848]">
          <p>{error}</p>
          <button type="button" onClick={load} className={`${BTN} mt-3 bg-white text-[#1b1230]`}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Intentar de nuevo</span>
          </button>
        </div>
      )}

      {loading ? (
        <p role="status" className="text-base font-semibold text-[#5d5470]">Cargando tu invitación…</p>
      ) : !error && items.length === 0 ? (
        <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-6 text-center shadow-[6px_6px_0_#1b1230]">
          <h2 className="font-serif text-2xl font-extrabold">Arma tu invitación</h2>
          <ol className="mx-auto mt-4 max-w-sm space-y-2 text-left text-base text-[#5d5470]">
            <li><strong className="text-[#1b1230]">1.</strong> Elige el diseño que más te guste.</li>
            <li><strong className="text-[#1b1230]">2.</strong> Escribe los datos de tu evento, fotos y música.</li>
            <li><strong className="text-[#1b1230]">3.</strong> Guarda y pide el pago: te escribimos con el QR.</li>
          </ol>
          <Link to="/panel/nueva" className={`${BTN} mt-6 w-full bg-[#6742f5] text-white shadow-[4px_4px_0_#1b1230]`}>
            <PenLine className="h-5 w-5" aria-hidden="true" />
            <span>Empezar mi invitación</span>
          </Link>
        </div>
      ) : (
        <>
          {items.map((inv) => {
            const name = inv.content?.name || 'Mi invitación';
            const isPublished = inv.status === 'published';
            const order = orders[inv.id];
            const st = statusOf(inv, order);
            const url = `${window.location.origin}/i/${inv.slug}`;
            const date = formatDate(inv.content?.date);
            const shareText = `${name}: te comparto mi invitación. ${url}`;
            const freeEdits = typeof inv.free_edits === 'number' ? inv.free_edits : FREE_EDITS_AFTER_PUBLISH;
            const editsLeft = Math.max(0, freeEdits - (inv.edits_used || 0));
            const waitingPayment = !inv.is_paid && order && ['pending', 'review'].includes(order.status);
            return (
              <article key={inv.id} className="overflow-hidden rounded-3xl border-2 border-[#1b1230] bg-white shadow-[6px_6px_0_#1b1230]">
                <div className="relative h-40 border-b-2 border-[#1b1230] overflow-hidden">
                  <TemplatePreview scene={inv.content?.exclusiveDesign || inv.theme_slug} />
                  <span className={`absolute left-3 top-3 z-10 rounded-full border-2 border-[#1b1230] px-3 py-1 text-xs font-extrabold ${st.tone}`}>
                    {st.label}
                  </span>
                </div>

                <div className="space-y-5 p-4 sm:p-5">
                  <div>
                    <h2 className="font-serif text-xl font-extrabold leading-snug [overflow-wrap:anywhere]">{name}</h2>
                    {date && <p className="mt-1 text-base text-[#5d5470]">{date}</p>}
                  </div>

                  {isPublished ? (
                    <>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <a href={`/i/${inv.slug}`} target="_blank" rel="noopener noreferrer" className={`${BTN} bg-[#6742f5] text-white`}>
                          <ExternalLink className="h-5 w-5" aria-hidden="true" />
                          <span>Ver mi invitación</span>
                        </a>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${BTN} bg-[#25d366] text-[#1b1230]`}
                        >
                          <Share2 className="h-5 w-5" aria-hidden="true" />
                          <span>Compartir por WhatsApp</span>
                        </a>
                        <button type="button" onClick={() => copyLink(inv, url)} className={`${BTN} bg-white text-[#1b1230] sm:col-span-2`}>
                          {copiedId === inv.id ? (
                            <>
                              <Check className="h-5 w-5 text-[#09726a]" aria-hidden="true" />
                              <span>¡Enlace copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-5 w-5" aria-hidden="true" />
                              <span>Copiar el enlace</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="rounded-2xl border-2 border-[#1b1230]/15 p-3.5">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#5d5470]">Cambios</p>
                        {editsLeft > 0 ? (
                          <>
                            <p className="mt-1 text-base text-[#5d5470]">
                              Te {editsLeft === 1 ? 'queda 1 edición gratis' : `quedan ${editsLeft} ediciones gratis`}.
                            </p>
                            <Link to={`/panel/editar/${inv.id}`} className={`${BTN} mt-3 w-full bg-[#efe9ff] text-[#4b2fc9]`}>
                              <PenLine className="h-5 w-5" aria-hidden="true" />
                              <span>Editar mi invitación</span>
                            </Link>
                          </>
                        ) : (
                          <>
                            <p className="mt-1 text-base text-[#5d5470]">
                              Ya usaste tus {freeEdits} ediciones gratis. Cada edición extra cuesta {formatPriceBs(EXTRA_EDIT_PRICE_BS)}.
                            </p>
                            <a
                              href={whatsappUrl(`Hola Eventos & Papel, quiero una edición extra (${formatPriceBs(EXTRA_EDIT_PRICE_BS)}) para mi invitación "${name}".`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`${BTN} mt-3 w-full bg-[#25d366] text-[#1b1230]`}
                            >
                              <MessageCircle className="h-5 w-5" aria-hidden="true" />
                              <span>Pedir una edición extra</span>
                            </a>
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2.5">
                      <Link to={`/panel/editar/${inv.id}`} className={`${BTN} w-full bg-[#6742f5] text-white`}>
                        <PenLine className="h-5 w-5" aria-hidden="true" />
                        <span>{inv.is_paid ? 'Revisar mi invitación' : 'Seguir editando'}</span>
                      </Link>
                      {inv.is_paid ? (
                        <p className="flex items-center gap-2 rounded-2xl bg-[#e7fff3] p-3.5 text-base font-bold text-[#09726a]">
                          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                          Pago confirmado. Tu invitación se está publicando.
                        </p>
                      ) : waitingPayment ? (
                        <div className="rounded-2xl bg-[#fff8e1] p-3.5">
                          <p className="flex items-center gap-2 text-base font-bold text-[#1b1230]">
                            <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
                            Ya pediste el pago. Te escribiremos por WhatsApp con el QR.
                          </p>
                          <Link to={`/panel/invitacion/${inv.id}/pago`} className="mt-2 inline-block text-sm font-bold text-[#6742f5] underline">
                            Ver detalle del pago
                          </Link>
                        </div>
                      ) : (
                        <Link to={`/panel/invitacion/${inv.id}/pago`} className={`${BTN} w-full bg-[#25d366] text-[#1b1230]`}>
                          <QrCode className="h-5 w-5" aria-hidden="true" />
                          <span>Ya está lista: pedir el pago</span>
                        </Link>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <Link to={`/panel/invitacion/${inv.id}/invitados`} className={`${BTN} bg-white text-[#4b2fc9] !text-sm`}>
                      <Users className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>Mis invitados</span>
                    </Link>
                    <Link to={`/panel/invitacion/${inv.id}/rsvp`} className={`${BTN} bg-white text-[#1b1230] !text-sm`}>
                      <ListChecks className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>Quién confirmó</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}

          <div className="flex flex-col items-center gap-3 pt-2 text-center">
            <Link to="/panel/nueva" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6742f5] underline">
              <Plus className="h-4 w-4" aria-hidden="true" /> Crear otra invitación
            </Link>
            <a
              href={whatsappUrl('Hola Eventos & Papel, tengo una duda con mi invitación.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1b1230] underline"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> ¿Dudas? Escríbenos por WhatsApp
            </a>
          </div>
        </>
      )}
    </section>
  );
}
