import { useEffect, useId, useState } from 'react';
import { Check, Send, Sparkles } from 'lucide-react';
import { PRICING_PACKAGES, EXTRA_ANIMATIONS_SURCHARGE_BS } from '../shared/pricing';
import { whatsappUrl } from '../shared/contact';
import { WhatsAppIcon } from '../shared/Icons';
import { track } from '../shared/analytics';

const EVENT_TYPES = ['Boda', 'Quince años', 'Cumpleaños', 'Bautizo / Baby shower', 'Graduación', 'Navidad', 'Corporativo', 'Otro'];

const ERRORS = {
  nombre_invalido: 'Escribe tu nombre.',
  whatsapp_invalido: 'Escribe un WhatsApp válido, con código de país (ej. 59162138948).',
  solicitud_repetida: 'Ya recibimos este mismo pedido hace un momento. Si quieres cambiar el paquete o el evento, elige otra opción y vuelve a enviarlo.',
  solicitud_reciente: 'Ya recibimos varios pedidos desde este número. Espera unos minutos o escríbenos directo por WhatsApp.',
  demasiadas_solicitudes: 'Hay muchas solicitudes ahora mismo. Escríbenos directo por WhatsApp.',
};

const field =
  'w-full rounded-xl border-2 border-[#1b1230] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1b1230]';
const label = 'block text-xs font-extrabold uppercase tracking-wider mb-1.5';

/** Formulario "Pedir mi invitación": guarda la solicitud y avisa al administrador. */
export default function RequestForm() {
  const uid = useId();
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [eventType, setEventType] = useState('');
  const [packageId, setPackageId] = useState('');
  const [extra, setExtra] = useState(false);
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  // Al enviar, la tarjeta de confirmación es más corta que el formulario: se lleva la vista hasta ella
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => document.getElementById('pedir')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    return () => clearTimeout(id);
  }, [done]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/request-invitation', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name,
          whatsapp,
          event_type: eventType,
          package_id: packageId,
          extra_animations: extra,
          notes,
          website,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload?.error || 'error');
      setDone(true);
      track('solicitud_enviada', { package_id: packageId || 'sin_elegir', extra_animations: extra });
    } catch (err) {
      setError(ERRORS[err?.message] || 'No pudimos enviar tu pedido. Escríbenos directo por WhatsApp.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div id="pedir" role="status" className="mx-auto mt-14 max-w-xl rounded-3xl border-2 border-[#1b1230] bg-white p-6 text-center shadow-[6px_6px_0_#1b1230]">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-[#1b1230] bg-[#ffc93c]">
          <Check className="h-6 w-6" aria-hidden="true" />
        </span>
        <h3 className="mt-3 font-serif text-2xl font-extrabold">¡Pedido recibido!</h3>
        <p className="mt-2 text-sm text-[#5d5470]">
          Te escribiremos por WhatsApp para enviarte tu enlace y que armes tu invitación.
        </p>
        <a
          href={whatsappUrl(`Hola Eventos & Papel, soy ${name}. Acabo de enviar mi pedido desde la página.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="ff-btn ff-btn--green mt-5 inline-flex"
        >
          <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
          <span>Escribirnos ahora</span>
        </a>
      </div>
    );
  }

  return (
    <form
      id="pedir"
      onSubmit={submit}
      noValidate
      className="mx-auto mt-14 max-w-xl space-y-4 rounded-3xl border-2 border-[#1b1230] bg-white p-6 shadow-[6px_6px_0_#1b1230]"
    >
      <div className="text-center">
        <p className="ff-eyebrow">Pídela ahora</p>
        <h3 className="mt-1 font-serif text-2xl font-extrabold">Quiero mi invitación</h3>
        <p className="mt-1 text-sm text-[#5d5470]">Déjanos tus datos y te enviamos por WhatsApp tu enlace para armarla.</p>
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${uid}-web`}>Sitio web</label>
        <input id={`${uid}-web`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div>
        <label htmlFor={`${uid}-n`} className={label}>Tu nombre</label>
        <input id={`${uid}-n`} className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" required />
      </div>
      <div>
        <label htmlFor={`${uid}-w`} className={label}>Tu WhatsApp (con código de país)</label>
        <input id={`${uid}-w`} className={field} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="591XXXXXXXX" inputMode="tel" autoComplete="tel" required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-e`} className={label}>Tipo de evento</label>
          <select id={`${uid}-e`} className={field} value={eventType} onChange={(e) => setEventType(e.target.value)}>
            <option value="">Elige uno</option>
            {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${uid}-p`} className={label}>Paquete</label>
          <select id={`${uid}-p`} className={field} value={packageId} onChange={(e) => setPackageId(e.target.value)}>
            <option value="">Aún no sé</option>
            {PRICING_PACKAGES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-dashed border-[#6742f5] bg-[#efe9ff] p-3">
        <input type="checkbox" checked={extra} onChange={(e) => setExtra(e.target.checked)} className="mt-1 h-4 w-4" />
        <span className="text-sm">
          <strong className="inline-flex items-center gap-1"><Sparkles className="h-4 w-4 text-[#6742f5]" aria-hidden="true" /> Quiero animaciones extra o a medida</strong>
          <span className="mt-0.5 block text-xs text-[#5d5470]">
            Tiene un recargo orientativo de +Bs {EXTRA_ANIMATIONS_SURCHARGE_BS}. Si quieres algo distinto, escríbeme y lo conversamos para ponerlo en tu invitación.
          </span>
        </span>
      </label>

      <div>
        <label htmlFor={`${uid}-t`} className={label}>Cuéntanos más (opcional)</label>
        <textarea id={`${uid}-t`} className={field} rows={3} maxLength={600} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Fecha del evento, colores, ideas…" />
      </div>

      {error && <p role="alert" className="text-xs font-bold text-[#c82848]">{error}</p>}

      <button type="submit" disabled={busy} className="ff-btn ff-btn--green w-full justify-center disabled:opacity-60">
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{busy ? 'Enviando…' : 'Enviar mi pedido'}</span>
      </button>
      <p className="text-center text-[11px] text-[#5d5470]">
        Solo usamos tu número para escribirte sobre tu pedido.{' '}
        <a href={whatsappUrl('Hola Eventos & Papel, quiero hablar sobre animaciones a medida para mi invitación.')} target="_blank" rel="noopener noreferrer" className="font-bold underline">
          ¿Prefieres hablar con nosotros?
        </a>
      </p>
    </form>
  );
}
