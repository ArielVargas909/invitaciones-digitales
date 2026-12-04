import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';

/**
 * Página 404 para rutas inexistentes o slugs de invitaciones que no existen.
 */
export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#fff8f1] text-[#1b1230] px-5 py-16 font-sans">
      <div className="w-full max-w-md rounded-3xl border-2 border-[#1b1230] bg-white p-8 text-center shadow-[6px_6px_0_#1b1230]">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.16em]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Error 404
        </span>

        <h1 className="mt-4 font-serif text-3xl sm:text-4xl font-extrabold leading-tight">
          No encontramos esa invitación
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#5d5470]">
          El enlace puede haber cambiado o estar mal escrito. Explora todos nuestros diseños disponibles en el catálogo principal.
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-6 py-3 text-xs font-extrabold text-white shadow-[4px_4px_0_#1b1230]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al catálogo</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
