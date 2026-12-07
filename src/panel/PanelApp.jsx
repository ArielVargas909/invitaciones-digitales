import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { LogOut, Mail, Plus, Sparkles, ArrowLeft, CheckCircle2, ShieldCheck, BarChart3 } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getMyProfile } from '../lib/panelApi';
import { BRAND_LOGO, BRAND_LOGO_SRCSET } from '../landing-options/shared/contact';
import InvitationsList from './InvitationsList';
import InvitationWizard from './InvitationWizard';
import GuestsManager from './GuestsManager';
import RsvpDashboard from './RsvpDashboard';
import OrderCheckout from './OrderCheckout';
import AdminPayments from './AdminPayments';
import MetricsView from './MetricsView';

function PanelLogin() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');

  const handleMagicLink = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setSending(true);
    try {
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/panel`,
        },
      });
      if (authError) throw authError;
      setSentTo(cleanEmail);
    } catch (err) {
      setError(err?.message || 'No pudimos enviar el enlace mágico. Intenta nuevamente.');
    } finally {
      setSending(false);
    }
  };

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

        <h1 className="mt-5 font-serif text-3xl font-extrabold leading-tight">
          Accede con enlace mágico
        </h1>
        <p className="mt-2 text-sm text-[#5d5470]">
          Te enviaremos un enlace seguro a tu correo para crear invitaciones, gestionar invitados y ver confirmaciones sin contraseñas.
        </p>

        {sentTo ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-4 space-y-2"
          >
            <div className="flex items-center gap-2 font-bold text-[#09726a]">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>¡Enlace enviado!</span>
            </div>
            <p className="text-xs leading-relaxed text-[#5d5470]">
              Revisa la bandeja de entrada de <strong>{sentTo}</strong> y abre el enlace para entrar a tu panel.
            </p>
            <button
              type="button"
              onClick={() => setSentTo('')}
              className="text-xs font-bold text-[#6742f5] underline"
            >
              Usar otro correo
            </button>
          </div>
        ) : (
          <form onSubmit={handleMagicLink} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="panel-login-email" className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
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
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3.5 py-2.5 text-sm font-medium text-[#1b1230]"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-bold text-[#c82848]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-5 py-3 text-sm font-extrabold text-white shadow-[4px_4px_0_#1b1230] disabled:opacity-60"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{sending ? 'Enviando enlace...' : 'Enviar enlace mágico'}</span>
            </button>
          </form>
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    const syncProfile = async (nextSession) => {
      if (!nextSession?.user) {
        if (active) setProfile(null);
        return;
      }
      try {
        const p = await getMyProfile(nextSession.user.id);
        if (active) setProfile(p);
      } catch {
        if (active) setProfile(null);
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

  if (loading) {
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

  if (!session?.user) {
    return <PanelLogin />;
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen bg-[#fff8f1] text-[#1b1230] font-sans">
      <header className="sticky top-0 z-30 border-b-2 border-[#1b1230] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/panel" className="flex items-center gap-2.5 min-w-0">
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
                Panel Organizador
              </span>
              <span className="block text-[11px] font-semibold text-[#5d5470] truncate">
                {session.user.email}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/panel/metricas"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-white px-3 py-2 text-xs font-extrabold text-[#1b1230]"
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Métricas</span>
            </Link>
            {profile?.is_admin && (
              <Link
                to="/panel/admin/pagos"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#efe9ff] px-3 py-2 text-xs font-extrabold text-[#6742f5]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Pagos</span>
              </Link>
            )}
            <Link
              to="/panel/nueva"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3.5 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nueva</span>
            </Link>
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
          <Route index element={<InvitationsList />} />
          <Route path="nueva" element={<InvitationWizard user={session.user} />} />
          <Route path="editar/:id" element={<InvitationWizard user={session.user} />} />
          <Route path="invitacion/:id/invitados" element={<GuestsManager />} />
          <Route path="invitacion/:id/rsvp" element={<RsvpDashboard />} />
          <Route path="invitacion/:id/pago" element={<OrderCheckout user={session.user} />} />
          <Route path="metricas" element={<MetricsView />} />
          <Route path="admin" element={<AdminPayments />} />
          <Route path="admin/pagos" element={<AdminPayments />} />
          <Route path="*" element={<Navigate to="/panel" replace />} />
        </Routes>
      </main>
    </div>
  );
}
