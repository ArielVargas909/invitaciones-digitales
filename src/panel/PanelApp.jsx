import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { LogOut, Mail, Lock, Plus, Sparkles, ArrowLeft, CheckCircle2, ShieldCheck, BarChart3, Users, Inbox } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getMyProfile } from '../lib/panelApi';
import { BRAND_LOGO, BRAND_LOGO_SRCSET } from '../landing-options/shared/contact';
import InvitationsList from './InvitationsList';
import InvitationWizard from './InvitationWizard';
import GuestsManager from './GuestsManager';
import RsvpDashboard from './RsvpDashboard';
import OrderCheckout from './OrderCheckout';
import AdminPayments from './AdminPayments';
import AdminClients, { NewClientForm } from './AdminClients';
import AdminOnly from './AdminOnly';
import ClientHome from './ClientHome';
import CustomizeFont from './CustomizeFont';
import MetricsView from './MetricsView';
import AdminRequests, { registerAdminServiceWorker, useNewRequestsCount } from './AdminRequests';

const LOGIN_ERRORS = {
  'Invalid login credentials': 'Correo o contraseña incorrectos.',
  'Email not confirmed': 'Esta cuenta aún no está confirmada.',
};

/**
 * Enlace de acceso enviado por WhatsApp:
 *  - /panel?codigo=<código>  enlace personal REUTILIZABLE (actual)
 *  - /panel?acceso=<token>   enlace de un solo uso (enlaces antiguos ya enviados)
 */
function readAccessToken() {
  try {
    const q = new URLSearchParams(window.location.search);
    return q.get('codigo') || q.get('acceso') || '';
  } catch {
    return '';
  }
}

const readAccessCode = () => {
  try {
    return new URLSearchParams(window.location.search).get('codigo') || '';
  } catch {
    return '';
  }
};

/**
 * Inicio de sesión. Con un enlace de acceso de cliente y otra sesión ya abierta en este navegador
 * (por ejemplo la del administrador), primero se cierra esa sesión: así el enlace del cliente nunca
 * muestra el panel de otra cuenta.
 */
function PanelLogin({ currentEmail = '', currentIsAdmin = false, onAccessDone }) {
  const [accessToken] = useState(readAccessToken);
  const [mode, setMode] = useState('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');

  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const handlePassword = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim();
    if (!validEmail(cleanEmail) || !password) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (authError) throw authError;
    } catch (err) {
      setError(LOGIN_ERRORS[err?.message] || 'No pudimos iniciar sesión. Intenta nuevamente.');
    } finally {
      setBusy(false);
    }
  };

  const handleMagicLink = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim();
    if (!validEmail(cleanEmail)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: { emailRedirectTo: `${window.location.origin}/panel` },
      });
      if (authError) throw authError;
      setSentTo(cleanEmail);
    } catch (err) {
      setError(err?.message || 'No pudimos enviar el enlace mágico. Intenta nuevamente.');
    } finally {
      setBusy(false);
    }
  };

  const redeemAccess = async () => {
    setError('');
    setBusy(true);
    try {
      if (currentEmail) await supabase.auth.signOut({ scope: 'local' });
      // Enlace reutilizable: el servidor cambia el código por un inicio de sesión nuevo cada vez
      let tokenHash = accessToken;
      let tipo = '';
      const code = readAccessCode();
      if (code) {
        const res = await fetch('/api/client-login', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ code }),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload?.token_hash) throw new Error(payload?.error || 'codigo_invalido');
        tokenHash = payload.token_hash;
        tipo = payload.type || '';
      } else {
        try {
          tipo = new URLSearchParams(window.location.search).get('tipo') || '';
        } catch {
          tipo = '';
        }
      }
      // Un cliente nuevo recibe un enlace de registro ("signup") y uno que ya existía, uno de inicio
      // de sesión ("magiclink"). "email" acepta los dos. Un intento con el tipo equivocado no gasta el enlace.
      const types = [...new Set([tipo, 'email', 'magiclink', 'signup'].filter((t) => ['email', 'magiclink', 'signup', 'invite'].includes(t)))];
      let authError = null;
      for (const type of types) {
        ({ error: authError } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
        if (!authError) break;
      }
      if (authError) throw authError;
      window.history.replaceState(null, '', '/panel');
      onAccessDone?.();
    } catch {
      setError(
        readAccessCode()
          ? 'Este enlace ya no funciona (puede que te hayamos enviado uno nuevo). Escríbenos por WhatsApp y te lo reenviamos.'
          : 'Este enlace ya se usó o venció. Pídele uno nuevo a Eventos & Papel por WhatsApp.'
      );
    } finally {
      setBusy(false);
    }
  };

  // Enlace reutilizable (?codigo=): entra solo, sin tocar nada (las vistas previas de WhatsApp no
  // ejecutan esta página, así que no inician sesión). Si en este navegador está abierta la cuenta del
  // administrador, se pregunta antes de cerrarla.
  const autoTried = useRef(false);
  useEffect(() => {
    if (autoTried.current || !readAccessCode() || currentIsAdmin) return;
    autoTried.current = true;
    redeemAccess();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const keepSession = () => {
    window.history.replaceState(null, '', '/panel');
    onAccessDone?.();
  };

  const inputCls =
    'w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3.5 py-2.5 text-sm font-medium text-[#1b1230]';
  const labelCls = 'block text-xs font-extrabold uppercase tracking-wider mb-1.5';
  const btnCls =
    'w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-5 py-3 text-sm font-extrabold text-white shadow-[4px_4px_0_#1b1230] disabled:opacity-60';

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#fff8f1] text-[#1b1230] px-4 py-12 font-sans">
      <div className="w-full max-w-md rounded-3xl border-2 border-[#1b1230] bg-white p-6 sm:p-8 shadow-[6px_6px_0_#1b1230]">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Panel de organizadores
          </span>
          <Link to="/" className="text-xs font-bold text-[#6742f5] underline">
            Ver catálogo
          </Link>
        </div>

        {accessToken ? (
          <>
            <h1 className="mt-5 font-serif text-3xl font-extrabold leading-tight">Tu acceso está listo</h1>
            <p className="mt-2 text-sm text-[#5d5470]">
              Toca el botón para entrar a tu panel. Ahí eliges tu diseño, llenas tus datos y ves quién confirmó.
            </p>
            {currentEmail && (
              <p role="note" className="mt-4 rounded-2xl border-2 border-[#1b1230] bg-[#fff1c2] p-3 text-sm font-semibold">
                En este celular o computadora ya está abierta la cuenta{' '}
                <strong>{/@wa\.eventosypapel\.com$/i.test(currentEmail) ? `+${currentEmail.split('@')[0]}` : currentEmail}</strong>. Al entrar con este
                enlace se cerrará esa cuenta aquí y verás solo el panel del cliente.
              </p>
            )}
            {error && (
              <p role="alert" className="mt-4 text-xs font-bold text-[#c82848]">
                {error}
              </p>
            )}
            <button type="button" onClick={redeemAccess} disabled={busy} className={`${btnCls} mt-6`}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{busy ? 'Entrando...' : currentEmail ? 'Cerrar la otra cuenta y entrar' : 'Entrar a mi panel'}</span>
            </button>
            {currentEmail && (
              <button
                type="button"
                onClick={keepSession}
                disabled={busy}
                className="mt-3 min-h-[44px] w-full text-sm font-bold text-[#6742f5] underline"
              >
                No, seguir con {currentEmail}
              </button>
            )}
          </>
        ) : (
          <>
            <h1 className="mt-5 font-serif text-3xl font-extrabold leading-tight">
              {mode === 'password' ? 'Inicia sesión' : 'Accede con enlace mágico'}
            </h1>
            <p className="mt-2 text-sm text-[#5d5470]">
              {mode === 'password'
                ? 'Entra con tu correo y contraseña. Si eres cliente, usa el enlace que te enviamos por WhatsApp.'
                : 'Te enviaremos un enlace seguro a tu correo para entrar sin contraseña.'}
            </p>

            {sentTo ? (
              <div role="status" aria-live="polite" className="mt-6 rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-4 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#09726a]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>¡Enlace enviado!</span>
                </div>
                <p className="text-xs leading-relaxed text-[#5d5470]">
                  Revisa la bandeja de entrada de <strong>{sentTo}</strong> y abre el enlace para entrar a tu panel.
                </p>
                <button type="button" onClick={() => setSentTo('')} className="text-xs font-bold text-[#6742f5] underline">
                  Usar otro correo
                </button>
              </div>
            ) : (
              <form onSubmit={mode === 'password' ? handlePassword : handleMagicLink} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="panel-login-email" className={labelCls}>
                    Correo electrónico
                  </label>
                  <input
                    id="panel-login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu-correo@ejemplo.com"
                    className={inputCls}
                  />
                </div>

                {mode === 'password' && (
                  <div>
                    <label htmlFor="panel-login-password" className={labelCls}>
                      Contraseña
                    </label>
                    <input
                      id="panel-login-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                )}

                {error && (
                  <p role="alert" className="text-xs font-bold text-[#c82848]">
                    {error}
                  </p>
                )}

                <button type="submit" disabled={busy} className={btnCls}>
                  {mode === 'password' ? <Lock className="h-4 w-4" aria-hidden="true" /> : <Mail className="h-4 w-4" aria-hidden="true" />}
                  <span>
                    {mode === 'password'
                      ? busy ? 'Entrando...' : 'Entrar'
                      : busy ? 'Enviando enlace...' : 'Enviar enlace mágico'}
                  </span>
                </button>
              </form>
            )}

            {!sentTo && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode((m) => (m === 'password' ? 'magic' : 'password'));
                }}
                className="mt-4 text-xs font-bold text-[#6742f5] underline"
              >
                {mode === 'password' ? 'Prefiero recibir un enlace por correo' : 'Entrar con contraseña'}
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}

/**
 * Contenedor protegido del panel `/panel/*`.
 * Bloquea el acceso a cualquier vista interna mientras no exista sesión autenticada.
 */
export default function PanelApp() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  // true mientras se sabe si la cuenta es de administrador: así nunca "parpadea" el menú de admin
  const [profileLoading, setProfileLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  // Enlace de acceso de un cliente pendiente de usar: tiene prioridad sobre una sesión ya abierta
  const [accessPending, setAccessPending] = useState(() => Boolean(readAccessToken()));
  const isAdmin = Boolean(profile?.is_admin);
  const newRequests = useNewRequestsCount(isAdmin);

  useEffect(() => {
    if (profile?.is_admin) registerAdminServiceWorker();
  }, [profile?.is_admin]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    // La sesión se renueva sola cada hora: solo se vuelve a leer el perfil si cambió la cuenta,
    // para no mostrar la pantalla de carga (y perder lo escrito en el asistente) a mitad de una edición
    let loadedUserId = null;
    const syncProfile = async (nextSession) => {
      const userId = nextSession?.user?.id ?? null;
      if (userId && userId === loadedUserId) return;
      loadedUserId = userId;
      if (!userId) {
        if (active) {
          setProfile(null);
          setProfileLoading(false);
        }
        return;
      }
      if (active) setProfileLoading(true);
      try {
        const p = await getMyProfile(userId);
        if (active) setProfile(p);
      } catch {
        // Sin perfil se trata como cliente: el servidor igual exige is_admin en todo lo de administración
        if (active) setProfile(null);
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        const next = data?.session ?? null;
        setSession(next);
        setLoading(false);
        syncProfile(next);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession ?? null);
        setLoading(false);
        syncProfile(nextSession ?? null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#fff8f1] text-[#1b1230] px-4 py-12 font-sans">
        <div className="w-full max-w-md rounded-3xl border-2 border-[#1b1230] bg-white p-8 text-center shadow-[6px_6px_0_#1b1230]">
          <h1 className="font-serif text-2xl font-extrabold">Supabase no configurado</h1>
          <p className="mt-3 text-sm text-[#5d5470]">
            Define <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> en tu entorno para activar el panel de organizadores.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-5 py-2.5 text-xs font-extrabold text-white shadow-[4px_4px_0_#1b1230]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al catálogo</span>
          </Link>
        </div>
      </main>
    );
  }

  if (loading || (session?.user && profileLoading)) {
    return (
      <main
        role="status"
        aria-live="polite"
        className="min-h-screen flex flex-col items-center justify-center bg-[#fff8f1] text-[#1b1230]"
      >
        <div className="h-8 w-8 rounded-full border-2 border-[#1b1230]/20 border-t-[#6742f5] animate-spin mb-3" aria-hidden="true" />
        <span className="text-xs font-bold uppercase tracking-widest text-[#5d5470]">Verificando sesión...</span>
      </main>
    );
  }

  if (!session?.user || accessPending) {
    return (
      <PanelLogin
        currentEmail={accessPending ? session?.user?.email || '' : ''}
        currentIsAdmin={Boolean(accessPending && session?.user && profile?.is_admin)}
        onAccessDone={() => setAccessPending(false)}
      />
    );
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen bg-[#fff8f1] text-[#1b1230] font-sans">
      <header className="sticky top-0 z-30 border-b-2 border-[#1b1230] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/panel" className="flex items-center gap-2.5 min-w-0 shrink">
            <img
              src={BRAND_LOGO}
              srcSet={BRAND_LOGO_SRCSET}
              width={34}
              height={34}
              alt="Logo Eventos & Papel"
              className="h-8 w-8 rounded-full border-2 border-[#1b1230] object-cover shrink-0"
            />
            <div className="min-w-0">
              <span className="block font-serif text-sm font-extrabold leading-tight truncate">
                {isAdmin ? 'Panel de administración' : 'Mi invitación'}
              </span>
              <span className="block text-[11px] font-semibold text-[#5d5470] truncate">
                {isAdmin ? session.user.email : profile?.full_name || session.user.email}
              </span>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {isAdmin && (
            <Link
              to="/panel/metricas"
              aria-label="Métricas"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-white px-3 py-2 text-xs font-extrabold text-[#1b1230]"
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Métricas</span>
            </Link>
            )}
            {isAdmin && (
              <Link
                to="/panel/admin/solicitudes"
                className="relative inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#fff1f4] px-3 py-2 text-xs font-extrabold text-[#c82848]"
              >
                <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Solicitudes</span>
                {newRequests > 0 && (
                  <span className="absolute -right-1.5 -top-2 grid min-w-5 place-items-center rounded-full border-2 border-white bg-[#c82848] px-1 text-[10px] font-extrabold leading-4 text-white">
                    {newRequests > 99 ? '99+' : newRequests}
                  </span>
                )}
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/panel/admin/pagos"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#efe9ff] px-3 py-2 text-xs font-extrabold text-[#6742f5]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Pagos</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/panel/admin/clientes"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#e7fff3] px-3 py-2 text-xs font-extrabold text-[#09726a]"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Clientes</span>
              </Link>
            )}
            {isAdmin && (
            <Link
              to="/panel/nueva"
              aria-label="Nueva invitación"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3.5 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Nueva</span>
            </Link>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Cerrar sesión"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-white px-3 py-2 text-xs font-extrabold text-[#1b1230]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-16">
        <Routes>
          <Route index element={isAdmin ? <InvitationsList /> : <ClientHome profile={profile} />} />
          <Route path="nueva" element={<InvitationWizard user={session.user} isAdmin={isAdmin} profile={profile} />} />
          <Route path="editar/:id" element={<InvitationWizard user={session.user} isAdmin={isAdmin} profile={profile} />} />
          <Route path="invitacion/:id/invitados" element={<GuestsManager />} />
          <Route path="invitacion/:id/rsvp" element={<RsvpDashboard />} />
          <Route path="invitacion/:id/pago" element={<OrderCheckout user={session.user} isAdmin={isAdmin} profile={profile} />} />
          <Route path="invitacion/:id/personalizar" element={<CustomizeFont isAdmin={isAdmin} />} />
          <Route path="metricas" element={<AdminOnly isAdmin={isAdmin}><MetricsView /></AdminOnly>} />
          <Route path="admin" element={<AdminOnly isAdmin={isAdmin}><AdminPayments /></AdminOnly>} />
          <Route path="admin/pagos" element={<AdminOnly isAdmin={isAdmin}><AdminPayments /></AdminOnly>} />
          <Route path="admin/solicitudes" element={<AdminOnly isAdmin={isAdmin}><AdminRequests /></AdminOnly>} />
          <Route path="admin/clientes" element={<AdminOnly isAdmin={isAdmin}><AdminClients /></AdminOnly>} />
          <Route path="admin/clientes/nuevo" element={<AdminOnly isAdmin={isAdmin}><NewClientForm /></AdminOnly>} />
          <Route path="admin/*" element={<AdminOnly isAdmin={isAdmin}><Navigate to="/panel/admin/pagos" replace /></AdminOnly>} />
          <Route path="*" element={<Navigate to="/panel" replace />} />
        </Routes>
      </main>
    </div>
  );
}
