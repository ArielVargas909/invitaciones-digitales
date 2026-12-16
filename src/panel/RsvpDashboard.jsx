import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Users } from 'lucide-react';
import { getMyInvitation, listGuests, listRsvps } from '../lib/panelApi';
import { buildRsvpsCsv, computeRsvpStats, downloadCsvFile } from '../lib/panelCsv';

export default function RsvpDashboard() {
  const { id } = useParams();
  const [invitation, setInvitation] = useState(null);
  const [guests, setGuests] = useState([]);
  const [rsvps, setRsvps] = useState([]);
  const [filter, setFilter] = useState('todos'); // todos | confirmados | declinados | pendientes
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [inv, gList, rList] = await Promise.all([
        getMyInvitation(id),
        listGuests(id),
        listRsvps(id),
      ]);
      if (!inv) {
        setError('No encontramos esta invitación o no tienes permiso para verla.');
        return;
      }
      setInvitation(inv);
      setGuests(gList);
      setRsvps(rList);
    } catch (err) {
      setError(err?.message || 'Error al cargar el tablero de confirmaciones.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => computeRsvpStats(rsvps, guests), [rsvps, guests]);

  const rows = useMemo(() => {
    const respondedRows = rsvps.map((r) => ({
      key: `rsvp-${r.id}`,
      name: r.guest_name,
      status: r.attending ? 'confirmados' : 'declinados',
      statusLabel: r.attending ? 'Confirmado' : 'No asiste',
      partySize: r.attending ? r.party_size : 0,
      dietary: r.dietary_restrictions || '',
      message: r.message || '',
    }));
    const pendingRows = stats.pendingGuests.map((g) => ({
      key: `guest-${g.id}`,
      name: g.name,
      status: 'pendientes',
      statusLabel: 'Pendiente',
      partySize: g.party_size,
      dietary: '',
      message: g.notes || '',
    }));
    const all = [...respondedRows, ...pendingRows];
    return filter === 'todos' ? all : all.filter((row) => row.status === filter);
  }, [rsvps, stats.pendingGuests, filter]);

  const handleExportCsv = () => {
    const csv = buildRsvpsCsv(rsvps, guests);
    downloadCsvFile(csv, `rsvp-${invitation?.slug || 'evento'}.csv`);
  };

  if (loading) {
    return (
      <p role="status" className="text-sm font-semibold text-[#5d5470]">
        Cargando confirmaciones…
      </p>
    );
  }

  if (!invitation) {
    return (
      <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-6 text-center">
        <p className="text-sm font-bold text-[#c82848]">{error || 'Invitación no disponible.'}</p>
        <Link to="/panel" className="mt-4 inline-block text-xs font-bold text-[#6742f5] underline">
          Volver a mis invitaciones
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/panel" className="inline-flex items-center gap-1 text-xs font-bold text-[#6742f5] underline">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mis invitaciones</span>
          </Link>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold">
            Quién confirmó · {invitation.content?.name || invitation.slug}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to={`/panel/invitacion/${id}/invitados`}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-white px-4 py-2 text-xs font-extrabold text-[#1b1230]"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Invitados</span>
          </Link>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-4 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Tarjetas de resumen mobile-first */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-[#1b1230] bg-[#09726a] p-4 text-white shadow-[4px_4px_0_#1b1230]">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">Confirmados</p>
          <p className="mt-1 font-serif text-3xl font-extrabold">{stats.confirmedCount}</p>
        </div>
        <div className="rounded-2xl border-2 border-[#1b1230] bg-[#6742f5] p-4 text-white shadow-[4px_4px_0_#1b1230]">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">Total personas</p>
          <p className="mt-1 font-serif text-3xl font-extrabold">{stats.totalPeople}</p>
        </div>
        <div className="rounded-2xl border-2 border-[#1b1230] bg-[#ffc93c] p-4 text-[#1b1230] shadow-[4px_4px_0_#1b1230]">
          <p className="text-[11px] font-extrabold uppercase tracking-wider">Pendientes</p>
          <p className="mt-1 font-serif text-3xl font-extrabold">{stats.pendingCount}</p>
        </div>
        <div className="rounded-2xl border-2 border-[#1b1230] bg-[#c82848] p-4 text-white shadow-[4px_4px_0_#1b1230]">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">No asisten</p>
          <p className="mt-1 font-serif text-3xl font-extrabold">{stats.declinedCount}</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar respuestas">
        {[
          ['todos', 'Todos'],
          ['confirmados', `Confirmados (${stats.confirmedCount})`],
          ['pendientes', `Pendientes (${stats.pendingCount})`],
          ['declinados', `No asisten (${stats.declinedCount})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`rounded-full border-2 border-[#1b1230] px-3.5 py-1.5 text-xs font-extrabold ${
              filter === key ? 'bg-[#ffc93c] text-[#1b1230] shadow-[2px_2px_0_#1b1230]' : 'bg-white text-[#5d5470]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Lista de respuestas */}
      {rows.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-[#1b1230]/30 bg-white p-6 text-center text-sm text-[#5d5470]">
          No hay registros en este filtro todavía.
        </p>
      ) : (
        <div className="space-y-2.5">
          {rows.map((row) => (
            <article
              key={row.key}
              className="flex flex-col gap-2 rounded-2xl border-2 border-[#1b1230] bg-white p-4 shadow-[3px_3px_0_#1b1230] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-base font-extrabold">{row.name}</h2>
                  <span
                    className={`rounded-full border border-[#1b1230] px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      row.status === 'confirmados'
                        ? 'bg-[#25d366] text-[#1b1230]'
                        : row.status === 'pendientes'
                          ? 'bg-[#ffc93c] text-[#1b1230]'
                          : 'bg-[#fff1f4] text-[#c82848]'
                    }`}
                  >
                    {row.statusLabel}
                  </span>
                  <span className="text-xs font-bold text-[#5d5470]">
                    {row.partySize} {row.partySize === 1 ? 'persona' : 'personas'}
                  </span>
                </div>
                {row.dietary && (
                  <p className="mt-1 text-xs font-semibold text-[#09726a]">
                    Restricciones: {row.dietary}
                  </p>
                )}
                {row.message && <p className="mt-1 text-xs text-[#5d5470]">“{row.message}”</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
