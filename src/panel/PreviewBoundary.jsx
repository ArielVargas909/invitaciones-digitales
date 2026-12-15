import { Component } from 'react';
import { isNewVersionError } from '../lib/newVersion';

/**
 * Si la vista previa del Paso 4 falla, se muestra un aviso solo en el marco del celular:
 * el formulario sigue abierto y se puede guardar el borrador (nada de lo escrito se pierde).
 * Al cambiar de plantilla (resetKey) se vuelve a intentar.
 */
export default class PreviewBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[Vista previa]', error, info);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    const newVersion = isNewVersionError(this.state.error);
    return (
      <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
        <p className="text-base font-extrabold">{newVersion ? 'Hay una versión nueva del sitio' : 'No pudimos mostrar la vista previa'}</p>
        <p className="text-xs leading-relaxed text-white/80">
          {newVersion
            ? 'Actualizamos Eventos & Papel mientras editabas. Guarda el borrador con el botón de al lado y luego recarga la página para ver la vista previa.'
            : 'Tus datos siguen aquí. Guarda el borrador y prueba con otra plantilla o recarga la página.'}
        </p>
        <button
          type="button"
          onClick={() => this.setState({ error: null })}
          className="min-h-[44px] rounded-full border-2 border-white px-4 py-2 text-xs font-extrabold"
        >
          Intentar de nuevo
        </button>
      </div>
    );
  }
}
