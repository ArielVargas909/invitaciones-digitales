import { lazy, Suspense, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getTheme } from './registry';
import { track } from '../landing-options/shared/analytics';
import NotFound from '../components/NotFound';

// El motor se carga solo cuando alguien abre una invitación (no pesa en la página principal)
const InvitationEngine = lazy(() => import('./engine/InvitationEngine'));

/**
 * Página única para TODOS los temas del paquete.
 * En src/routes.js basta UNA ruta: { path: '/tema/:slug', component: PackTheme }
 */
export default function PackTheme() {
  const { slug } = useParams();
  const theme = getTheme(slug);

  useEffect(() => {
    if (theme) {
      track('abrir_demo', { template_slug: theme.slug, category: theme.category, placement: 'demo_route' });
    }
  }, [theme]);

  if (!theme) {
    return <NotFound />;
  }

  return (
    <Suspense fallback={<div style={{ minHeight: '100dvh', background: theme.palette.bg }} />}>
      <InvitationEngine key={theme.slug} theme={theme} />
    </Suspense>
  );
}
