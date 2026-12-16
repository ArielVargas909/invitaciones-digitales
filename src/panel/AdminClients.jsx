import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Link2, MessageCircle, RefreshCw, Trash2, UserPlus } from 'lucide-react';
import { PLAN_IDS, planName, planPriceBs, formatPriceBs } from '../landing-options/shared/pricing';
import { supabase } from '../lib/supabase';
import { callAdmin } from './adminApi';

const ERRORS = {
  solo_administradores: 'Solo los administradores pueden generar accesos.',
  no_autenticado: 'Tu sesión venció. Vuelve a entrar al panel.',
  whatsapp_invalido: 'El WhatsApp debe tener entre 8 y 15 dígitos (con código de país, por ejemplo 591...).',
  correo_invalido: 'Ese correo no es válido.',
  falta_contacto: 'Escribe al menos el WhatsApp del cliente.',
  servidor_no_configurado: 'Falta configurar la clave de servicio en Cloudflare (SUPABASE_SERVICE_ROLE_KEY).',
  no_se_pudo_generar: 'No se pudo generar el acceso. Intenta de nuevo.',
  no_puedes_eliminarte: 'No puedes eliminar tu propia cuenta.',
  no_se_elimina_administrador: 'No se puede eliminar a un administrador.',
  cliente_no_encontrado: 'Ese cliente ya no existe.',
  no_se_pudo_eliminar: 'No se pudo eliminar. No se borró nada; intenta de nuevo.',
  consulta_fallida: 'No se pudo cargar la lista. Intenta de nuevo.',
  plan_invalido: 'Elige un plan válido.',
  falta_sql_plan: 'Falta ejecutar en Supabase el archivo 20261218000100_client_builds_invitation.sql (SQL Editor → pegar → Run).',
  no_se_pudo_guardar: 'No se pudo guardar. Revisa que ejecutaste en Supabase el archivo 20261218000100_client_builds_invitation.sql.',
  no_se_da_acceso_a_administrador: 'Las cuentas de administrador no usan enlace de acceso.',
};

/** Lista de planes para los selectores ("Interactiva · Bs 120"). */
const PLAN_OPTIONS = PLAN_IDS.map((id) => ({ id, label: `${planName(id)} · ${formatPriceBs(planPriceBs(id))}` }));

const isInternalEmail = (e) => /@wa\.eventosypapel\.com$/i.test(e || '');
const waText = (name, link) =>
  `Hola${name ? ` ${name}` : ''}, este es tu enlace personal de Eventos & Papel para armar tu invitación:\n${link}\n\nÁbrelo, toca "Entrar a mi panel", elige tu diseño y llena tus datos. Puedes volver a entrar con este mismo enlace cuando quieras. No lo compartas con nadie.`;

const fmtBs = (n) => `Bs ${new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 }).format(n || 0)}`;

/** Plan del cliente y su enlace personal reutilizable (copiar, enviar por WhatsApp o renovar). */
function ClientAccessTools({ client, onError, onSaved }) {
  const [plan, setPlan] = useState(client.plan_id || 'basica');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState('');
  const [copied, setCopied] = useState(false);

  const savePlan = async (next) => {
    const prev = plan;
    setPlan(next);
    setBusy('plan');
    try {
      await callAdmin('/api/admin-clients', { method: 'POST', body: JSON.stringify({ action: 'set_plan', id: client.id, plan_id: next }) });
      onSaved?.();
    } catch (err) {
      setPlan(prev);
      onError(ERRORS[err?.message] || 'No se pudo cambiar el plan.');
    } finally {
      setBusy('');
    }
  };

  const getLink = async (renew = false) => {
    if (renew && !window.confirm('Se creará un enlace nuevo y el anterior dejará de funcionar. ¿Continuar?')) return;
    setBusy(renew ? 'renew' : 'link');
    try {
      const res = await callAdmin('/api/admin-clients', { method: 'POST', body: JSON.stringify({ action: 'access_link', id: client.id, renew }) });
      setLink(res.link);
    } catch (err) {
      onError(ERRORS[err?.message] || 'No se pudo obtener el enlace.');
    } finally {
      setBusy('');
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copia el enlace:', link);
    }
  };

  const digits = String(client.whatsapp || '').replace(/\D/g, '');
  return (
    <div className="mt-3 space-y-2">
      <label className="flex items-center gap-2 text-xs font-extrabold">
        Plan:
        <select
          value={plan}
          disabled={busy === 'plan'}
          onChange={(e) => savePlan(e.target.value)}
          className="min-h-9 rounded-lg border-2 border-[#1b1230] bg-white px-2 py-1 text-xs font-bold"
        >
          {PLAN_OPTIONS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      {link ? (
        <div className="space-y-2 rounded-xl border-2 border-[#1b1230]/15 bg-[#fff8f1] p-2.5">
          <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Enlace de acceso" className="w-full rounded-lg border border-[#1b1230]/30 bg-white px-2 py-1.5 text-[11px]" />
          <div className="flex flex-wrap gap-2">
            {digits && (
              <a
                href={`https://wa.me/${digits}?text=${encodeURIComponent(waText(client.full_name || '', link))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-3 py-1.5 text-xs font-extrabold"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Enviar
              </a>
            )}
            <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-white px-3 py-1.5 text-xs font-extrabold">
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
            <button type="button" onClick={() => getLink(true)} disabled={Boolean(busy)} className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#c82848] bg-white px-3 py-1.5 text-xs font-extrabold text-[#c82848]">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> {busy === 'renew' ? 'Creando…' : 'Cambiar enlace'}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => getLink(false)} disabled={Boolean(busy)} className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#efe9ff] px-3 py-1.5 text-xs font-extrabold text-[#4b2fc9]">
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> {busy === 'link' ? 'Cargando…' : 'Ver enlace de acceso'}
        </button>
      )}
    </div>
  );
}

function ClientsList() {
  const [clients, setClients] = useState(null);
  const [error, setError] = useState('');
  const [target, setTarget] = useState(null);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const { clients: list } = await callAdmin('/api/admin-clients');
      setClients(list);
    } catch (err) {
      setError(`${ERRORS[err?.message] || 'No se pudo cargar la lista.'} (código: ${err?.status || '-'} ${err?.message || ''}${err?.detail ? ` · ${err.detail}` : ''})`);
      setClients([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async () => {
    setBusy(true);
    setError('');
    try {
      await callAdmin('/api/admin-clients', {
        method: 'POST',
        body: JSON.stringify({ action: 'delete', id: target.id, confirm: typed }),
      });
      setTarget(null);
      setTyped('');
      await load();
    } catch (err) {
      setError(ERRORS[err?.message] || 'No se pudo eliminar.');
    } finally {
      setBusy(false);
    }
  };

  const label = (c) => c.full_name || (isInternalEmail(c.email) ? `+${c.whatsapp || ''}` : c.email) || 'Sin nombre';

  return (
    <div className="mt-6">
      <p className="text-sm text-[#5d5470]">Tus clientes registrados. Elimina a quienes ya no usan el servicio.</p>
      {error && <p role="alert" className="mt-3 text-xs font-bold text-[#c82848]">{error}</p>}

      {clients === null ? (
        <p className="mt-4 text-sm text-[#5d5470]">Cargando...</p>
      ) : clients.length === 0 ? (
        <p className="mt-4 text-sm text-[#5d5470]">Aún no hay clientes.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {clients.map((c) => (
            <li key={c.id} className="rounded-2xl border-2 border-[#1b1230] bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-extrabold">
                    {label(c)}
                    {c.is_admin && <span className="ml-2 rounded-full bg-[#efe9ff] px-2 py-0.5 text-[10px] font-extrabold text-[#6742f5]">ADMIN</span>}
                    {c.is_self && <span className="ml-2 rounded-full bg-[#e7fff3] px-2 py-0.5 text-[10px] font-extrabold text-[#09726a]">TÚ</span>}
                  </p>
                  <p className="truncate text-xs text-[#5d5470]">
                    {isInternalEmail(c.email) ? 'Acceso por WhatsApp' : c.email}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#5d5470]">
                    {c.invitations} invitación(es) · {c.orders} pedido(s) · {fmtBs(c.paid_bs)} pagados
                  </p>
                  {!c.is_admin && <ClientAccessTools client={c} onError={setError} onSaved={load} />}
                </div>
                {!c.is_admin && !c.is_self && (
                  <button
                    type="button"
                    onClick={() => {
                      setTarget(c);
                      setTyped('');
                      setError('');
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-[#c82848] px-3 py-1.5 text-xs font-extrabold text-[#c82848]"
                    aria-label={`Eliminar a ${label(c)}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Eliminar
                  </button>
                )}
              </div>

              {target?.id === c.id && (
                <div role="alertdialog" aria-label="Confirmar eliminación" className="mt-3 space-y-2 rounded-xl border-2 border-[#c82848] bg-[#fff1f3] p-3">
                  <p className="text-xs font-bold text-[#7a1230]">
                    Se borrará para siempre: {c.invitations} invitación(es) con sus invitados y confirmaciones, {c.orders} pedido(s)
                    ({fmtBs(c.paid_bs)} pagados), y sus fotos y comprobantes. No se puede deshacer. Si necesitas el registro de lo que pagó,
                    anótalo antes.
                  </p>
                  <label htmlFor={`del-${c.id}`} className="block text-xs font-extrabold">
                    Escribe ELIMINAR para confirmar
                  </label>
                  <input
                    id={`del-${c.id}`}
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    autoComplete="off"
                    className="w-full rounded-lg border-2 border-[#c82848] bg-white px-3 py-2 text-sm font-bold"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={typed !== 'ELIMINAR' || busy}
                      onClick={remove}
                      className="rounded-full border-2 border-[#c82848] bg-[#c82848] px-4 py-1.5 text-xs font-extrabold text-white disabled:opacity-40"
                    >
                      {busy ? 'Eliminando...' : 'Eliminar definitivamente'}
                    </button>
                    <button type="button" onClick={() => setTarget(null)} className="rounded-full border-2 border-[#1b1230] bg-white px-4 py-1.5 text-xs font-extrabold">
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function NewClientForm() {
  const query = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const [name, setName] = useState(query.get('nombre') || '');
  const [whatsapp, setWhatsapp] = useState(query.get('whatsapp') || '');
  const [email, setEmail] = useState('');
  const [planId, setPlanId] = useState(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('plan');
      return PLAN_IDS.includes(p) ? p : 'basica';
    } catch {
      return 'basica';
    }
  });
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
        body: JSON.stringify({ name, whatsapp, email, plan_id: planId }),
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
      <Link to="/panel/admin/clientes" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6742f5] underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Lista de clientes
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-extrabold">Nuevo cliente</h1>
      <p className="mt-2 text-sm text-[#5d5470]">
        Registra al cliente y genera su enlace personal para enviarlo por WhatsApp. Entra con un toque, sin correo ni contraseña.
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
          <label htmlFor="cl-plan" className={label}>Plan que eligió</label>
          <select id="cl-plan" className={field} value={planId} onChange={(e) => setPlanId(e.target.value)}>
            {PLAN_OPTIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-[#5d5470]">Los diseños de un plan mayor le aparecerán en rojo con su precio.</p>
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
            El cliente puede usar este enlace todas las veces que quiera. Si lo comparte por error, en "Clientes" puedes cambiarlo y el anterior deja de servir.
          </p>
        </div>
      )}
    </section>
  );
}

/** Pantalla "Clientes": lista, con acceso al registro de un cliente nuevo. */
export default function AdminClients() {
  return (
    <section className="mx-auto max-w-xl px-4 py-8">
      <Link to="/panel" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6742f5] underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Mis invitaciones
      </Link>
      <div className="mt-4 flex items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-extrabold">Clientes</h1>
        <Link
          to="/panel/admin/clientes/nuevo"
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-4 py-2 text-xs font-extrabold text-white shadow-[3px_3px_0_#1b1230]"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" /> Nuevo cliente
        </Link>
      </div>
      <ClientsList />
    </section>
  );
}
