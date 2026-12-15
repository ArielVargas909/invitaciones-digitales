import { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { APP_ROUTES } from './routes';
import ErrorBoundary from './components/ErrorBoundary';
import NotFound from './components/NotFound';

/**
 * Pantalla ligera de carga mientras se descarga el chunk de la invitación seleccionada.
 */
function RouteLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 flex flex-col items-center justify-center bg-neutral-950 text-[#F9E498]"
    >
      <div
        aria-hidden="true"
        className="w-9 h-9 rounded-full border-2 border-[#D4AF37]/30 border-t-[#D4AF37] animate-spin mb-3"
      />
      <span className="text-xs uppercase tracking-[0.22em] font-medium opacity-80">
        Abriendo invitación...
      </span>
    </div>
  );
}

/**
 * Redirecciona enlaces antiguos con HashRouter (ej. /#/tema/boda-rustica)
 * hacia rutas limpias de BrowserRouter para no romper enlaces ya compartidos.
 */
function LegacyHashRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const redirectIfLegacyHash = () => {
      const { hash, search } = window.location;
      if (hash && hash.startsWith('#/')) {
        let target = hash.slice(1);
        if (target.startsWith('//')) return;
        if (search && !target.includes('?')) {
          target += search;
        }
        navigate(target, { replace: true });
      }
    };

    redirectIfLegacyHash();
    window.addEventListener('hashchange', redirectIfLegacyHash);
    return () => window.removeEventListener('hashchange', redirectIfLegacyHash);
  }, [navigate]);

  return null;
}

/**
 * Botón flotante universal para volver al catálogo desde cualquier plantilla.
 * Se oculta automáticamente cuando el usuario ya está en la página principal ('/').
 */
function BackToCatalogButton() {
  const location = useLocation();

  if (
    location.pathname === '/' ||
    location.pathname === '' ||
    location.pathname.startsWith('/i/') ||
    location.pathname === '/vista-previa' ||
    location.pathname.startsWith('/panel')
  ) {
    return null;
  }

  return (
    <Link
      to="/"
      aria-label="Volver al catálogo principal"
      className="fixed top-4 left-4 z-[90] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900/90 hover:bg-neutral-900 text-[#F9E498] border border-[#D4AF37]/60 text-xs uppercase tracking-[0.18em] font-medium shadow-xl transition-transform duration-300 hover:scale-105"
    >
      <ArrowLeft className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
      <span>Volver</span>
    </Link>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <ErrorBoundary resetKey={location.pathname}>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          {APP_ROUTES.flatMap(({ path, aliases = [], component: RouteComponent, props }) => [
            <Route key={path} path={path} element={<RouteComponent {...props} />} />,
            ...aliases.map((alias) => (
              <Route key={alias} path={alias} element={<Navigate to={path} replace />} />
            )),
          ])}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <BrowserRouter>
        <LegacyHashRedirect />
        <BackToCatalogButton />
        <AppRoutes />
      </BrowserRouter>
    </MotionConfig>
  );
}
