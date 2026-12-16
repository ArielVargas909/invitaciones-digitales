import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, Check, Copy, Trash2, Upload, UserPlus } from 'lucide-react';
import { addGuest, deleteGuest, getMyInvitation, importGuestsBulk, listGuests } from '../lib/panelApi';
import { buildGuestWhatsappMessage, parseGuestsCsv } from '../lib/panelCsv';
import { WhatsAppIcon } from '../landing-options/shared/Icons';

export default function GuestsManager() {
  const { id } = useParams();
  const [invitation, setInvitation] = useState(null);
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Formulario individual
  const [name, setName] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Importación CSV
  const [csvText, setCsvText] = useState('');
  const [csvPreview, setCsvPreview] = useState(null);
  const [importing, setImporting] = useState(false);

  // Feedback de copiado
  const [copiedKey, setCopiedKey] = useState('');

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [inv, list] = await Promise.all([getMyInvitation(id), listGuests(id)]);
      if (!inv) {
        setError('No encontramos esta invitación o no tienes permiso para verla.');
        return;
      }
      setInvitation(inv);
      setGuests(list);
    } catch (err) {
      setError(err?.message || 'Error al cargar la lista de invitados.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddGuest = async (e) => {
    e.preventDefault();
    setError('');
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setError('Ingresa el nombre del invitado (mínimo 2 caracteres).');
      return;
    }

    setSaving(true);
    try {
      const created = await addGuest(id, {
        name: cleanName,
        party_size: Number(partySize),
        notes: notes.trim() || null,
      });
      setGuests((prev) => [created, ...prev]);
      setName('');
      setNotes('');
    } catch (err) {
      setError(err?.message || 'No pudimos agregar al invitado.');
    } finally {
      setSaving(false);
    }
  };

  const handleCsvChange = (text) => {
    setCsvText(text);
    if (!text.trim()) {
      setCsvPreview(null);
      return;
    }
    setCsvPreview(parseGuestsCsv(text));
  };

  const handleCsvFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    handleCsvChange(text);
    e.target.value = '';
  };

  const handleImportCsv = async () => {
    if (!csvPreview?.valid?.length) return;
    setImporting(true);
    setError('');
    try {
      const inserted = await importGuestsBulk(id, csvPreview.valid);
      setGuests((prev) => [...inserted, ...prev]);
      setCsvText('');
      setCsvPreview(null);
    } catch (err) {
      setError(err?.message || 'No pudimos importar los invitados del CSV.');
    } finally {
      setImporting(false);
    }
  };

  const handleDelete = async (guest) => {
    if (!window.confirm(`¿Eliminar a ${guest.name} de la lista de invitados? Su enlace personal dejará de funcionar.`)) return;
    try {
      await deleteGuest(guest.id);
      setGuests((prev) => prev.filter((g) => g.id !== guest.id));
    } catch (err) {
      setError(err?.message || 'No pudimos eliminar al invitado.');
    }
  };

  const copyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      window.prompt('Copia el texto:', text);
    }
  };

  if (loading) {
    return (
      <p role="status" className="text-sm font-semibold text-[#5d5470]">
        Cargando invitados...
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

  const eventTitle = invitation.content?.name || invitation.slug;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/panel" className="inline-flex items-center gap-1 text-xs font-bold text-[#6742f5] underline">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mis invitaciones</span>
          </Link>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold">
            Invitados · {eventTitle}
          </h1>
          <p className="text-xs text-[#5d5470]">
            {guests.length} {guests.length === 1 ? 'invitado registrado' : 'invitados registrados'} · Enlace base: <code>/i/{invitation.slug}</code>
          </p>
        </div>

        <Link
          to={`/panel/invitacion/${id}/rsvp`}
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-4 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
        >
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span>Ver quién confirmó</span>
        </Link>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-3.5 text-xs font-bold text-[#c82848]">
          {error}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Agregar invitado individual */}
        <form
          onSubmit={handleAddGuest}
          className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230] space-y-3"
        >
          <h2 className="font-serif text-lg font-extrabold flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-[#6742f5]" aria-hidden="true" />
            <span>Agregar invitado</span>
          </h2>

          <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
            <div>
              <label htmlFor="guest-name" className="block text-xs font-bold mb-1">
                Nombre o familia
              </label>
              <input
                id="guest-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Familia Morales"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="guest-party" className="block text-xs font-bold mb-1">
                Personas
              </label>
              <input
                id="guest-party"
                type="number"
                min={1}
                max={20}
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="guest-notes" className="block text-xs font-bold mb-1">
              Nota interna (opcional)
            </label>
            <input
              id="guest-notes"
              type="text"
              maxLength={200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Mesa 4, familia de la novia..."
              className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-5 py-2.5 text-xs font-extrabold text-white shadow-[3px_3px_0_#1b1230]"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Guardando...' : 'Agregar a la lista'}</span>
          </button>
        </form>

        {/* Importar CSV */}
        <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-extrabold flex items-center gap-2">
              <Upload className="h-5 w-5 text-[#09726a]" aria-hidden="true" />
              <span>Importar CSV</span>
            </h2>
            <label className="cursor-pointer rounded-full border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-1 text-xs font-extrabold">
              Subir .csv
              <input type="file" accept=".csv,text/csv" onChange={handleCsvFile} className="sr-only" />
            </label>
          </div>

          <p className="text-xs text-[#5d5470]">
            Formato por línea: <code>Nombre, Personas, Nota opcional</code>
          </p>

          <textarea
            rows={3}
            value={csvText}
            onChange={(e) => handleCsvChange(e.target.value)}
            aria-label="Contenido CSV de invitados"
            placeholder={'Familia Morales, 3, Mesa 1\nCarlos Méndez, 2\nAna Torres, 1'}
            className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] p-3 text-xs font-mono"
          />

          {csvPreview && (
            <div className="space-y-2 text-xs">
              <p className="font-bold text-[#09726a]">
                {csvPreview.valid.length} filas válidas listas para importar
              </p>
              {csvPreview.errors.length > 0 && (
                <ul className="list-disc list-inside text-[#c82848] space-y-0.5">
                  {csvPreview.errors.slice(0, 4).map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              )}
              {csvPreview.valid.length > 0 && (
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleImportCsv}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-4 py-2 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{importing ? 'Importando...' : `Importar ${csvPreview.valid.length} invitados`}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Lista de invitados con enlaces personalizados */}
      <div className="space-y-3">
        <h2 className="font-serif text-xl font-extrabold">Enlaces personalizados</h2>

        {guests.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-[#1b1230]/30 bg-white p-6 text-center text-sm text-[#5d5470]">
            Agrega tu primer invitado o importa un CSV para generar enlaces únicos <code>?g=token</code>.
          </p>
        ) : (
          <div className="space-y-3">
            {guests.map((g) => {
              const personalUrl = `${window.location.origin}/i/${invitation.slug}?g=${g.token}`;
              const waMsg = buildGuestWhatsappMessage({
                eventTitle,
                guestName: g.name,
                partySize: g.party_size,
                inviteUrl: personalUrl,
              });
              return (
                <article
                  key={g.id}
                  className="flex flex-col gap-3 rounded-2xl border-2 border-[#1b1230] bg-white p-4 shadow-[4px_4px_0_#1b1230] md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-base font-extrabold">{g.name}</h3>
                      <span className="rounded-full border border-[#1b1230] bg-[#ffc93c] px-2 py-0.5 text-[11px] font-extrabold">
                        {g.party_size} {g.party_size === 1 ? 'lugar' : 'lugares'}
                      </span>
                    </div>
                    {g.notes && <p className="mt-0.5 text-xs text-[#5d5470]">{g.notes}</p>}
                    <p className="mt-1 truncate text-[11px] font-mono text-[#5d5470]">{personalUrl}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(`wa-${g.id}`, waMsg)}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-3.5 py-2 text-xs font-extrabold text-[#1b1230] shadow-[2px_2px_0_#1b1230]"
                    >
                      {copiedKey === `wa-${g.id}` ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>¡Mensaje copiado!</span>
                        </>
                      ) : (
                        <>
                          <WhatsAppIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copiar mensaje de WhatsApp</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => copyText(`url-${g.id}`, personalUrl)}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-white px-3 py-2 text-xs font-extrabold text-[#1b1230]"
                    >
                      {copiedKey === `url-${g.id}` ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#09726a]" aria-hidden="true" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Enlace</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(g)}
                      aria-label={`Eliminar invitado ${g.name}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#c82848] hover:bg-[#fff1f4]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
