import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Share2, Copy, Check, Users, ListChecks, QrCode, CheckCircle2, MessageCircle, RefreshCw, Type } from 'lucide-react';
import { listMyInvitations } from '../lib/panelApi';
import { whatsappUrl } from '../landing-options/shared/contact';
import TemplatePreview from '../landing-options/shared/TemplatePreview';

const DATE_FMT = new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const text = DATE_FMT.format(d);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const BTN = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border-2 border-[#1b1230] px-3 py-2.5 text-sm font-extrabold text-center';

/**
 * Inicio del panel para clientes: sus invitaciones en tarjetas grandes con lo que más usan
 * (ver, compartir, invitados, confirmaciones y pago) y un botón para pedir cambios por WhatsApp.
 * Los clientes no crean ni diseñan invitaciones: eso lo hace el administrador.
 */
export default function ClientHome({ profile }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      setItems(await listMyInvitations());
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
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold">
          {firstName ? `¡Hola, ${firstName}!` : '¡Hola!'}
        </h1>
        <p className="mt-1 text-base text-[#5d5470]">Aquí ves tu invitación, la compartes y revisas quién confirmó.</p>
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
          <h2 className="font-serif text-xl font-extrabold">Tu invitación todavía se está preparando</h2>
          <p className="mt-2 text-base text-[#5d5470]">
            Cuando esté lista aparecerá aquí. Si tienes dudas, escríbenos por WhatsApp.
          </p>
          <a
            href={whatsappUrl('Hola Eventos & Papel, quiero saber cómo va mi invitación.')}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BTN} mt-5 bg-[#25d366] text-[#1b1230]`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>Escribir por WhatsApp</span>
          </a>
        </div>
      ) : (
        items.map((inv) => {
          const name = inv.content?.name || 'Mi invitación';
          const isPublished = inv.status === 'published';
          const url = `${window.location.origin}/i/${inv.slug}`;
          const date = formatDate(inv.content?.date);
          const shareText = `${name}: te comparto mi invitación. ${url}`;
          return (
            <article
              key={inv.id}
              className="overflow-hidden rounded-3xl border-2 border-[#1b1230] bg-white shadow-[6px_6px_0_#1b1230]"
            >
              <div className="relative h-36 border-b-2 border-[#1b1230] overflow-hidden">
                <TemplatePreview scene={inv.theme_slug} />
                <span
                  className={`absolute left-3 top-3 z-10 rounded-full border-2 border-[#1b1230] px-3 py-1 text-xs font-extrabold ${
                    isPublished ? 'bg-[#25d366]' : 'bg-[#ffc93c]'
                  }`}
                >
                  {isPublished ? 'Publicada' : 'Todavía no publicada'}
                </span>
              </div>

              <div className="space-y-5 p-4 sm:p-5">
                <div>
                  <h2 className="font-serif text-xl font-extrabold leading-snug [overflow-wrap:anywhere]">{name}</h2>
                  {date && <p className="mt-1 text-base text-[#5d5470]">{date}</p>}
                </div>

                {isPublished ? (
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
                ) : (
                  <p className="rounded-2xl bg-[#fff8f1] p-3.5 text-base text-[#5d5470]">
                    Podrás verla y compartirla cuando esté publicada.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <Link to={`/panel/invitacion/${inv.id}/invitados`} className={`${BTN} bg-[#efe9ff] text-[#4b2fc9]`}>
                    <Users className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Mis invitados</span>
                  </Link>
                  <Link to={`/panel/invitacion/${inv.id}/rsvp`} className={`${BTN} bg-[#ffc93c] text-[#1b1230]`}>
                    <ListChecks className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Quién confirmó</span>
                  </Link>
                </div>

                {inv.client_can_customize && (
                  <Link to={`/panel/invitacion/${inv.id}/personalizar`} className={`${BTN} w-full bg-[#f6f3ff] text-[#4b2fc9]`}>
                    <Type className="h-5 w-5" aria-hidden="true" />
                    <span>Personalizar el tipo de letra</span>
                  </Link>
                )}

                <div className="rounded-2xl border-2 border-[#1b1230]/15 p-3.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#5d5470]">Pago</p>
                  {inv.is_paid ? (
                    <p className="mt-1 flex items-center gap-2 text-base font-bold text-[#09726a]">
                      <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>
                        Pago aprobado
                        {inv.expires_at ? ` · Activa hasta el ${new Date(inv.expires_at).toLocaleDateString('es-BO')}` : ''}
                      </span>
                    </p>
                  ) : (
                    <>
                      <p className="mt-1 text-base text-[#5d5470]">
                        Falta el pago. Puedes pagar con QR desde tu banco y enviarnos el comprobante aquí mismo.
                      </p>
                      <Link to={`/panel/invitacion/${inv.id}/pago`} className={`${BTN} mt-3 w-full bg-[#25d366] text-[#1b1230]`}>
                        <QrCode className="h-5 w-5" aria-hidden="true" />
                        <span>Pagar con QR</span>
                      </Link>
                    </>
                  )}
                </div>

                <a
                  href={whatsappUrl(`Hola, quiero cambiar algo de mi invitación "${name}"…`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${BTN} w-full bg-white text-[#1b1230]`}
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Pedir un cambio por WhatsApp</span>
                </a>
              </div>
            </article>
          );
        })
      )}
    </section>
  );
}
