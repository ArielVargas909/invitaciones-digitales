import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getTheme } from './registry';

// El motor se carga solo cuando alguien abre una invitación (no pesa en la página principal)
const InvitationEngine = lazy(() => import('./engine/InvitationEngine'));

/**
 * Página única para TODOS los temas del paquete.
 * En App.jsx basta UNA ruta:  <Route path="/tema/:slug" element={<PackTheme />} />
 */
export default function PackTheme() {
  const { slug } = useParams();
  const theme = getTheme(slug);

  if (!theme) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', padding: '2rem', textAlign: 'center', fontFamily: 'sans-serif' }}>
        <div>
          <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>No encontramos esa invitación.</p>
          <Link to="/" style={{ textDecoration: 'underline' }}>Volver al catálogo</Link>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<div style={{ minHeight: '100dvh', background: theme.palette.bg }} />}>
      <InvitationEngine key={theme.slug} theme={theme} />
    </Suspense>
  );
}
