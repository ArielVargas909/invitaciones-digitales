import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, BellOff, Check, Download, MessageCircle, Sparkles, X } from 'lucide-react';
import { callAdmin } from './adminApi';
import { adminListOrders } from '../lib/panelApi';
import { PRICING_PACKAGES, EXTRA_ANIMATIONS_SURCHARGE_BS } from '../landing-options/shared/pricing';

const ERRORS = {
  solo_administradores: 'Solo los administradores pueden ver las solicitudes.',
  no_autenticado: 'Tu sesión venció. Vuelve a entrar al panel.',
  consulta_fallida: 'No se pudieron cargar las solicitudes. Intenta de nuevo.',
  whatsapp_invalido: 'El WhatsApp de esta solicitud no es válido.',
  no_se_pudo_generar: 'No se pudo generar el acceso. Intenta de nuevo.',
  falta_sql_plan: 'Falta ejecutar en Supabase el archivo 20261218000100_client_builds_invitation.sql (SQL Editor → pegar → Run).',
  no_se_pudo_guardar: 'Se creó la cuenta pero no se pudo guardar su enlace. Intenta de nuevo.',
  respuesta_inesperada: 'Supabase respondió algo inesperado al crear la cuenta. Intenta de nuevo.',
  servidor_no_configurado: 'Falta configurar la clave de servicio en Cloudflare (SUPABASE_SERVICE_ROLE_KEY).',
  no_se_da_acceso_a_administrador: 'Ese número es de una cuenta de administrador: no se le crea enlace.',
};

const STATUS_LABEL = { new: 'Nueva', contacted: 'Contactada', done: 'Hecha', discarded: 'Descartada' };
const PACKAGE_NAME = Object.fromEntries((PRICING_PACKAGES || []).map((p) => [p.id, p.name]));

const fmtDate = (iso) =>
  new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

/* ------------------------------------------------------------------ */
/* Contador de solicitudes nuevas (para el botón del encabezado)       */
/* ------------------------------------------------------------------ */
export function useNewRequestsCount(enabled) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    const load = async () => {
      try {
        const { new_count: n } = await callAdmin('/api/admin-requests');
        if (!alive) return;
        setCount(n || 0);
        if ('setAppBadge' in navigator) {
          (n > 0 ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
        }
      } catch {
        /* sin conexión o sin permiso: se mantiene el último valor */
      }
    };
    load();
    const id = setInterval(load, 60000);
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('ep:requests-changed', load);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('ep:requests-changed', load);
    };
  }, [enabled]);
  return count;
}

/** Registra el service worker (necesario para instalar la app y recibir avisos). */
export function registerAdminServiceWorker() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
}

const b64uToBytes = (s) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

/* ------------------------------------------------------------------ */
/* Avisos en este dispositivo + instalar la app                        */
/* ------------------------------------------------------------------ */
function DevicePanel() {
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const [enabled, setEnabled] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [installEvent, setInstallEvent] = useState(null);
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  useEffect(() => {
    if (!supported) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setEnabled(Boolean(sub) && Notification.permission === 'granted'))
      .catch(() => {});
  }, [supported]);

  const turnOn = async () => {
    setBusy(true);
    setMsg('');
    try {
      const cfg = await callAdmin('/api/push-subscribe');
      if (!cfg.configured) {
        setMsg('Los avisos aún no están configurados en el servidor (faltan las claves VAPID en Cloudflare).');
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        setMsg('El permiso de notificaciones fue rechazado. Actívalo en la configuración del navegador para este sitio.');
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: b64uToBytes(cfg.public_key),
        });
      }
      await callAdmin('/api/push-subscribe', {
        method: 'POST',
        body: JSON.stringify({ endpoint: sub.endpoint, label: navigator.userAgent.slice(0, 60) }),
      });
      setEnabled(true);
      setMsg('Listo: este dispositivo recibirá un aviso cuando llegue una solicitud.');
    } catch (err) {
      setMsg(`No se pudieron activar los avisos (${err?.message || 'error'}).`);
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await callAdmin('/api/push-subscribe', {
          method: 'POST',
          body: JSON.stringify({ endpoint: sub.endpoint, remove: true }),
        }).catch(() => {});
        await sub.unsubscribe();
      }
      setEnabled(false);
      setMsg('Avisos desactivados en este dispositivo.');
    } finally {
      setBusy(false);
    }
  };

  const install = async () => {
    installEvent.prompt();
    await installEvent.userChoice.catch(() => {});
    setInstallEvent(null);
  };

  return (
    <div className="mt-5 rounded-3xl border-2 border-[#1b1230] bg-white p-4 shadow-[4px_4px_0_#1b1230]">
      <p className="text-sm font-extrabold">Este dispositivo</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {supported && (
          <button
            type="button"
            onClick={enabled ? turnOff : turnOn}
            disabled={busy || (isIos && !isStandalone)}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-4 py-2 text-xs font-extrabold disabled:opacity-60"
          >
            {enabled ? <BellOff className="h-4 w-4" aria-hidden="true" /> : <Bell className="h-4 w-4" aria-hidden="true" />}
            {enabled ? 'Desactivar avisos aquí' : 'Activar avisos en este dispositivo'}
          </button>
        )}
        {installEvent && !isStandalone && (
          <button type="button" onClick={install} className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#efe9ff] px-4 py-2 text-xs font-extrabold text-[#6742f5]">
            <Download className="h-4 w-4" aria-hidden="true" /> Instalar como app
          </button>
        )}
      </div>
      {!supported && <p className="mt-2 text-xs text-[#5d5470]">Este navegador no admite avisos. Prueba con Chrome o Edge.</p>}
      {isIos && !isStandalone && (
        <p className="mt-2 text-xs text-[#5d5470]">
          En iPhone: toca Compartir → "Agregar a pantalla de inicio", abre la app desde allí y luego activa los avisos.
        </p>
      )}
      {!installEvent && !isStandalone && !isIos && (
        <p className="mt-2 text-xs text-[#5d5470]">
          Para instalar: en Chrome/Edge usa el ícono de instalar de la barra de direcciones (o menú ⋮ → "Instalar" / "Agregar a pantalla de inicio").
        </p>
      )}
      {msg && <p role="status" className="mt-2 text-xs font-bold text-[#09726a]">{msg}</p>}
    </div>
  );
}

const accessMessage = (name, link) =>
  `Hola${name ? ` ${name}` : ''}, gracias por tu pedido en Eventos & Papel. Este es tu acceso personal para armar tu invitación:\n${link}\n\nAbre el enlace, toca "Entrar a mi panel", elige tu diseño y completa los datos de tu evento. Puedes volver a entrar con este mismo enlace cuando quieras; no lo compartas con nadie. Cualquier duda me escribes por aquí.`;

/** Aviso de clientes que pidieron pagar (pedidos pendientes): para contactarlos con el QR. */
function PendingPaymentsNotice() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let active = true;
    adminListOrders('pending')
      .then((list) => active && setCount((list || []).length))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  if (!count) return null;
  return (
    <Link
      to="/panel/admin/pagos"
      className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-[#1b1230] bg-[#e7fff3] p-4 text-sm font-extrabold text-[#09726a] shadow-[3px_3px_0_#1b1230]"
    >
      <span>
        {count === 1 ? '1 cliente quiere pagar' : `${count} clientes quieren pagar`}: escríbeles con el QR y márcalo pagado.
      </span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Bandeja de solicitudes                                              */
/* ------------------------------------------------------------------ */
export default function AdminRequests() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [links, setLinks] = useState({}); // id -> { link } | { error } | { busy }

  const load = useCallback(async () => {
    setError('');
    try {
      const { requests } = await callAdmin('/api/admin-requests');
      setItems(requests);
    } catch (err) {
      setError(`${ERRORS[err?.message] || 'No se pudieron cargar las solicitudes.'}${err?.detail ? ` (${err.detail})` : ''}`);
      setItems([]);
    }
  }, []);

  useEffect(() => {
    registerAdminServiceWorker();
    load();
  }, [load]);

  const setStatus = async (id, status) => {
    try {
      await callAdmin('/api/admin-requests', { method: 'POST', body: JSON.stringify({ id, status }) });
      setItems((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));
      window.dispatchEvent(new Event('ep:requests-changed'));
    } catch (err) {
      setError(ERRORS[err?.message] || 'No se pudo actualizar.');
    }
  };

  const makeAccess = async (r) => {
    setLinks((m) => ({ ...m, [r.id]: { busy: true } }));
    try {
      const out = await callAdmin('/api/client-access', {
        method: 'POST',
        body: JSON.stringify({
          name: r.name,
          whatsapp: r.whatsapp,
          // El plan que eligió en la página (si eligió uno). Así los diseños de un plan mayor le salen en rojo
          ...(['basica', 'interactiva', 'premium'].includes(r.package_id) ? { plan_id: r.package_id } : {}),
        }),
      });
      setLinks((m) => ({ ...m, [r.id]: { link: out.link } }));
    } catch (err) {
      const why = `(código: ${err?.message || '-'}${err?.detail ? ` · ${err.detail}` : ''})`;
      setLinks((m) => ({ ...m, [r.id]: { error: `${ERRORS[err?.message] || 'No se pudo generar el acceso.'} ${why}` } }));
    }
  };

  const newCount = (items || []).filter((r) => r.status === 'new').length;

  return (
    <section className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/panel" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6742f5] underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Mis invitaciones
      </Link>
      <h1 className="mt-4 font-serif text-3xl font-extrabold">
        Solicitudes {newCount > 0 && <span className="ml-1 rounded-full bg-[#c82848] px-2.5 py-0.5 align-middle text-sm text-white">{newCount}</span>}
      </h1>
      <p className="mt-2 text-sm text-[#5d5470]">
        Personas que pidieron una invitación desde la página. Genera su acceso y envíaselo por WhatsApp para que armen la suya.
      </p>

      <DevicePanel />
      <PendingPaymentsNotice />

      {error && <p role="alert" className="mt-4 text-sm font-bold text-[#c82848]">{error}</p>}
      {items === null && <p className="mt-6 text-sm text-[#5d5470]">Cargando…</p>}
      {items?.length === 0 && !error && <p className="mt-6 text-sm text-[#5d5470]">Aún no hay solicitudes.</p>}

      <ul className="mt-5 space-y-4">
        {(items || []).map((r) => {
          const st = links[r.id] || {};
          const isNew = r.status === 'new';
          const wa = `https://wa.me/${r.whatsapp}`;
          return (
            <li key={r.id} className={`rounded-3xl border-2 border-[#1b1230] bg-white p-4 shadow-[4px_4px_0_#1b1230] ${isNew ? '' : 'opacity-80'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-base font-extrabold">{r.name}</p>
                  <p className="text-xs text-[#5d5470]">{fmtDate(r.created_at)} · +{r.whatsapp}</p>
                </div>
                <span className={`rounded-full border-2 border-[#1b1230] px-2.5 py-0.5 text-[11px] font-extrabold ${isNew ? 'bg-[#ffc93c]' : 'bg-[#efe9ff]'}`}>
                  {STATUS_LABEL[r.status] || r.status}
                </span>
              </div>
              <dl className="mt-3 grid gap-1 text-sm">
                {r.event_type && <div><dt className="inline font-extrabold">Evento: </dt><dd className="inline">{r.event_type}</dd></div>}
                {r.package_id && <div><dt className="inline font-extrabold">Paquete: </dt><dd className="inline">{PACKAGE_NAME[r.package_id] || r.package_id}</dd></div>}
                {r.extra_animations && (
                  <div className="font-extrabold text-[#6742f5]">
                    <Sparkles className="mr-1 inline h-4 w-4" aria-hidden="true" />
                    Quiere animaciones extra o a medida (+Bs {EXTRA_ANIMATIONS_SURCHARGE_BS}, a conversar)
                  </div>
                )}
                {r.notes && <div><dt className="inline font-extrabold">Notas: </dt><dd className="inline whitespace-pre-line">{r.notes}</dd></div>}
              </dl>

              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => makeAccess(r)} disabled={st.busy} className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-4 py-2 text-xs font-extrabold text-white shadow-[3px_3px_0_#1b1230] disabled:opacity-60">
                  <Check className="h-4 w-4" aria-hidden="true" /> {st.busy ? 'Generando…' : 'Crear acceso'}
                </button>
                <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => isNew && setStatus(r.id, 'contacted')} className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-white px-4 py-2 text-xs font-extrabold">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Escribirle
                </a>
                {r.status !== 'done' && (
                  <button type="button" onClick={() => setStatus(r.id, 'done')} className="rounded-full border-2 border-[#1b1230] bg-white px-4 py-2 text-xs font-extrabold">Marcar hecha</button>
                )}
                {r.status !== 'discarded' && (
                  <button type="button" onClick={() => setStatus(r.id, 'discarded')} className="inline-flex items-center gap-1 rounded-full border-2 border-[#1b1230] bg-white px-3 py-2 text-xs font-extrabold text-[#c82848]">
                    <X className="h-3.5 w-3.5" aria-hidden="true" /> Descartar
                  </button>
                )}
              </div>

              {st.error && <p role="alert" className="mt-3 text-xs font-bold text-[#c82848]">{st.error}</p>}
              {st.link && (
                <div role="status" className="mt-3 space-y-2 rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-3">
                  <p className="text-xs font-extrabold text-[#09726a]">Acceso listo. Envíaselo:</p>
                  <a
                    href={`https://wa.me/${r.whatsapp}?text=${encodeURIComponent(accessMessage(r.name, st.link))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setStatus(r.id, 'contacted')}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-4 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" /> Enviar acceso por WhatsApp
                  </a>
                  <p className="text-[11px] text-[#5d5470]">El cliente puede usarlo todas las veces que quiera. Su plan quedó guardado (lo cambias en "Clientes").</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
