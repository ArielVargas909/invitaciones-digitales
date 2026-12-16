import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Camera, Check, Move, Plus, Trash2, X } from 'lucide-react';
import FramedPhoto, { COLOR_OPTIONS, FRAME_OPTIONS } from '../components/FramedPhoto';
import PeopleGrid from '../components/PeopleGrid';
import { MAX_PEOPLE_PER_GROUP } from '../lib/invitationContent';

/**
 * Editor de Familia o Padrinos del asistente: lista de personas (rol, nombre y foto opcional),
 * marco y color de la sección (con miniaturas tocables) y vista previa en vivo.
 */

const SAMPLE_PHOTO = '/foto%20graduacion.webp';
const OTHER = '__otro__';

const FAMILY_ROLES = ['Mis padres', 'Mamá', 'Papá', 'Hermanos', 'Abuelos', 'Padrinos de bautizo'];
const SPONSOR_ROLES = {
  graduacion: ['Padrino de promoción', 'Madrina de promoción', 'Madrina de brindis', 'Director(a)', 'Asesor(a)'],
  bodas: [
    'Padrinos de velación',
    'Padrinos de anillos',
    'Padrinos de aros',
    'Padrinos de lazo',
    'Padrinos de arras',
    'Padrinos de torta',
    'Padrinos de brindis',
  ],
  quince: [
    'Padrinos de honor',
    'Padrinos de anillo',
    'Padrinos de corona',
    'Padrinos de última muñeca',
    'Padrinos de brindis',
    'Padrinos de torta',
  ],
};
const DEFAULT_SPONSOR_ROLES = ['Padrino', 'Madrina', 'Padrinos', 'Padrinos de torta', 'Padrinos de brindis'];

export function rolesFor(kind, category) {
  if (kind === 'family') return FAMILY_ROLES;
  return SPONSOR_ROLES[category] || (category === 'aniversario' ? SPONSOR_ROLES.bodas : DEFAULT_SPONSOR_ROLES);
}

let rowSeq = 0;
export function newPersonRow(person = {}) {
  rowSeq += 1;
  return {
    rowId: `p${Date.now()}-${rowSeq}`,
    role: person.role || '',
    name: person.name || '',
    photo: person.photo || '',
    x: person.x ?? 50,
    y: person.y ?? 50,
    zoom: person.zoom ?? 1,
    frame: person.frame || '',
  };
}

/** Grupo guardado → estado del editor. */
export function groupToState(group) {
  return {
    title: group?.title || '',
    frame: group?.frame || 'circle',
    color: group?.color || 'theme',
    rows: (group?.people || []).map(newPersonRow),
  };
}

/** Estado del editor → grupo para guardar (undefined si no hay personas con nombre o foto). */
export function stateToGroup(state) {
  const people = state.rows
    .filter((r) => r.name.trim() || r.photo)
    .map((r) => ({
      role: r.role.trim(),
      name: r.name.trim(),
      ...(r.photo ? { photo: r.photo } : {}),
      ...(r.photo && (r.x !== 50 || r.y !== 50) ? { x: Math.round(r.x), y: Math.round(r.y) } : {}),
      ...(r.photo && r.zoom !== 1 ? { zoom: Math.round(r.zoom * 100) / 100 } : {}),
      ...(r.frame ? { frame: r.frame } : {}),
    }));
  if (!people.length) return undefined;
  return { ...(state.title.trim() ? { title: state.title.trim() } : {}), frame: state.frame, color: state.color, people };
}

/** Primera persona con rol pero sin nombre ni foto (no se vería: se avisa antes de guardar). */
export function personWithoutName(state) {
  const i = state.rows.findIndex((r) => !r.name.trim() && !r.photo && r.role.trim());
  return i === -1 ? null : i + 1;
}

export const countPeoplePhotos = (...states) => states.reduce((n, s) => n + s.rows.filter((r) => r.photo).length, 0);

const FIELD = 'w-full min-h-11 rounded-xl border-2 border-[#1b1230]/25 bg-white px-3 py-2 text-base focus:border-[#6742f5] focus:outline-none';
const SMALL_BTN =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border-2 border-[#1b1230]/25 bg-white px-3 text-sm font-bold text-[#1b1230] disabled:opacity-40';

/** Encuadre de la foto: arrastrar para mover y pellizcar (o la barra) para acercar. */
function FocusEditor({ row, frame, color, themeColor, onChange, onClose }) {
  const box = useRef(null);
  const pointers = useRef(new Map());
  const pinch = useRef(null);

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onPointerMove = (e) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length >= 2) {
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinch.current) onChange({ zoom: clamp(row.zoom * (dist / pinch.current), 1, 3) });
      pinch.current = dist;
      return;
    }
    const w = box.current?.offsetWidth || 200;
    // Arrastrar a la derecha muestra más de la izquierda de la foto
    onChange({
      x: clamp(row.x - ((e.clientX - prev.x) / w) * 100 / row.zoom, 0, 100),
      y: clamp(row.y - ((e.clientY - prev.y) / w) * 100 / row.zoom, 0, 100),
    });
  };
  const onPointerUp = (e) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  return (
    <div className="mt-3 rounded-2xl border-2 border-[#6742f5] bg-[#f6f3ff] p-3">
      <p className="flex items-center gap-1.5 text-sm font-bold">
        <Move className="h-4 w-4" aria-hidden="true" />
        Arrastra la foto para centrar la cara. Pellizca o usa la barra para acercar.
      </p>
      <div
        ref={box}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="mx-auto mt-3 w-48 cursor-grab touch-none select-none"
      >
        <FramedPhoto src={row.photo} name={row.name} frame={frame} color={color} themeColor={themeColor} x={row.x} y={row.y} zoom={row.zoom} animate={false} tilt={0} />
      </div>
      <label className="mt-3 block text-sm font-bold">
        Acercar
        <input
          type="range"
          min="1"
          max="3"
          step="0.05"
          value={row.zoom}
          onChange={(e) => onChange({ zoom: Number(e.target.value) })}
          className="mt-1 block h-11 w-full accent-[#6742f5]"
        />
      </label>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={() => onChange({ x: 50, y: 50, zoom: 1 })} className={SMALL_BTN}>
          Volver a centrar
        </button>
        <button type="button" onClick={onClose} className={`${SMALL_BTN} flex-1 border-[#6742f5] bg-[#6742f5] text-white`}>
          <Check className="h-4 w-4" aria-hidden="true" />
          Listo
        </button>
      </div>
    </div>
  );
}

/** Miniaturas tocables de marcos (con foto de ejemplo). */
function FramePicker({ value, onChange, color, themeColor, name }) {
  return (
    <div role="radiogroup" aria-label="Marco de las fotos" className="grid grid-cols-4 gap-2">
      {FRAME_OPTIONS.map((f) => {
        const active = value === f.id;
        return (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(f.id)}
            className={`flex min-h-11 flex-col items-center gap-1.5 rounded-xl border-2 p-2 ${
              active ? 'border-[#6742f5] bg-[#f6f3ff]' : 'border-[#1b1230]/15 bg-white'
            }`}
          >
            <span className="flex h-14 w-12 items-center justify-center">
              <FramedPhoto src={SAMPLE_PHOTO} name={name} frame={f.id} color={color} themeColor={themeColor} animate={false} tilt={-4} className="w-10" />
            </span>
            <span className="text-[11px] font-bold leading-tight">{f.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function ColorPicker({ value, onChange, themeColor }) {
  return (
    <div role="radiogroup" aria-label="Color del marco" className="flex flex-wrap gap-2.5">
      {COLOR_OPTIONS.map((c) => {
        const active = value === c.id;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={c.label}
            title={c.label}
            onClick={() => onChange(c.id)}
            className={`flex min-h-11 items-center gap-2 rounded-full border-2 py-1 pl-1 pr-3 text-xs font-bold ${
              active ? 'border-[#6742f5] bg-[#f6f3ff]' : 'border-[#1b1230]/15 bg-white'
            }`}
          >
            <span className="h-8 w-8 rounded-full border border-[#1b1230]/20" style={{ background: c.hex || themeColor }} />
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

export default function PeopleEditor({ kind, category, state, onChange, uploadPhoto, photosLeft, themeColor, disabled = false }) {
  const [focusId, setFocusId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const roles = rolesFor(kind, category);
  const labelOne = kind === 'family' ? 'familiar' : 'padrino o madrina';
  const listId = `roles-${kind}`;

  const set = (patch) => onChange((prev) => ({ ...prev, ...patch }));
  const setRow = (rowId, patch) =>
    onChange((prev) => ({ ...prev, rows: prev.rows.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r)) }));
  const move = (index, step) =>
    onChange((prev) => {
      const rows = [...prev.rows];
      const [item] = rows.splice(index, 1);
      rows.splice(index + step, 0, item);
      return { ...prev, rows };
    });
  const remove = (row) => {
    const label = row.name.trim() || `esta persona`;
    if (!window.confirm(`¿Quitar a ${label} de la lista?`)) return;
    onChange((prev) => ({ ...prev, rows: prev.rows.filter((r) => r.rowId !== row.rowId) }));
  };
  const add = () => onChange((prev) => ({ ...prev, rows: [...prev.rows, newPersonRow()] }));

  const onFile = async (row, file) => {
    if (!file) return;
    setError('');
    if (!row.photo && photosLeft <= 0) {
      setError('Ya usaste las 8 fotos de Familia y Padrinos. Quita una foto para subir otra.');
      return;
    }
    setBusyId(row.rowId);
    try {
      const url = await uploadPhoto(file);
      setRow(row.rowId, { photo: url, x: 50, y: 50, zoom: 1 });
      setFocusId(row.rowId);
    } catch (err) {
      setError(err?.message || 'No pudimos subir la foto. Intenta con otra.');
    } finally {
      setBusyId(null);
    }
  };

  const previewGroup = stateToGroup(state);

  return (
    <div className="space-y-4">
      <label className="block text-sm font-bold">
        Título de la sección (opcional)
        <input
          type="text"
          value={state.title}
          maxLength={60}
          onChange={(e) => set({ title: e.target.value })}
          placeholder={kind === 'family' ? 'Ej.: Mi familia, Mis padres' : 'Ej.: Padrinos de promoción'}
          className={`${FIELD} mt-1 font-normal`}
        />
      </label>

      <datalist id={listId}>
        {roles.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>

      {state.rows.length === 0 && (
        <p className="rounded-xl bg-[#fff8f1] p-3 text-sm text-[#5d5470]">
          Todavía no agregaste a nadie. Si no agregas personas, esta sección no aparece en la invitación.
        </p>
      )}

      <ol className="space-y-3">
        {state.rows.map((row, i) => {
          const roleChoice = !row.role ? '' : roles.includes(row.role) ? row.role : OTHER;
          const frame = row.frame || state.frame;
          return (
            <li key={row.rowId} className="rounded-2xl border-2 border-[#1b1230]/15 bg-white p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-extrabold">Persona {i + 1}</p>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir" className={SMALL_BTN}>
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === state.rows.length - 1} aria-label="Bajar" className={SMALL_BTN}>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => remove(row)} aria-label={`Quitar persona ${i + 1}`} className={`${SMALL_BTN} text-[#c82848]`}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <label className="mt-2 block text-sm font-bold">
                Rol
                <select
                  value={roleChoice}
                  onChange={(e) => setRow(row.rowId, { role: e.target.value === OTHER ? ' ' : e.target.value })}
                  className={`${FIELD} mt-1 font-normal`}
                >
                  <option value="">Sin rol</option>
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                  <option value={OTHER}>Otro (escribir)</option>
                </select>
              </label>
              {roleChoice === OTHER && (
                <input
                  type="text"
                  value={row.role.trimStart()}
                  maxLength={80}
                  list={listId}
                  onChange={(e) => setRow(row.rowId, { role: e.target.value || ' ' })}
                  placeholder="Escribe el rol. Ej.: Tía y madrina"
                  aria-label="Rol (escribir)"
                  className={`${FIELD} mt-2`}
                />
              )}

              <label className="mt-2 block text-sm font-bold">
                Nombre(s)
                <input
                  type="text"
                  value={row.name}
                  maxLength={160}
                  onChange={(e) => setRow(row.rowId, { name: e.target.value })}
                  placeholder="Ej.: Juan Vargas y Rosa Choque"
                  className={`${FIELD} mt-1 font-normal`}
                />
              </label>

              <div className="mt-3 flex items-center gap-3">
                <div className="w-20 shrink-0">
                  <FramedPhoto src={row.photo} name={row.name || '?'} frame={frame} color={state.color} themeColor={themeColor} x={row.x} y={row.y} zoom={row.zoom} animate={false} tilt={-3} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <label className={`${SMALL_BTN} cursor-pointer ${disabled || busyId ? 'pointer-events-none opacity-50' : ''}`}>
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    {busyId === row.rowId ? 'Subiendo…' : row.photo ? 'Cambiar foto' : 'Subir foto (opcional)'}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      disabled={disabled || Boolean(busyId)}
                      onChange={(e) => {
                        onFile(row, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {row.photo && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setFocusId(focusId === row.rowId ? null : row.rowId)} className={`${SMALL_BTN} flex-1`}>
                        <Move className="h-4 w-4" aria-hidden="true" />
                        Centrar la cara
                      </button>
                      <button
                        type="button"
                        onClick={() => setRow(row.rowId, { photo: '', x: 50, y: 50, zoom: 1 })}
                        aria-label="Quitar foto"
                        className={`${SMALL_BTN} text-[#c82848]`}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {focusId === row.rowId && row.photo && (
                <FocusEditor
                  row={row}
                  frame={frame}
                  color={state.color}
                  themeColor={themeColor}
                  onChange={(patch) => setRow(row.rowId, patch)}
                  onClose={() => setFocusId(null)}
                />
              )}

              <label className="mt-3 flex min-h-11 items-center gap-2 text-sm font-bold">
                <input
                  type="checkbox"
                  checked={Boolean(row.frame)}
                  onChange={(e) => setRow(row.rowId, { frame: e.target.checked ? state.frame : '' })}
                  className="h-5 w-5 accent-[#6742f5]"
                />
                Usar un marco distinto para esta persona
              </label>
              {row.frame && (
                <select value={row.frame} onChange={(e) => setRow(row.rowId, { frame: e.target.value })} aria-label="Marco de esta persona" className={FIELD}>
                  {FRAME_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              )}
            </li>
          );
        })}
      </ol>

      {error && (
        <p role="alert" className="rounded-xl border-2 border-[#c82848] bg-[#fff1f3] p-3 text-sm font-bold text-[#c82848]">
          {error}
        </p>
      )}

      {state.rows.length < MAX_PEOPLE_PER_GROUP ? (
        <button
          type="button"
          onClick={add}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#6742f5] bg-[#f6f3ff] px-4 text-base font-extrabold text-[#6742f5]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          Agregar {labelOne}
        </button>
      ) : (
        <p className="text-sm font-bold text-[#5d5470]">Llegaste al máximo de {MAX_PEOPLE_PER_GROUP} personas en esta sección.</p>
      )}

      <div className="space-y-2">
        <p className="text-sm font-extrabold">Marco de las fotos</p>
        <FramePicker value={state.frame} onChange={(frame) => set({ frame })} color={state.color} themeColor={themeColor} name="Ana Luz" />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-extrabold">Color del marco</p>
        <ColorPicker value={state.color} onChange={(color) => set({ color })} themeColor={themeColor} />
      </div>

      {state.rows.some((r) => !r.name.trim() && !r.photo) && (
        <p className="rounded-xl bg-[#fff8f1] p-3 text-sm font-semibold text-[#5d5470]">
          Escribe el nombre o sube una foto de cada persona: si no, esa persona no aparece en la invitación.
        </p>
      )}

      {previewGroup && (
        <div className="rounded-2xl border-2 border-[#1b1230]/15 bg-[#fff8f1] p-4">
          <p className="mb-3 text-center text-xs font-extrabold uppercase tracking-wider text-[#5d5470]">Así se verá</p>
          <PeopleGrid group={previewGroup} themeColor={themeColor} />
        </div>
      )}
    </div>
  );
}
