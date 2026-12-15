import { ChevronDown } from 'lucide-react';

/**
 * Bloque plegable del formulario (acordeón nativo con <details>: accesible con teclado y lector de pantalla).
 * Se abre solo si ya tiene datos, para que el formulario no se vea largo de entrada.
 */
export default function Fold({ title, hint, filled = false, children }) {
  return (
    <details open={filled || undefined} className="group rounded-2xl border-2 border-[#1b1230] bg-white">
      <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-sm font-extrabold">
            {title} <span className="font-semibold text-[#1b1230]/60">(opcional)</span>
          </span>
          {hint && <span className="block text-xs text-[#1b1230]/70">{hint}</span>}
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-3 border-t-2 border-dashed border-[#1b1230]/30 px-4 pb-4 pt-3">{children}</div>
    </details>
  );
}
