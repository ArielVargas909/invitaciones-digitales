const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const pad = (n) => String(n).padStart(2, '0');

// Colores fijos (texto oscuro sobre fondo claro) para que la lista desplegable se lea en
// cualquier navegador, incluso con Windows o el celular en modo oscuro.
const selectCls =
  'rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-2 py-2 text-sm font-semibold text-[#1b1230] [color-scheme:light]';
const optionStyle = { color: '#1b1230', backgroundColor: '#ffffff' };

function parse(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value || '');
  if (!m) return { y: new Date().getFullYear() + 1, mo: 6, d: 19, h: 18, mi: 30 };
  return { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] };
}

/**
 * Selector de fecha y hora con listas propias (día, mes, año, hora, minutos).
 * Reemplaza al <input type="datetime-local">, cuyo calendario nativo salía con letras
 * blancas sobre fondo claro en algunos equipos. Devuelve el mismo formato "AAAA-MM-DDTHH:MM".
 */
export default function DateTimeField({ id, value, onChange }) {
  const v = parse(value);
  const thisYear = new Date().getFullYear();
  const years = [];
  for (let y = thisYear - 1; y <= thisYear + 4; y += 1) years.push(y);
  if (!years.includes(v.y)) years.push(v.y);
  years.sort((a, b) => a - b);

  const daysInMonth = new Date(v.y, v.mo, 0).getDate();
  const emit = (patch) => {
    const n = { ...v, ...patch };
    const maxDay = new Date(n.y, n.mo, 0).getDate();
    if (n.d > maxDay) n.d = maxDay;
    onChange(`${n.y}-${pad(n.mo)}-${pad(n.d)}T${pad(n.h)}:${pad(n.mi)}`);
  };

  const minutes = Array.from({ length: 12 }, (_, i) => i * 5);
  if (!minutes.includes(v.mi)) minutes.push(v.mi);
  minutes.sort((a, b) => a - b);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[4.2rem_1fr_5.2rem] gap-2">
        <select id={id} aria-label="Día" value={v.d} onChange={(e) => emit({ d: +e.target.value })} className={selectCls}>
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d} style={optionStyle}>{d}</option>
          ))}
        </select>
        <select aria-label="Mes" value={v.mo} onChange={(e) => emit({ mo: +e.target.value })} className={selectCls}>
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1} style={optionStyle}>{m}</option>
          ))}
        </select>
        <select aria-label="Año" value={v.y} onChange={(e) => emit({ y: +e.target.value })} className={selectCls}>
          {years.map((y) => (
            <option key={y} value={y} style={optionStyle}>{y}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-2">
        <select aria-label="Hora" value={v.h} onChange={(e) => emit({ h: +e.target.value })} className={`${selectCls} w-20`}>
          {Array.from({ length: 24 }, (_, i) => i).map((h) => (
            <option key={h} value={h} style={optionStyle}>{pad(h)}</option>
          ))}
        </select>
        <span className="font-extrabold text-[#1b1230]">:</span>
        <select aria-label="Minutos" value={v.mi} onChange={(e) => emit({ mi: +e.target.value })} className={`${selectCls} w-20`}>
          {minutes.map((m) => (
            <option key={m} value={m} style={optionStyle}>{pad(m)}</option>
          ))}
        </select>
        <span className="text-xs font-bold text-[#5d5470]">hrs (formato 24 h)</span>
      </div>
    </div>
  );
}
