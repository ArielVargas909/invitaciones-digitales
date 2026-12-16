import { useRef, useState } from 'react';
import { AlignLeft, ArrowDown, ArrowUp, ImagePlus, Images, ListOrdered, Plus, Trash2, X } from 'lucide-react';

export const MAX_PHOTOS_PER_SECTION = 8;
const MAX_LIST_ITEMS = 20;

const TYPES = {
  text: { label: 'Texto', hint: 'Agradecimientos, nuestra historia, grupo musical, menú…', icon: AlignLeft, example: 'Ej. Agradecimientos' },
  list: { label: 'Lista de nombres', hint: 'Padrinos, damas de honor, corte, integrantes del grupo…', icon: ListOrdered, example: 'Ej. Padrinos' },
  photos: { label: 'Fotos con título', hint: 'Un grupo de fotos con su propio título.', icon: Images, example: 'Ej. Nuestra historia' },
};

let nextRowId = 1;

/** Fila del editor a partir de una sección guardada (o vacía de un tipo). */
export function newExtraRow(section = { type: 'text' }) {
  return {
    rowId: nextRowId++,
    type: section.type,
    title: section.title || '',
    text: section.text || '',
    itemsText: (section.items || []).join('\n'),
    photos: section.photos || [],
  };
}

const itemsOf = (row) =>
  row.itemsText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const hasBody = (row) =>
  (row.type === 'text' && row.text.trim()) || (row.type === 'list' && itemsOf(row).length > 0) || (row.type === 'photos' && row.photos.length > 0);

/** Filas → secciones que se guardan. Las incompletas (sin título o sin contenido) no se incluyen. */
export function extraSectionsFromRows(rows) {
  return rows
    .filter((r) => r.title.trim() && hasBody(r))
    .map((r) => {
      const base = { type: r.type, title: r.title.trim() };
      if (r.type === 'text') return { ...base, text: r.text.trim() };
      if (r.type === 'list') return { ...base, items: itemsOf(r).slice(0, MAX_LIST_ITEMS) };
      return { ...base, photos: r.photos.slice(0, MAX_PHOTOS_PER_SECTION) };
    });
}

/** Mensaje para la primera sección a medio llenar, o '' si todas están bien. */
export function firstExtraProblem(rows) {
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const n = i + 1;
    if (!r.title.trim() && hasBody(r)) return `Sección extra ${n}: escribe un título.`;
    if (r.title.trim() && !hasBody(r)) {
      if (r.type === 'photos') return `Sección extra ${n} ("${r.title.trim()}"): sube al menos una foto o bórrala.`;
      if (r.type === 'list') return `Sección extra ${n} ("${r.title.trim()}"): escribe al menos un nombre o bórrala.`;
      return `Sección extra ${n} ("${r.title.trim()}"): escribe el texto o bórrala.`;
    }
    if (r.type === 'list' && itemsOf(r).length > MAX_LIST_ITEMS) return `Sección extra ${n}: la lista admite hasta ${MAX_LIST_ITEMS} nombres.`;
  }
  return '';
}

export const countExtraPhotos = (rows) => rows.reduce((sum, r) => sum + (r.type === 'photos' ? r.photos.length : 0), 0);

const inputClass = 'w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm';
const iconBtn =
  'inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1b1230] bg-white text-[#1b1230] disabled:opacity-30';
const addBtn =
  'inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-4 py-2 text-xs font-extrabold text-[#1b1230] disabled:opacity-50';

/**
 * Secciones extra de la invitación: el cliente agrega las que quiera (hasta el tope de su paquete).
 * `onChange` recibe una función (prev) => next, como un setState.
 * `uploadPhotos(files, slotsLeft)` sube fotos y devuelve { urls, failures, skipped }.
 */
export default function ExtraSectionsEditor({ rows, onChange, maxSections, photosLeft, uploadPhotos, uploading }) {
  const [photoMsg, setPhotoMsg] = useState({});
  const fileRefs = useRef({});

  const update = (rowId, patch) => onChange((prev) => prev.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r)));

  const move = (index, delta) =>
    onChange((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const remove = (row, index) => {
    const label = row.title.trim() || `la sección ${index + 1}`;
    if ((row.title.trim() || hasBody(row)) && !window.confirm(`¿Borrar "${label}"? Se quitará de la invitación.`)) return;
    onChange((prev) => prev.filter((r) => r.rowId !== row.rowId));
  };

  const add = (type) => {
    if (rows.length >= maxSections) return;
    onChange((prev) => [...prev, newExtraRow({ type })]);
  };

  const pickPhotos = (row) => {
    setPhotoMsg((m) => ({ ...m, [row.rowId]: '' }));
    if (uploading) return setPhotoMsg((m) => ({ ...m, [row.rowId]: 'Espera a que termine la subida en curso.' }));
    if (photosLeft <= 0) return setPhotoMsg((m) => ({ ...m, [row.rowId]: 'Ya usaste todas las fotos de tu paquete. Quita una para subir otra.' }));
    if (row.photos.length >= MAX_PHOTOS_PER_SECTION) {
      return setPhotoMsg((m) => ({ ...m, [row.rowId]: `Cada sección admite hasta ${MAX_PHOTOS_PER_SECTION} fotos.` }));
    }
    fileRefs.current[row.rowId]?.click();
  };

  const onFiles = async (row, e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    const slots = Math.min(photosLeft, MAX_PHOTOS_PER_SECTION - row.photos.length);
    setPhotoMsg((m) => ({ ...m, [row.rowId]: 'Subiendo fotos…' }));
    try {
      const { urls, failures, skipped } = await uploadPhotos(files, slots);
      if (urls.length) onChange((prev) => prev.map((r) => (r.rowId === row.rowId ? { ...r, photos: [...r.photos, ...urls] } : r)));
      const notes = [];
      if (urls.length) notes.push(`${urls.length} foto(s) subida(s).`);
      if (skipped) notes.push(`Se omitieron ${skipped} por el tope de fotos.`);
      if (failures.length) notes.push(failures.join(' · '));
      setPhotoMsg((m) => ({ ...m, [row.rowId]: notes.join(' ') }));
    } catch (err) {
      setPhotoMsg((m) => ({ ...m, [row.rowId]: err?.message || 'No pudimos subir las fotos.' }));
    }
  };

  const left = maxSections - rows.length;

  return (
    <section aria-labelledby="wiz-extra-title" className="space-y-3 rounded-2xl border-2 border-dashed border-[#1b1230]/40 p-4">
      <div>
        <h3 id="wiz-extra-title" className="text-sm font-extrabold">
          Secciones extra (opcional)
        </h3>
        <p className="mt-1 text-xs text-[#1b1230]/75">
          Agrega las secciones que quieras: agradecimientos, grupo musical, padrinos, fotos… Cada una aparece como una
          página más de la invitación, antes de la ubicación. Tu paquete permite hasta <strong>{maxSections}</strong>.
        </p>
      </div>

      {rows.length > 0 && (
        <ol className="space-y-3">
          {rows.map((row, index) => {
            const n = index + 1;
            const T = TYPES[row.type];
            const Icon = T.icon;
            return (
              <li key={row.rowId} className="rounded-xl border-2 border-[#1b1230] bg-white p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 leading-tight">
                      <span className="block text-xs font-extrabold">Sección {n}</span>
                      <span className="block text-[11px] text-[#1b1230]/70">{T.label}</span>
                    </span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className={iconBtn} aria-label={`Subir sección ${n}`} title="Subir">
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === rows.length - 1}
                      className={iconBtn}
                      aria-label={`Bajar sección ${n}`}
                      title="Bajar"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => remove(row, index)} className={`${iconBtn} text-[#c82848]`} aria-label={`Borrar sección ${n}`} title="Borrar">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <label htmlFor={`wiz-ex-title-${row.rowId}`} className="mb-1 block text-xs font-extrabold">
                  Título
                </label>
                <input
                  id={`wiz-ex-title-${row.rowId}`}
                  type="text"
                  maxLength={80}
                  value={row.title}
                  onChange={(e) => update(row.rowId, { title: e.target.value })}
                  placeholder={T.example}
                  className={inputClass}
                />

                {row.type === 'text' && (
                  <div className="mt-3">
                    <label htmlFor={`wiz-ex-text-${row.rowId}`} className="mb-1 block text-xs font-extrabold">
                      Texto
                    </label>
                    <textarea
                      id={`wiz-ex-text-${row.rowId}`}
                      rows={4}
                      maxLength={1200}
                      value={row.text}
                      onChange={(e) => update(row.rowId, { text: e.target.value })}
                      placeholder="Escribe aquí lo que quieras contar a tus invitados."
                      className={inputClass}
                    />
                  </div>
                )}

                {row.type === 'list' && (
                  <div className="mt-3">
                    <label htmlFor={`wiz-ex-list-${row.rowId}`} className="mb-1 block text-xs font-extrabold">
                      Nombres (uno por línea)
                    </label>
                    <textarea
                      id={`wiz-ex-list-${row.rowId}`}
                      rows={4}
                      value={row.itemsText}
                      onChange={(e) => update(row.rowId, { itemsText: e.target.value })}
                      placeholder={'Ej.\nCarlos y Ana Pérez\nJorge Rojas'}
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-[#1b1230]/70">
                      {itemsOf(row).length}/{MAX_LIST_ITEMS} nombres
                    </p>
                  </div>
                )}

                {row.type === 'photos' && (
                  <div className="mt-3">
                    <p className="mb-1 text-xs font-extrabold">
                      Fotos ({row.photos.length}/{MAX_PHOTOS_PER_SECTION})
                    </p>
                    {row.photos.length > 0 && (
                      <ul className="mb-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {row.photos.map((src, i) => (
                          <li key={`${src}-${i}`} className="relative aspect-square overflow-hidden rounded-lg border-2 border-[#1b1230]">
                            <img src={src} alt={`Foto ${i + 1} de la sección ${n}`} className="h-full w-full object-cover" loading="lazy" />
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`¿Quitar la foto ${i + 1} de esta sección?`)) update(row.rowId, { photos: row.photos.filter((_, j) => j !== i) });
                              }}
                              className="absolute right-1 top-1 inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1b1230] bg-white"
                              aria-label={`Quitar foto ${i + 1} de la sección ${n}`}
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <input
                      ref={(el) => {
                        fileRefs.current[row.rowId] = el;
                      }}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className="hidden"
                      onChange={(e) => onFiles(row, e)}
                    />
                    <button type="button" onClick={() => pickPhotos(row)} disabled={uploading} className={addBtn}>
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      {uploading ? 'Subiendo…' : 'Subir fotos'}
                    </button>
                    {photoMsg[row.rowId] && (
                      <p className="mt-1 text-xs font-bold" role="status">
                        {photoMsg[row.rowId]}
                      </p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {left > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-bold">
            Puedes agregar {left} {left === 1 ? 'sección más' : 'secciones más'}:
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(TYPES).map(([type, T]) => (
              <button key={type} type="button" onClick={() => add(type)} className={addBtn} title={T.hint}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                {T.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#1b1230]/70">
            <strong>Texto:</strong> {TYPES.text.hint} <strong>Lista:</strong> {TYPES.list.hint}
          </p>
        </div>
      ) : (
        <p className="rounded-xl bg-[#fff1c9] p-3 text-xs font-bold">
          Llegaste al máximo de {maxSections} secciones de tu paquete. Si necesitas más, escríbenos por WhatsApp para
          cambiar a un paquete mayor.
        </p>
      )}
    </section>
  );
}
