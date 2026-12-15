import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, RefreshCw } from 'lucide-react';
import { getTheme } from '../themes-pack/registry';
import { fetchGuestPass, fetchPublishedInvitation, isSupabaseConfigured } from '../lib/supabase';
import { mergeThemeWithInvitation, parseInvitationContent } from '../lib/invitationContent';
import { track } from '../landing-options/shared/analytics';
import NotFound from '../components/NotFound';
import { EDITABLE_EXCLUSIVE_IDS } from '../themes/themeContent';

const InvitationEngine = lazy(() => import('../themes-pack/engine/InvitationEngine'));
const ExclusiveInvitation = lazy(() => import('../themes/ExclusiveInvitation'));

function StatusCard({ badge, title, description, actions }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#fff8f1] text-[#1b1230] px-5 py-16 font-sans">
      <div className="w-full max-w-md rounded-3xl border-2 border-[#1b1230] bg-white p-8 text-center shadow-[6px_6px_0_#1b1230]">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.16em]">
          {badge}
        </span>
        <h1 className="mt-4 font-serif text-3xl font-extrabold leading-tight">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5d5470]">{description}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">{actions}</div>
      </div>
    </main>
  );
}

/**
 * Página pública `/i/:slug` que carga una invitación publicada desde Supabase,
 * valida `content` con Zod, la mezcla con el tema indicado en `theme_slug` y,
 * si viene `?g=<token>`, personaliza el saludo y precarga el RSVP del invitado.
 */
export default function LiveInvitation() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const guestToken = searchParams.get('g')?.trim() || null;

  const [state, setState] = useState({
    status: 'loading', // loading | ready | not-found | expired | error
    theme: null,
    guestPass: null,
    errorText: '',
  });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!isSupabaseConfigured) {
        if (!cancelled) {
          setState({
            status: 'error',
            theme: null,
            guestPass: null,
            errorText: 'El servicio de invitaciones en línea aún no está configurado en este entorno.',
          });
        }
        return;
      }

      if (!cancelled) {
        setState({ status: 'loading', theme: null, guestPass: null, errorText: '' });
      }

      try {
        const record = await fetchPublishedInvitation(slug);
        if (cancelled) return;

        if (!record) {
          setState({ status: 'not-found', theme: null, guestPass: null, errorText: '' });
          return;
        }

        if (record.is_expired) {
          setState({ status: 'expired', theme: null, guestPass: null, errorText: '' });
          return;
        }

        const baseTheme = getTheme(record.theme_slug);
        if (!baseTheme) {
          setState({ status: 'not-found', theme: null, guestPass: null, errorText: '' });
          return;
        }

        const parsed = parseInvitationContent(record.content);
        if (!parsed.ok) {
          console.error('[LiveInvitation] Contenido inválido según Zod:', parsed.error.issues);
          setState({ status: 'not-found', theme: null, guestPass: null, errorText: '' });
          return;
        }

        let guestPass = null;
        if (guestToken) {
          try {
            const pass = await fetchGuestPass(slug, guestToken);
            if (!cancelled && pass) {
              guestPass = { ...pass, token: guestToken };
            }
          } catch {
            // Si el token no coincide, la invitación se muestra igual sin personalización
          }
        }

        if (cancelled) return;

        const mergedTheme = mergeThemeWithInvitation(baseTheme, parsed.data);
        track('abrir_invitacion', {
          invitation_slug: slug,
          template_slug: record.theme_slug,
          personalized: Boolean(guestPass),
        });
        const exclusiveId = EDITABLE_EXCLUSIVE_IDS.has(parsed.data.exclusiveDesign) ? parsed.data.exclusiveDesign : null;
        setState({
          status: 'ready',
          theme: mergedTheme,
          guestPass,
          errorText: '',
          exclusiveId,
          content: parsed.data,
        });
      } catch {
        if (!cancelled) {
          setState({
            status: 'error',
            theme: null,
            guestPass: null,
            errorText: 'No pudimos conectar con el servidor para abrir esta invitación.',
          });
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug, guestToken, reloadTick]);

  if (state.status === 'loading') {
    return (
      <main
        role="status"
        aria-live="polite"
        className="fixed inset-0 flex flex-col items-center justify-center bg-neutral-950 text-[#F9E498]"
      >
        <div
          aria-hidden="true"
          className="w-9 h-9 rounded-full border-2 border-[#D4AF37]/30 border-t-[#D4AF37] animate-spin mb-3"
        />
        <span className="text-xs uppercase tracking-[0.22em] font-medium opacity-80">
          Cargando invitación...
        </span>
      </main>
    );
  }

  if (state.status === 'not-found') {
    return <NotFound />;
  }

  if (state.status === 'expired') {
    return (
      <StatusCard
        badge={
          <>
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Invitación expirada
          </>
        }
        title="Esta invitación ya venció"
        description="El plazo de visualización de este evento ha finalizado. Si necesitas información actualizada, comunícate con los anfitriones."
        actions={
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-6 py-3 text-xs font-extrabold text-white shadow-[4px_4px_0_#1b1230]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Ir a Eventos &amp; Papel</span>
          </Link>
        }
      />
    );
  }

  if (state.status === 'error') {
    return (
      <StatusCard
        badge="Sin conexión"
        title="No pudimos abrir la invitación"
        description={state.errorText}
        actions={
          <>
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#1b1230] px-5 py-2.5 text-xs font-extrabold text-white shadow-[4px_4px_0_#ffc93c]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Reintentar</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-white px-5 py-2.5 text-xs font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Ir al catálogo</span>
            </Link>
          </>
        }
      />
    );
  }

  if (state.exclusiveId) {
    return (
      <Suspense fallback={<div style={{ minHeight: '100dvh', background: '#0a0a0a' }} />}>
        <ExclusiveInvitation
          key={slug}
          designId={state.exclusiveId}
          content={state.content}
          liveSlug={slug}
          guestPass={state.guestPass}
        />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<div style={{ minHeight: '100dvh', background: state.theme.palette.bg }} />}>
      <InvitationEngine
        key={slug}
        theme={state.theme}
        guestPass={state.guestPass}
        liveSlug={slug}
      />
    </Suspense>
  );
}
