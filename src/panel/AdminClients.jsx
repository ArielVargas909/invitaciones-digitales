import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Copy, MessageCircle, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';

const ERRORS = {
  solo_administradores: 'Solo los administradores pueden generar accesos.',
  no_autenticado: 'Tu sesión venció. Vuelve a entrar al panel.',
  whatsapp_invalido: 'El WhatsApp debe tener entre 8 y 15 dígitos (con código de país, por ejemplo 591...).',
  correo_invalido: 'Ese correo no es válido.',
  falta_contacto: 'Escribe al menos el WhatsApp del cliente.',
  servidor_no_configurado: 'Falta configurar la clave de servicio en Cloudflare (SUPABASE_SERVICE_ROLE_KEY).',
  no_se_pudo_generar: 'No se pudo generar el acceso. Intenta de nuevo.',
};

const waText = (name, link) =>
  `Hola${name ? ` ${name}` : ''}, este es tu acceso personal al panel de Eventos & Papel:\n${link}\n\nAbre el enlace, toca "Entrar a mi panel" y ahí verás tus invitaciones y confirmaciones. Es de un solo uso y no lo compartas.`;

export default function AdminClients() {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setCopied(false);
    setBusy(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (!token) throw new Error('no_autenticado');
      const res = await fetch('/api/client-access', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, whatsapp, email }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload?.error || 'no_se_pudo_generar');
      setResult(payload);
    } catch (err) {
      setError(ERRORS[err?.message] || 'No se pudo generar el acceso. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('No se pudo copiar. Selecciona el enlace y cópialo a mano.');
    }
  };

  const digits = whatsapp.replace(/\D/g, '');
  const waHref = `https://wa.me/${digits}?text=${encodeURIComponent(waText(name.trim(), result?.link ?? ''))}`;
  const field =
    'w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3.5 py-2.5 text-sm font-medium text-[#1b1230]';
  const label = 'block text-xs font-extrabold uppercase tracking-wider mb-1.5';

  return (
    <section className="mx-auto max-w-xl px-4 py-8">
      <Link to="/panel" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6742f5] underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Mis invitaciones
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-extrabold">Acceso de clientes</h1>
      <p className="mt-2 text-sm text-[#5d5470]">
        Genera un enlace personal y envíalo por WhatsApp. El cliente entra con un toque, sin correo ni contraseña.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230]">
        <div>
          <label htmlFor="cl-name" className={label}>Nombre del cliente</label>
          <input id="cl-name" className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="off" />
        </div>
        <div>
          <label htmlFor="cl-wa" className={label}>WhatsApp (con código de país)</label>
          <input id="cl-wa" className={field} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="591XXXXXXXX" inputMode="tel" autoComplete="off" />
        </div>
        <div>
          <label htmlFor="cl-mail" className={label}>Correo (opcional)</label>
          <input id="cl-mail" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Solo si el cliente quiere usarlo" autoComplete="off" />
        </div>
        {error && <p role="alert" className="text-xs font-bold text-[#c82848]">{error}</p>}
        <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-5 py-3 text-sm font-extrabold text-white shadow-[4px_4px_0_#1b1230] disabled:opacity-60">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          {busy ? 'Generando...' : 'Generar acceso'}
        </button>
      </form>

      {result && (
        <div role="status" className="mt-6 space-y-3 rounded-3xl border-2 border-[#1b1230] bg-[#fff8f1] p-5">
          <p className="text-sm font-extrabold text-[#09726a]">Acceso listo. Envíaselo al cliente:</p>
          <input readOnly value={result.link} onFocus={(e) => e.target.select()} aria-label="Enlace de acceso" className={`${field} text-xs`} />
          <div className="flex flex-wrap gap-2">
            {digits && (
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-4 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]">
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> Enviar por WhatsApp
              </a>
            )}
            <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-white px-4 py-2 text-xs font-extrabold">
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? 'Copiado' : 'Copiar enlace'}
            </button>
          </div>
          <p className="text-xs text-[#5d5470]">
            Sirve una sola vez y vence en poco tiempo. Si deja de funcionar, genera otro. Para probarlo, ábrelo en una ventana privada.
          </p>
        </div>
      )}
    </section>
  );
}
