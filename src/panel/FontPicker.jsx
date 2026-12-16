import { RotateCcw } from 'lucide-react';
import { FONT_OPTIONS } from '../lib/fontStyles';

/**
 * Elección del tipo de letra con muestras "Aa" tocables (cada una escrita con su propia letra).
 * `value` vacío = la letra original del diseño.
 */
export default function FontPicker({ value, onChange, disabled = false }) {
  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label="Tipo de letra" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {FONT_OPTIONS.map((f) => {
          const active = value === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onChange(f.id)}
              className={`flex min-h-[5.5rem] flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-3 disabled:opacity-50 ${
                active ? 'border-[#6742f5] bg-[#f6f3ff]' : 'border-[#1b1230]/15 bg-white'
              }`}
            >
              <span className="text-3xl leading-none" style={{ fontFamily: f.display }} aria-hidden="true">
                Aa
              </span>
              <span className="text-sm font-bold" style={{ fontFamily: f.body }}>
                {f.label}
              </span>
              <span className="text-[11px] text-[#5d5470]" style={{ fontFamily: f.body }} aria-hidden="true">
                Año · Niñez
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        aria-pressed={!value}
        disabled={disabled}
        onClick={() => onChange('')}
        className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 text-sm font-bold disabled:opacity-50 ${
          !value ? 'border-[#6742f5] bg-[#f6f3ff] text-[#6742f5]' : 'border-[#1b1230]/25 bg-white text-[#1b1230]'
        }`}
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        {value ? 'Volver al diseño original' : 'Letra original del diseño'}
      </button>
    </div>
  );
}
