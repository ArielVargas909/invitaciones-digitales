import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import LandingFiesta from './landing-options/fiesta/LandingFiesta';

// Code Splitting: cada invitación se descarga bajo demanda solo cuando el invitado visita su ruta
const BotanicalTheme = lazy(() => import('./themes/botanical/BotanicalTheme'));
const CurtainTheme = lazy(() => import('./themes/curtain/CurtainTheme'));
const QuinceTheme = lazy(() => import('./themes/quince/QuinceTheme'));
const GalaTheme = lazy(() => import('./themes/gala/GalaTheme'));
const AcademicTheme = lazy(() => import('./themes/academic/AcademicTheme'));
const CorporateTheme = lazy(() => import('./themes/corporate/CorporateTheme'));
const ChristmasTheme = lazy(() => import('./themes/christmas/ChristmasTheme'));
const HighschoolGradTheme = lazy(() => import('./themes/highschool-grad/HighschoolGradTheme'));
const WeddingTheme = lazy(() => import('./themes/wedding/WeddingTheme'));
const BirthdayPartyTheme = lazy(() => import('./themes/birthday-party/BirthdayPartyTheme'));
const ChristmasGlobeTheme = lazy(() => import('./themes/christmas-globe/ChristmasGlobeTheme'));
const PackTheme = lazy(() => import('./themes-pack/PackTheme'));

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

  if (location.pathname === '/' || location.pathname === '') {
    return null;
  }

  return (
    <Link
      to="/"
      aria-label="Volver al catálogo principal"
      className="fixed top-4 left-4 z-[90] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900/90 hover:bg-neutral-900 text-[#F9E498] border border-[#D4AF37]/60 text-xs uppercase tracking-[0.18em] font-medium shadow-xl transition-transform duration-300 hover:scale-105"
    >
      <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
      <span>Volver</span>
    </Link>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <LegacyHashRedirect />
        <BackToCatalogButton />
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<LandingFiesta />} />
            <Route path="/boda" element={<BotanicalTheme tipoEvento="boda" />} />
            <Route path="/boda-premium" element={<CurtainTheme tipoEvento="boda" />} />
            <Route path="/cortina" element={<CurtainTheme tipoEvento="boda" />} />
            <Route path="/15-anos" element={<QuinceTheme tipoEvento="15-anos" />} />
            <Route path="/15-anos-gala" element={<GalaTheme />} />
            <Route path="/graduacion" element={<AcademicTheme />} />
            <Route path="/cumpleanos" element={<BotanicalTheme tipoEvento="cumpleanos" />} />
            <Route path="/corporativo" element={<CorporateTheme />} />
            <Route path="/christmas" element={<ChristmasTheme />} />
            <Route path="/navidad" element={<ChristmasTheme />} />
            <Route path="/highschool-grad" element={<HighschoolGradTheme />} />
            <Route path="/graduacion-colegio" element={<HighschoolGradTheme />} />
            <Route path="/graduacion-secundaria" element={<HighschoolGradTheme />} />
            <Route path="/wedding" element={<WeddingTheme />} />
            <Route path="/boda-marfil" element={<WeddingTheme />} />
            <Route path="/birthday-party" element={<BirthdayPartyTheme />} />
            <Route path="/cumpleanos-fiesta" element={<BirthdayPartyTheme />} />
            <Route path="/christmas-globe" element={<ChristmasGlobeTheme />} />
            <Route path="/navidad-esfera" element={<ChristmasGlobeTheme />} />
            <Route path="/tema/:slug" element={<PackTheme />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  );
}
