import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

export const MAX_TIMELINE_ITEMS = 12;

let nextRowId = 1;

/** Fila vacía del editor (la hora se edita como "HH:MM"). */
export function newTimelineRow(item = {}) {
  return {
    rowId: nextRowId++,
    activity: item.activity || '',
    time: toTimeInput(item.time),
    description: item.description || '',
  };
}

/** "19:00 hrs" → "19:00" para el campo de hora; sin hora → "". */
function toTimeInput(time = '') {
  const m = String(time).match(/(\d{1,2}):(\d{2})/);
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : '';
}

/** Filas del editor → cronograma que se guarda. Las filas sin nombre no se incluyen. */
export function timelineFromRows(rows) {
  return rows
    .filter((r) => r.activity.trim())
    .map((r) => ({
      activity: r.activity.trim(),
      time: r.time ? `${r.time} hrs` : '',
      description: r.description.trim(),
    }));
}

/** Número (desde 1) de la primera fila con hora o descripción pero sin nombre; 0 si todas están bien. */
export function firstRowWithoutName(rows) {
  const idx = rows.findIndex((r) => !r.activity.trim() && (r.time || r.description.trim()));
  return idx + 1;
}

const inputClass = 'w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm';
const iconBtn =
  'inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1b1230] bg-white text-[#1b1230] disabled:opacity-30';

/** Cronograma opcional de la invitación: agregar, editar, reordenar y borrar actividades. */
export default function TimelineEditor({ rows, onChange }) {
  const update = (rowId, field, value) => onChange(rows.map((r) => (r.rowId === rowId ? { ...r, [field]: value } : r)));

  const move = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (row, index) => {
    const label = row.activity.trim() || `la actividad ${index + 1}`;
    const hasData = row.activity.trim() || row.time || row.description.trim();
    if (hasData && !window.confirm(`¿Borrar "${label}" del cronograma?`)) return;
    onChange(rows.filter((r) => r.rowId !== row.rowId));
  };

  const add = () => {
    if (rows.length >= MAX_TIMELINE_ITEMS) return;
    onChange([...rows, newTimelineRow()]);
  };

  return (
    <section aria-labelledby="wiz-timeline-title" className="space-y-3 rounded-2xl border-2 border-dashed border-[#1b1230]/40 p-4">
      <div>
        <h3 id="wiz-timeline-title" className="text-sm font-extrabold">
          Cronograma (opcional)
        </h3>
        <p className="mt-1 text-xs text-[#1b1230]/75">
          Agrega las actividades del día en orden. La hora y la descripción son opcionales. Si lo dejas vacío, esta
          sección no aparece en la invitación.
        </p>
      </div>

      {rows.length > 0 && (
        <ol className="space-y-3">
          {rows.map((row, index) => {
            const n = index + 1;
            const missingName = !row.activity.trim() && (row.time || row.description.trim());
            return (
              <li key={row.rowId} className="rounded-xl border-2 border-[#1b1230] bg-white p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold">Actividad {n}</span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className={iconBtn} aria-label={`Subir actividad ${n}`} title="Subir">
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === rows.length - 1}
                      className={iconBtn}
                      aria-label={`Bajar actividad ${n}`}
                      title="Bajar"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(row, index)}
                      className={`${iconBtn} text-[#c82848]`}
                      aria-label={`Borrar actividad ${n}`}
                      title="Borrar"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1fr_9rem]">
                  <div>
                    <label htmlFor={`wiz-tl-name-${row.rowId}`} className="mb-1 block text-xs font-extrabold">
                      Nombre de la actividad
                    </label>
                    <input
                      id={`wiz-tl-name-${row.rowId}`}
                      type="text"
                      maxLength={120}
                      value={row.activity}
                      onChange={(e) => update(row.rowId, 'activity', e.target.value)}
                      placeholder="Ej. Entrada de los novios"
                      aria-invalid={missingName ? 'true' : undefined}
                      aria-describedby={missingName ? `wiz-tl-err-${row.rowId}` : undefined}
                      className={inputClass}
                    />
                    {missingName && (
                      <p id={`wiz-tl-err-${row.rowId}`} className="mt-1 text-xs font-bold text-[#c82848]">
                        Escribe el nombre de la actividad o bórrala.
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor={`wiz-tl-time-${row.rowId}`} className="mb-1 block text-xs font-extrabold">
                      Hora (opcional)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id={`wiz-tl-time-${row.rowId}`}
                        type="time"
                        value={row.time}
                        onChange={(e) => update(row.rowId, 'time', e.target.value)}
                        className={inputClass}
                      />
                      {row.time && (
                        <button
                          type="button"
                          onClick={() => update(row.rowId, 'time', '')}
                          className="shrink-0 text-xs font-bold text-[#c82848] underline"
                          aria-label={`Quitar la hora de la actividad ${n}`}
                        >
                          Quitar
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`wiz-tl-desc-${row.rowId}`} className="mb-1 block text-xs font-extrabold">
                      Descripción corta (opcional)
                    </label>
                    <input
                      id={`wiz-tl-desc-${row.rowId}`}
                      type="text"
                      maxLength={260}
                      value={row.description}
                      onChange={(e) => update(row.rowId, 'description', e.target.value)}
                      placeholder="Ej. En el jardín principal"
                      className={inputClass}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {rows.length < MAX_TIMELINE_ITEMS ? (
        <button
          type="button"
          onClick={add}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-4 py-2 text-xs font-extrabold text-[#1b1230]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Agregar actividad
        </button>
      ) : (
        <p className="text-xs font-bold">Llegaste al máximo de {MAX_TIMELINE_ITEMS} actividades.</p>
      )}
    </section>
  );
}
