import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircle } from 'lucide-react';
import { getMyInvitation, updateInvitation } from '../lib/panelApi';
import { mergeThemeWithInvitation, parseInvitationContent } from '../lib/invitationContent';
import { getTheme, PACK_THEMES } from '../themes-pack/registry';
import { EDITABLE_EXCLUSIVE_IDS, PREVIEW_MESSAGE } from '../themes/themeContent';
import { whatsappUrl } from '../landing-options/shared/contact';
import FontPicker from './FontPicker';
import PreviewBoundary from './PreviewBoundary';

const InvitationEngine = lazy(() => import('../themes-pack/engine/InvitationEngine'));

const BTN = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border-2 border-[#1b1230] px-4 py-2.5 text-sm font-extrabold';

/**
 * "Personalizar" para el cliente (o el administrador): elegir el tipo de letra de su invitación
 * con vista previa en vivo. Solo se puede si el administrador activó el permiso en esa invitación
 * (la base de datos también lo exige).
 */
export default function CustomizeFont({ isAdmin = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [inv, setInv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fontId, setFontId] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    getMyInvitation(id)
      .then((data) => {
        if (!active) return;
        if (!data) setError('No encontramos esta invitación.');
        else {
          setInv(data);
          setFontId(data.content?.style?.font || '');
        }
      })
      .catch(() => active && setError('No pudimos cargar tu invitación. Revisa tu conexión e intenta de nuevo.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  // Contenido con la letra elegida (validado como se guardará)
  const content = useMemo(() => {
    if (!inv) return null;
    const { style: _old, ...rest } = inv.content || {};
    const parsed = parseInvitationContent({ ...rest, ...(fontId ? { style: { font: fontId } } : {}) });
    return parsed.ok ? parsed.data : null;
  }, [inv, fontId]);

  const exclusiveId = content?.exclusiveDesign && EDITABLE_EXCLUSIVE_IDS.has(content.exclusiveDesign) ? content.exclusiveDesign : null;
  const theme = useMemo(
    () => (inv && content && !exclusiveId ? mergeThemeWithInvitation(getTheme(inv.theme_slug) || PACK_THEMES[0], content) : null),
    [inv, content, exclusiveId]
  );

  // Vista previa de diseños exclusivos: iframe que recibe los datos por postMessage
  const frameRef = useRef(null);
  const messageRef = useRef(null);
  messageRef.current = exclusiveId ? { type: PREVIEW_MESSAGE, designId: exclusiveId, content, watermark: false } : null;
  useEffect(() => {
    const send = () => {
      const frame = frameRef.current?.contentWindow;
      if (frame && messageRef.current) frame.postMessage(messageRef.current, window.location.origin);
    };
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.type === `${PREVIEW_MESSAGE}-ready`) send();
    };
    window.addEventListener('message', onMessage);
    send();
    return () => window.removeEventListener('message', onMessage);
  }, [exclusiveId, content]);

  const save = async () => {
    if (!content) return;
    setSaving(true);
    setError('');
    try {
      const updated = await updateInvitation(id, { content });
      setInv(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(
        /customize_not_allowed/.test(err?.message || '')
          ? 'Esta opción no está activada para tu invitación. Pídela por WhatsApp.'
          : 'No pudimos guardar el cambio. Revisa tu conexión e intenta de nuevo.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p role="status" className="text-base font-semibold text-[#5d5470]">
        Cargando tu invitación…
      </p>
    );
  }

  const allowed = isAdmin || inv?.client_can_customize;
  const name = inv?.content?.name || 'tu invitación';
  const changed = (inv?.content?.style?.font || '') !== fontId;

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <button type="button" onClick={() => navigate('/panel')} className={`${BTN} bg-white text-[#1b1230]`}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver
      </button>

      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold">Personalizar el tipo de letra</h1>
        <p className="mt-1 text-base text-[#5d5470]">Elige cómo se ven los títulos y textos de {name}. Los colores son los del diseño.</p>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-3.5 text-sm font-bold text-[#c82848]">
          {error}
        </p>
      )}

      {inv && !allowed && (
        <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-6 text-center shadow-[6px_6px_0_#1b1230]">
          <p className="text-base">Esta opción todavía no está activada para tu invitación.</p>
          <a
            href={whatsappUrl(`Hola, quiero cambiar el tipo de letra de mi invitación "${name}".`)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BTN} mt-4 bg-[#25d366] text-[#1b1230]`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            Pedirla por WhatsApp
          </a>
        </div>
      )}

      {inv && allowed && !content && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-3.5 text-sm font-bold text-[#c82848]">
          No pudimos leer los datos de tu invitación. Escríbenos por WhatsApp y lo revisamos.
        </p>
      )}

      {inv && allowed && content && (
        <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
          <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-[32px] border-4 border-[#1b1230] bg-black shadow-[8px_8px_0_#6742f5]">
            <div style={{ transform: 'translateZ(0)' }} className="relative h-[600px] w-full overflow-hidden">
              <PreviewBoundary resetKey={`${inv.theme_slug}:${exclusiveId || ''}`}>
                <Suspense fallback={<div className="flex h-full items-center justify-center text-xs text-white">Cargando vista previa…</div>}>
                  {exclusiveId ? (
                    <iframe ref={frameRef} key={exclusiveId} src="/vista-previa" title="Vista previa de tu invitación" className="h-full w-full border-0 bg-black" />
                  ) : (
                    <InvitationEngine key={inv.theme_slug} theme={theme} />
                  )}
                </Suspense>
              </PreviewBoundary>
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230]">
            <FontPicker value={fontId} onChange={setFontId} disabled={saving} />
            <button type="button" onClick={save} disabled={saving || !changed} className={`${BTN} w-full bg-[#6742f5] text-white disabled:opacity-50`}>
              <Check className="h-5 w-5" aria-hidden="true" />
              {saving ? 'Guardando…' : saved ? '¡Guardado!' : 'Guardar cambios'}
            </button>
            {saved && (
              <p role="status" className="text-center text-sm font-bold text-[#09726a]">
                Listo: tu invitación ya se ve con la letra nueva.
              </p>
            )}
            <Link to="/panel" className="block text-center text-sm font-bold text-[#6742f5] underline">
              Volver a mi invitación
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
