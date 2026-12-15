import { Component } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, ArrowLeft } from 'lucide-react';
import { canAutoReload, isNewVersionError, reloadOnceForNewVersion } from '../lib/newVersion';

/**
 * Límite de error global para evitar pantallas en blanco si falla algún componente
 * o la descarga de un chunk diferido. Se reinicia automáticamente cuando cambia `resetKey`.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, newVersion: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, newVersion: isNewVersionError(error) };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
    // Versión nueva publicada con la página abierta: en páginas públicas se recarga sola una vez
    if (isNewVersionError(error) && canAutoReload()) reloadOnceForNewVersion();
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, newVersion: false });
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="min-h-screen flex items-center justify-center bg-[#fff8f1] text-[#1b1230] px-5 py-16 font-sans">
        <div className="w-full max-w-md rounded-3xl border-2 border-[#1b1230] bg-white p-8 text-center shadow-[6px_6px_0_#1b1230]">
          <span className="inline-block rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.16em]">
            Ups, algo salió mal
          </span>
          <h1 className="mt-4 font-serif text-3xl font-extrabold leading-tight">
            {this.state.newVersion ? 'Hay una versión nueva' : 'No pudimos cargar esta vista'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5d5470]">
            {this.state.newVersion
              ? 'Actualizamos Eventos & Papel mientras tenías la página abierta. Toca Recargar para seguir.'
              : 'Ocurrió un error inesperado al abrir la invitación. Puedes recargar la página o volver al catálogo principal.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#1b1230] px-5 py-2.5 text-xs font-extrabold text-white shadow-[4px_4px_0_#ffc93c]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Recargar</span>
            </button>
            <Link
              to="/"
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-white px-5 py-2.5 text-xs font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Ir al catálogo</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }
}
