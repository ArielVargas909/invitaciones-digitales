import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Users,
  BarChart3,
  Globe,
  EyeOff,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  QrCode,
} from 'lucide-react';
import { addFreeEdits, deleteInvitation, listMyInvitations, setClientCanCustomize, setInvitationStatus } from '../lib/panelApi';
import { EXTRA_EDIT_PRICE_BS, formatPriceBs } from '../landing-options/shared/pricing';
import TemplatePreview from '../landing-options/shared/TemplatePreview';
import { callAdmin } from './adminApi';

export default function InvitationsList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  // Nombre de cada cliente (solo para mostrar de quién es cada invitación; si falla, no se muestra)
  const [clientNames, setClientNames] = useState({});
  const [clientIds, setClientIds] = useState(() => new Set());

  const handleToggleCustomize = async (inv) => {
    setBusyId(inv.id);
    setError('');
    try {
      const updated = await setClientCanCustomize(inv.id, !inv.client_can_customize);
      setItems((prev) => prev.map((it) => (it.id === inv.id ? { ...it, client_can_customize: updated.client_can_customize } : it)));
    } catch (err) {
      setError(
        /client_can_customize/.test(err?.message || '')
          ? 'Falta ejecutar en Supabase el SQL del permiso para personalizar (archivo 20261216000100_client_can_customize.sql).'
          : 'No pudimos cambiar el permiso. Intenta de nuevo.'
      );
    } finally {
      setBusyId(null);
    }
  };

  // Edición extra pagada por el cliente: se le habilita 1 edición más
  const handleGrantEdit = async (inv) => {
    if (!window.confirm(`¿El cliente ya pagó la edición extra (${formatPriceBs(EXTRA_EDIT_PRICE_BS)})? Se le habilitará 1 edición más.`)) return;
    setBusyId(inv.id);
    setError('');
    try {
      const updated = await addFreeEdits(inv.id, inv.free_edits, 1);
      setItems((prev) => prev.map((it) => (it.id === inv.id ? { ...it, free_edits: updated.free_edits } : it)));
    } catch {
      setError('No se pudo habilitar la edición. Revisa que ejecutaste el SQL 20261218000100_client_builds_invitation.sql.');
    } finally {
      setBusyId(null);
    }
  };

  useEffect(() => {
    let active = true;
    callAdmin('/api/admin-clients')
      .then(({ clients }) => {
        if (!active) return;
        const names = {};
        for (const c of clients || []) names[c.id] = c.is_self ? 'Tuya (sin cliente)' : c.full_name || c.whatsapp || c.email || 'Cliente';
        setClientNames(names);
        setClientIds(new Set((clients || []).filter((c) => !c.is_admin).map((c) => c.id)));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const data = await listMyInvitations();
      setItems(data);
    } catch (err) {
      setError(err?.message || 'No pudimos cargar tus invitaciones.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleTogglePublish = async (inv) => {
    const nextStatus = inv.status === 'published' ? 'draft' : 'published';
    setBusyId(inv.id);
    setError('');
    try {
      const updated = await setInvitationStatus(inv.id, nextStatus);
      setItems((prev) => prev.map((it) => (it.id === inv.id ? { ...it, status: updated.status } : it)));
    } catch (err) {
      setError(
        err?.message === 'payment_required_to_publish'
          ? 'Para publicar tu invitación primero debes completar y aprobar el pago por QR.'
          : err?.message || 'No pudimos actualizar el estado.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (inv) => {
    if (!window.confirm(`¿Eliminar "${inv.content?.name || inv.slug}"? Se perderán sus invitados y confirmaciones.`)) {
      return;
    }
    setBusyId(inv.id);
    try {
      await deleteInvitation(inv.id);
      setItems((prev) => prev.filter((it) => it.id !== inv.id));
    } catch (err) {
      setError(err?.message || 'No pudimos eliminar la invitación.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyUrl = async (inv) => {
    const url = `${window.location.origin}/i/${inv.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(inv.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt('Copia el enlace de tu invitación:', url);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold">Mis invitaciones</h1>
          <p className="text-sm text-[#5d5470]">
            Las invitaciones de todos tus clientes: créalas, edítalas, publícalas y revisa quién confirmó.
          </p>
        </div>

        <Link
          to="/panel/nueva"
          className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-5 py-2.5 text-xs font-extrabold text-white shadow-[4px_4px_0_#1b1230]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nueva invitación</span>
        </Link>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-3.5 text-xs font-bold text-[#c82848]">
          {error}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm font-semibold text-[#5d5470]">
          Cargando invitaciones...
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-8 text-center shadow-[6px_6px_0_#1b1230]">
          <h2 className="font-serif text-xl font-extrabold">Aún no tienes invitaciones</h2>
          <p className="mt-2 text-sm text-[#5d5470]">
            Usa el asistente de 4 pasos para elegir plantilla, cargar datos, subir fotos y publicar tu primer evento.
          </p>
          <Link
            to="/panel/nueva"
            className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-5 py-2.5 text-xs font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Crear mi primera invitación</span>
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((inv) => {
            const isPublished = inv.status === 'published';
            const title = inv.content?.name || inv.slug;
            return (
              <article
                key={inv.id}
                className="flex flex-col overflow-hidden rounded-3xl border-2 border-[#1b1230] bg-white shadow-[6px_6px_0_#1b1230]"
              >
                <div className="relative h-40 border-b-2 border-[#1b1230] overflow-hidden">
                  <TemplatePreview scene={inv.theme_slug} />
                  <span
                    className={`absolute left-3 top-3 z-10 rounded-full border-2 border-[#1b1230] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                      isPublished ? 'bg-[#25d366] text-[#1b1230]' : 'bg-[#ffc93c] text-[#1b1230]'
                    }`}
                  >
                    {isPublished ? 'Publicada' : inv.is_paid ? 'Borrador · Pagada' : 'Borrador · Sin pago'}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 space-y-4">
                  <div>
                    <h2 className="font-serif text-lg font-extrabold leading-snug">{title}</h2>
                    {clientNames[inv.organizer_id] && (
                      <p className="mt-0.5 text-xs font-bold text-[#6742f5] truncate">Cliente: {clientNames[inv.organizer_id]}</p>
                    )}
                    <p className="mt-1 text-xs font-mono text-[#5d5470] truncate">/i/{inv.slug}</p>
                    {inv.content?.exclusiveDesign && (
                      <p className="mt-1 inline-block rounded-full border border-[#c82848] bg-[#fff1f3] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#c82848]">
                        Exclusivo · precio superior
                      </p>
                    )}
                    {inv.is_paid && (
                      <p className="mt-1 text-[11px] font-semibold text-[#09726a]">
                        Cupo: {inv.max_guests} inv.
                        {inv.expires_at ? ` · Vigente hasta ${new Date(inv.expires_at).toLocaleDateString('es-BO')}` : ''}
                      </p>
                    )}
                    {inv.status === 'published' && typeof inv.free_edits === 'number' && (
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#5d5470]">
                        <span>
                          Ediciones del cliente: {inv.edits_used || 0} de {inv.free_edits}
                        </span>
                        <button
                          type="button"
                          disabled={busyId === inv.id}
                          onClick={() => handleGrantEdit(inv)}
                          className="rounded-full border border-[#6742f5] px-2 py-0.5 text-[11px] font-extrabold text-[#6742f5]"
                        >
                          +1 edición (pagada)
                        </button>
                      </p>
                    )}
                  </div>

                  {clientIds.has(inv.organizer_id) && (
                    <label className="flex min-h-11 items-center gap-2.5 rounded-xl bg-[#f6f3ff] px-3 text-xs font-bold text-[#1b1230]">
                      <input
                        type="checkbox"
                        checked={Boolean(inv.client_can_customize)}
                        disabled={busyId === inv.id}
                        onChange={() => handleToggleCustomize(inv)}
                        className="h-5 w-5 accent-[#6742f5]"
                      />
                      Permitir que el cliente personalice (tipo de letra)
                    </label>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/panel/editar/${inv.id}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-white px-3 py-2 text-xs font-extrabold text-[#1b1230]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Editar</span>
                    </Link>

                    {inv.is_paid ? (
                      <button
                        type="button"
                        disabled={busyId === inv.id}
                        onClick={() => handleTogglePublish(inv)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#1b1230] px-3 py-2 text-xs font-extrabold ${
                          isPublished
                            ? 'bg-[#fff1f4] text-[#c82848]'
                            : 'bg-[#6742f5] text-white'
                        }`}
                      >
                        {isPublished ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Despublicar</span>
                          </>
                        ) : (
                          <>
                            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Publicar</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <Link
                        to={`/panel/invitacion/${inv.id}/pago`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-3 py-2 text-xs font-extrabold text-[#1b1230]"
                      >
                        <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pagar QR</span>
                      </Link>
                    )}

                    <Link
                      to={`/panel/invitacion/${inv.id}/invitados`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#efe9ff] px-3 py-2 text-xs font-extrabold text-[#6742f5]"
                    >
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Invitados</span>
                    </Link>

                    <Link
                      to={`/panel/invitacion/${inv.id}/rsvp`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3 py-2 text-xs font-extrabold text-[#1b1230]"
                    >
                      <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Confirmaciones</span>
                    </Link>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#1b1230]/15 pt-3">
                    {isPublished ? (
                      <div className="flex items-center gap-2">
                        <a
                          href={`/i/${inv.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#6742f5] underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Abrir</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(inv)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1b1230]"
                        >
                          {copiedId === inv.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#09726a]" aria-hidden="true" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copiar link</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#5d5470]">
                        Publica para compartir
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(inv)}
                      disabled={busyId === inv.id}
                      aria-label={`Eliminar ${title}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#c82848] hover:bg-[#fff1f4]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
