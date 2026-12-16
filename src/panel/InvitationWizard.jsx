import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Check,
  Globe,
  ImagePlus,
  Music,
  QrCode,
  Save,
  Trash2,
} from 'lucide-react';
import { getTheme, PACK_THEMES, ACTIVE_THEMES } from '../themes-pack/registry';
import { CATEGORIES, TEMPLATES, inGroup } from '../landing-options/shared/templates';
import {
  EXTRA_EDIT_PRICE_BS,
  FREE_EDITS_AFTER_PUBLISH,
  PRICING_PACKAGES,
  formatPriceBs,
  planName,
} from '../landing-options/shared/pricing';
import { clientPlanOf, isAbovePlan, planPriceBs, templatePlanFor } from '../lib/plans';
import { whatsappUrl } from '../landing-options/shared/contact';
import TemplatePreview from '../landing-options/shared/TemplatePreview';
import { createInvitation, getMyInvitation, updateInvitation } from '../lib/panelApi';
import { callAdmin } from './adminApi';
import { mergeThemeWithInvitation, parseInvitationContent } from '../lib/invitationContent';
import {
  getMaxExtraSections,
  getMaxPhotosLimit,
  MAX_PHOTOS_INTERACTIVA,
  MAX_PHOTOS_PREMIUM,
  uploadInvitationAudio,
  uploadInvitationImage,
} from '../lib/mediaUpload';
import { slugify } from '../lib/panelCsv';
import { validateWhatsappPhone } from '../lib/rsvp';
import DateTimeField from './DateTimeField';
import Fold from './Fold';
import PreviewBoundary from './PreviewBoundary';
import FontPicker from './FontPicker';
import TimelineEditor, { firstRowWithoutName, newTimelineRow, timelineFromRows } from './TimelineEditor';
import PeopleEditor, { countPeoplePhotos, groupToState, personWithoutName, stateToGroup } from './PeopleEditor';
import { MAX_PEOPLE_PHOTOS } from '../lib/invitationContent';
import ExtraSectionsEditor, { countExtraPhotos, extraSectionsFromRows, firstExtraProblem, newExtraRow } from './ExtraSectionsEditor';
import { EDITABLE_EXCLUSIVE_IDS, PREVIEW_MESSAGE } from '../themes/themeContent';

const FIELD = 'w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm';
const LABEL = 'block text-xs font-extrabold mb-1';

/** Campo de texto con su etiqueta (para los bloques opcionales del Paso 2). */
function TextField({ id, label, value, onChange, placeholder, maxLength = 240, type = 'text' }) {
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={FIELD}
      />
    </div>
  );
}

const InvitationEngine = lazy(() => import('../themes-pack/engine/InvitationEngine'));

const WIZARD_STEPS = [
  { num: 1, label: 'Plantilla' },
  { num: 2, label: 'Datos del evento' },
  { num: 3, label: 'Fotos y música' },
  { num: 4, label: 'Vista previa' },
];

function toDatetimeLocal(iso) {
  if (!iso) return '2027-06-19T18:30';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '2027-06-19T18:30';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const EXCLUSIVE_PRICE_LABEL = planPriceBs('exclusivo')
  ? formatPriceBs(planPriceBs('exclusivo'), { prefixDesde: true })
  : 'Precio superior a los paquetes';

/** Tema del motor que se usa para la vista previa y la invitación publicada de un diseño exclusivo. */
function engineSlugForExclusive(template) {
  const sameCategory = ACTIVE_THEMES.find((t) => t.category === template?.category);
  return (sameCategory || ACTIVE_THEMES[0] || PACK_THEMES[0]).slug;
}

function formatKb(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Ventana flotante de "cuesta más": precio en rojo y continuar / volver. */
function PriceDialog({ title, text, price, note, confirmLabel, cancelLabel, onConfirm, onCancel, busy = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1b1230]/60 p-4 sm:items-center" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="price-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-3xl border-2 border-[#1b1230] bg-white p-6 shadow-[6px_6px_0_#1b1230]"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-6 w-6 text-[#c82848]" aria-hidden="true" />
          <h2 id="price-dialog-title" className="font-serif text-xl font-extrabold">
            {title}
          </h2>
        </div>
        <p className="text-base text-[#1b1230]">{text}</p>
        <div className="rounded-2xl border-2 border-[#c82848] bg-[#fff1f3] p-4 text-center">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#5d5470]">Precio de este diseño</p>
          <p className="mt-1 font-serif text-3xl font-extrabold text-[#c82848]">{price}</p>
        </div>
        <p className="text-sm text-[#5d5470]">{note}</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="min-h-11 rounded-full border-2 border-[#1b1230] bg-white px-5 py-2.5 text-sm font-extrabold text-[#1b1230]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="min-h-11 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-5 py-2.5 text-sm font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230] disabled:opacity-60"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Precio de un plan para mostrar ("Bs 120" o "desde Bs 250" en exclusivos). */
const priceLabel = (plan) => (plan === 'exclusivo' ? EXCLUSIVE_PRICE_LABEL : formatPriceBs(planPriceBs(plan)));

/** Mensajes claros para los errores del servidor al guardar. */
const SAVE_ERRORS = {
  edit_limit_reached: `Ya usaste tus ${FREE_EDITS_AFTER_PUBLISH} ediciones gratis. Pide una edición extra por WhatsApp y te la habilitamos.`,
  slug_locked_after_publish: 'El enlace de una invitación ya publicada no se puede cambiar (tus invitados ya lo tienen).',
  customize_not_allowed: 'Falta ejecutar en Supabase el archivo 20261218000100_client_builds_invitation.sql para que puedas editar tu invitación.',
  edit_fields_restricted: 'No se pudo guardar. Recarga la página e intenta de nuevo.',
};

/**
 * Asistente para crear o editar una invitación.
 * - Administrador: elige el cliente dueño y puede publicar.
 * - Cliente (diagrama de actividades): elige su diseño (los de precio superior a su plan salen en rojo
 *   con aviso), llena sus datos, guarda y pide el pago. Después de publicada tiene ediciones gratis limitadas.
 */
export default function InvitationWizard({ user, isAdmin = true, profile = null }) {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(isEdit);
  // Cliente dueño de la invitación: la verá en su panel. Por defecto, la cuenta del administrador
  const [ownerId, setOwnerId] = useState(user?.id || '');
  const [savedOwnerId, setSavedOwnerId] = useState('');
  const [clients, setClients] = useState([]);
  const [clientsError, setClientsError] = useState('');
  // Familia y Padrinos (personas con foto opcional en marco)
  const [familyState, setFamilyState] = useState(() => groupToState(null));
  const [sponsorsState, setSponsorsState] = useState(() => groupToState(null));
  // Tipo de letra elegido ('' = el del diseño)
  const [fontId, setFontId] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [editsUsed, setEditsUsed] = useState(0);
  const [freeEdits, setFreeEdits] = useState(FREE_EDITS_AFTER_PUBLISH);
  // Plan del diseño con el que se pagó (para no dejar pasar a uno más caro sin pagar la diferencia)
  const [paidTemplatePlan, setPaidTemplatePlan] = useState('basica');
  const myPlan = clientPlanOf(profile);
  const [maxGuests, setMaxGuests] = useState(
    () => PRICING_PACKAGES.find((p) => p.id === (isAdmin ? 'interactiva' : myPlan))?.defaultMaxGuests ?? 100
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Carpeta estable en Storage antes de guardar la fila en BD
  const uploadFolderRef = useRef(id || `draft-${Date.now()}`);

  // Paso 1: plantilla
  const [themeSlug, setThemeSlug] = useState(ACTIVE_THEMES[0]?.slug || 'boda-rustica');
  const [templateCategory, setTemplateCategory] = useState('todos');
  const [templateSearch, setTemplateSearch] = useState('');
  // Diseño exclusivo elegido (id del catálogo) o null si es una plantilla normal del motor
  const [exclusiveId, setExclusiveId] = useState(null);
  // Ventana de "este diseño cuesta más": guarda la acción pendiente ('draft' | 'publish' | 'checkout')
  const [priceConfirm, setPriceConfirm] = useState(null);
  // Ventana al ELEGIR un diseño más caro que el plan: { kind: 'theme' | 'exclusive', t }
  const [pickConfirm, setPickConfirm] = useState(null);
  const [notice, setNotice] = useState('');

  // Paso 2: datos del evento
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [kicker, setKicker] = useState('Nos casamos');
  const [name, setName] = useState('');
  const [sub, setSub] = useState('');
  const [dateLocal, setDateLocal] = useState('2027-06-19T18:30');
  const [message, setMessage] = useState('');
  const [locName, setLocName] = useState('');
  const [locAddress, setLocAddress] = useState('');
  const [locTime, setLocTime] = useState('18:30 hrs');
  const [locMapsUrl, setLocMapsUrl] = useState('');
  const [dress, setDress] = useState('');
  // Indicaciones y protocolo (opcionales)
  const [rulesText, setRulesText] = useState('');
  const [gifts, setGifts] = useState('');
  const [parking, setParking] = useState('');
  const [hashtag, setHashtag] = useState('');
  const [wifi, setWifi] = useState('');
  // Segundo lugar (fiesta o recepción)
  const [loc2Name, setLoc2Name] = useState('');
  const [loc2Address, setLoc2Address] = useState('');
  const [loc2Time, setLoc2Time] = useState('');
  const [loc2MapsUrl, setLoc2MapsUrl] = useState('');
  // Institución y promoción (solo graduaciones)
  const [age, setAge] = useState('');
  const [school, setSchool] = useState('');
  const [promo, setPromo] = useState('');
  // Cronograma opcional: filas del editor (vacío = la sección no aparece en la invitación)
  const [timelineRows, setTimelineRows] = useState([]);
  // Secciones extra que agrega el cliente (texto, lista de nombres o fotos), con tope según el paquete
  const [extraRows, setExtraRows] = useState([]);
  const [hostWhatsapp, setHostWhatsapp] = useState('');
  const [rsvpMode, setRsvpMode] = useState('saved');

  // Paso 3: fotos y música (Storage)
  const [gallery, setGallery] = useState([]);
  const [musicUrl, setMusicUrl] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadInfo, setUploadInfo] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [musicLink, setMusicLink] = useState('');
  const photoInputRef = useRef(null);
  const audioInputRef = useRef(null);

  // Lista de clientes para elegir a quién pertenece la invitación (solo administrador)
  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    callAdmin('/api/admin-clients')
      .then(({ clients: list }) => {
        if (active) setClients((list || []).filter((c) => !c.is_admin));
      })
      .catch(() => {
        if (active) setClientsError('No pudimos cargar la lista de clientes. Recarga la página para intentarlo de nuevo.');
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  // Cargar datos si estamos editando
  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;
    setLoading(true);
    getMyInvitation(id)
      .then((inv) => {
        if (!active) return;
        if (!inv) {
          setError('No encontramos esta invitación o no tienes permiso.');
          return;
        }
        uploadFolderRef.current = inv.id;
        if (inv.organizer_id) {
          setOwnerId(inv.organizer_id);
          setSavedOwnerId(inv.organizer_id);
        }
        setIsPaid(Boolean(inv.is_paid));
        setIsPublished(inv.status === 'published');
        if (typeof inv.edits_used === 'number') setEditsUsed(inv.edits_used);
        if (typeof inv.free_edits === 'number') setFreeEdits(inv.free_edits);
        if (inv.is_paid) setPaidTemplatePlan(templatePlanFor(inv.theme_slug, inv.content?.exclusiveDesign));
        if (typeof inv.max_guests === 'number') setMaxGuests(inv.max_guests);
        setThemeSlug(inv.theme_slug);
        const savedExclusive = inv.content?.exclusiveDesign;
        setExclusiveId(TEMPLATES.some((t) => t.exclusive && t.id === savedExclusive) ? savedExclusive : null);
        setSlug(inv.slug);
        setSlugTouched(true);
        const c = inv.content || {};
        setKicker(c.kicker || '');
        setName(c.name || '');
        setSub(c.sub || '');
        if (c.date) setDateLocal(toDatetimeLocal(c.date));
        setMessage(c.message || '');
        const firstLoc = c.locations?.[0];
        if (firstLoc) {
          setLocName(firstLoc.name || '');
          setLocAddress(firstLoc.address || '');
          setLocTime(firstLoc.time || '');
          setLocMapsUrl(firstLoc.mapsUrl || '');
        }
        setDress(c.logistics?.dress || '');
        setRulesText((c.logistics?.rules || []).join('\n'));
        setGifts(c.logistics?.gifts || '');
        setParking(c.logistics?.parking || '');
        setHashtag(c.logistics?.hashtag || '');
        setWifi(c.logistics?.wifi || '');
        const secondLoc = c.locations?.[1];
        if (secondLoc) {
          setLoc2Name(secondLoc.name || '');
          setLoc2Address(secondLoc.address || '');
          setLoc2Time(secondLoc.time || '');
          setLoc2MapsUrl(secondLoc.mapsUrl || '');
        }
        setFontId(c.style?.font || '');
        setFamilyState(groupToState(c.family));
        setSponsorsState(groupToState(c.sponsors));
        setAge(c.age ? String(c.age) : '');
        setSchool(c.institution?.school || '');
        setPromo(c.institution?.promo || '');
        setTimelineRows(Array.isArray(c.timeline) ? c.timeline.map((item) => newTimelineRow(item)) : []);
        setExtraRows(Array.isArray(c.extraSections) ? c.extraSections.map((section) => newExtraRow(section)) : []);
        setHostWhatsapp(c.rsvp?.whatsapp || '');
        setRsvpMode(c.rsvp?.mode === 'whatsapp' ? 'whatsapp' : 'saved');
        setGallery(Array.isArray(c.gallery) ? c.gallery : []);
        setMusicUrl(c.musicUrl || '');
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Error al cargar la invitación.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const baseTheme = useMemo(() => getTheme(themeSlug) || PACK_THEMES[0], [themeSlug]);
  const isGraduation = baseTheme.category === 'graduacion';
  const isBirthday = ['cumpleanos', 'infantil', 'tematica'].includes(baseTheme.category);

  const filteredThemes = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    // Los temas retirados solo se muestran si la invitación que se edita ya usa uno
    return PACK_THEMES.filter((t) => {
      if (t.retired && t.slug !== themeSlug) return false;
      const catOk = inGroup(t, templateCategory);
      const searchOk = !q || t.title.toLowerCase().includes(q) || t.slug.includes(q);
      return catOk && searchOk;
    });
  }, [templateCategory, templateSearch, themeSlug]);

  // Diseños exclusivos del catálogo: se pueden elegir y editar (src/themes/ExclusiveInvitation.jsx),
  // pero tienen un precio superior a los paquetes. theme_slug guarda un tema del motor parecido como respaldo.
  const exclusiveTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (!t.exclusive) return false;
      // Exclusivos retirados: solo si la invitación que se edita ya usa uno
      if (t.retired && t.id !== exclusiveId) return false;
      const catOk = inGroup(t, templateCategory);
      const searchOk = !q || t.title.toLowerCase().includes(q) || t.id.includes(q);
      return catOk && searchOk;
    });
  }, [templateCategory, templateSearch, exclusiveId]);

  // Plan del dueño de la invitación: el del cliente que entra, o (administrador) el del cliente elegido
  const ownerPlan = isAdmin ? clients.find((c) => c.id === ownerId)?.plan_id || 'premium' : myPlan;
  const currentTemplatePlan = templatePlanFor(themeSlug, exclusiveId);
  const aboveOwnerPlan = isAbovePlan(currentTemplatePlan, ownerPlan);
  // Ya pagada: el cliente no puede pasar a un diseño más caro que lo que pagó (eso se coordina por WhatsApp)
  const paidLevelPlan = planPriceBs(paidTemplatePlan) > planPriceBs(ownerPlan) ? paidTemplatePlan : ownerPlan;
  const lockedByPayment = (plan) => !isAdmin && isPaid && isAbovePlan(plan, paidLevelPlan);
  const editsLeft = Math.max(0, freeEdits - editsUsed);
  const outOfEdits = !isAdmin && isPublished && editsLeft <= 0;

  /** Elegir un diseño: si cuesta más que el plan, primero se avisa (ventana con su precio). */
  const pickTemplate = (kind, t, { confirmed = false } = {}) => {
    setNotice('');
    const plan = kind === 'exclusive' ? 'exclusivo' : t.plan || 'basica';
    if (lockedByPayment(plan)) {
      setNotice(`"${t.title}" cuesta más de lo que pagaste. Si lo quieres, escríbenos por WhatsApp y te ayudamos con la diferencia.`);
      return;
    }
    if (!confirmed && isAbovePlan(plan, ownerPlan)) {
      setPickConfirm({ kind, t, plan });
      return;
    }
    setPickConfirm(null);
    if (kind === 'exclusive') {
      setExclusiveId(t.id);
      setThemeSlug(engineSlugForExclusive(t));
    } else {
      setExclusiveId(null);
      setThemeSlug(t.slug);
    }
  };

  const buildContentPayload = () => {
    const payload = {};
    if (kicker.trim()) payload.kicker = kicker.trim();
    if (name.trim()) payload.name = name.trim();
    if (sub.trim()) payload.sub = sub.trim();
    if (dateLocal) {
      const parsedDate = new Date(dateLocal);
      if (!Number.isNaN(parsedDate.getTime())) {
        payload.date = parsedDate.toISOString();
      }
    }
    if (message.trim()) payload.message = message.trim();
    if (locName.trim()) {
      const loc = {
        name: locName.trim(),
        address: locAddress.trim(),
        time: locTime.trim(),
      };
      if (locMapsUrl.trim()) loc.mapsUrl = locMapsUrl.trim();
      payload.locations = [loc];
    }
    if (loc2Name.trim()) {
      const loc2 = { name: loc2Name.trim(), address: loc2Address.trim(), time: loc2Time.trim() };
      if (loc2MapsUrl.trim()) loc2.mapsUrl = loc2MapsUrl.trim();
      payload.locations = [...(payload.locations || []), loc2];
    }
    // Vestimenta, indicaciones y protocolo: solo lo que el cliente llenó
    const rules = rulesText
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean);
    const logistics = {
      ...(dress.trim() ? { dress: dress.trim() } : {}),
      ...(rules.length ? { rules } : {}),
      ...(gifts.trim() ? { gifts: gifts.trim() } : {}),
      ...(parking.trim() ? { parking: parking.trim() } : {}),
      ...(hashtag.trim() ? { hashtag: hashtag.trim() } : {}),
      ...(wifi.trim() ? { wifi: wifi.trim() } : {}),
    };
    if (Object.keys(logistics).length) {
      payload.logistics = logistics;
    }
    const ageNum = Number.parseInt(age, 10);
    if (isBirthday && ageNum >= 1 && ageNum <= 120) payload.age = ageNum;
    if (isGraduation && (school.trim() || promo.trim())) {
      payload.institution = {
        ...(school.trim() ? { school: school.trim() } : {}),
        ...(promo.trim() ? { promo: promo.trim() } : {}),
      };
    }
    const family = stateToGroup(familyState);
    if (family) payload.family = family;
    const sponsors = stateToGroup(sponsorsState);
    if (sponsors) payload.sponsors = sponsors;
    const timeline = timelineFromRows(timelineRows);
    if (timeline.length > 0) {
      payload.timeline = timeline;
    }
    if (hostWhatsapp.trim()) {
      const check = validateWhatsappPhone(hostWhatsapp);
      if (!check.ok) {
        throw new Error(`Teléfono de WhatsApp inválido: ${check.error}`);
      }
      payload.rsvp = { whatsapp: check.normalized };
    }
    if (rsvpMode === 'whatsapp') {
      if (!hostWhatsapp.trim()) {
        throw new Error('Para confirmar por WhatsApp escribe tu número de WhatsApp.');
      }
      payload.rsvp = { ...payload.rsvp, mode: 'whatsapp' };
    }
    const extraSections = extraSectionsFromRows(extraRows);
    if (extraSections.length > 0) {
      payload.extraSections = extraSections;
    }
    if (gallery.length > 0) {
      payload.gallery = gallery;
    }
    if (musicUrl.trim()) {
      payload.musicUrl = musicUrl.trim();
    }
    if (exclusiveId) {
      payload.exclusiveDesign = exclusiveId;
    }
    if (fontId) {
      payload.style = { font: fontId };
    }
    return payload;
  };

  // Contenido validado tal como se guardará (sirve para la vista previa del motor y de los diseños exclusivos)
  const previewContent = useMemo(() => {
    try {
      const parsed = parseInvitationContent(buildContentPayload());
      return parsed.ok ? parsed.data : {};
    } catch {
      return {};
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kicker, name, sub, dateLocal, message, locName, locAddress, locTime, locMapsUrl, dress, rulesText, gifts, parking, hashtag, wifi, loc2Name, loc2Address, loc2Time, loc2MapsUrl, school, promo, isGraduation, age, isBirthday, familyState, sponsorsState, timelineRows, extraRows, hostWhatsapp, rsvpMode, gallery, musicUrl, exclusiveId, fontId]);

  const previewTheme = useMemo(() => mergeThemeWithInvitation(baseTheme, previewContent), [baseTheme, previewContent]);

  const handleNameChange = (val) => {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const maxPhotos = getMaxPhotosLimit({ maxGuests });
  const maxExtraSections = getMaxExtraSections({ maxGuests });
  // Las fotos de las secciones extra cuentan dentro del mismo tope de fotos del paquete
  const usedPhotos = gallery.length + countExtraPhotos(extraRows);

  // Fotos de Familia y Padrinos: tope propio, no descuentan de la galería
  const peoplePhotosLeft = Math.max(0, MAX_PEOPLE_PHOTOS - countPeoplePhotos(familyState, sponsorsState));
  const uploadPersonPhoto = async (file) => {
    if (!user?.id) throw new Error('Tu sesión expiró. Cierra sesión, vuelve a entrar e intenta de nuevo.');
    setUploadingMedia(true);
    try {
      const res = await uploadInvitationImage(user.id, uploadFolderRef.current, file);
      return res.publicUrl;
    } finally {
      setUploadingMedia(false);
    }
  };

  // Sube fotos de una sección extra (mismo proceso y carpeta que la galería)
  const uploadSectionPhotos = async (files, slotsLeft) => {
    if (!user?.id) throw new Error('Tu sesión expiró. Cierra sesión, vuelve a entrar e intenta de nuevo.');
    const urls = [];
    const failures = [];
    setUploadingMedia(true);
    try {
      for (const file of files.slice(0, Math.max(0, slotsLeft))) {
        try {
          const res = await uploadInvitationImage(user.id, uploadFolderRef.current, file);
          urls.push(res.publicUrl);
        } catch (err) {
          failures.push(`${file.name}: ${err?.message || 'no se pudo subir'}`);
        }
      }
    } finally {
      setUploadingMedia(false);
    }
    return { urls, failures, skipped: Math.max(0, files.length - Math.max(0, slotsLeft)) };
  };

  // Abre el selector de archivos del sistema. Si no se puede, explica por qué en vez de no hacer nada.
  const openPicker = (ref, kind) => {
    setMediaError('');
    if (uploadingMedia) {
      setMediaError('Espera a que termine la subida en curso.');
      return;
    }
    if (kind === 'fotos' && usedPhotos >= maxPhotos) {
      setMediaError(`Ya tienes ${maxPhotos} fotos (contando las de tus secciones extra), que es el máximo. Quita una para subir otra.`);
      return;
    }
    if (!user?.id) {
      setMediaError('Tu sesión expiró. Cierra sesión, vuelve a entrar e intenta de nuevo.');
      return;
    }
    ref.current?.click();
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const remainingSlots = maxPhotos - usedPhotos;
    if (remainingSlots <= 0) {
      setMediaError(
        `Alcanzaste el máximo de ${maxPhotos} fotos para esta invitación (${MAX_PHOTOS_INTERACTIVA} en Básica e Interactiva, ${MAX_PHOTOS_PREMIUM} en Premium).`
      );
      return;
    }

    setUploadingMedia(true);
    setMediaError('');
    setUploadInfo('');
    const uploadedUrls = [];
    try {
      let totalOrig = 0;
      let totalComp = 0;
      const failures = [];
      for (const file of files.slice(0, remainingSlots)) {
        try {
          const res = await uploadInvitationImage(user.id, uploadFolderRef.current, file);
          uploadedUrls.push(res.publicUrl);
          totalOrig += res.originalBytes;
          totalComp += res.uploadedBytes;
          // Se muestran apenas suben, sin esperar a las demás
          setGallery((prev) => [...prev, res.publicUrl].slice(0, maxPhotos - countExtraPhotos(extraRows)));
        } catch (err) {
          failures.push(`${file.name}: ${err?.message || 'no se pudo subir'}`);
        }
      }
      const skipped = files.length > remainingSlots ? ` (se omitieron ${files.length - remainingSlots} por el tope de ${maxPhotos})` : '';
      if (uploadedUrls.length) {
        setUploadInfo(`${uploadedUrls.length} foto(s) subida(s) y optimizada(s): ${formatKb(totalOrig)} → ${formatKb(totalComp)}${skipped}`);
      }
      if (failures.length) setMediaError(failures.join(' · '));
    } catch (err) {
      setMediaError(err?.message || 'No pudimos comprimir o subir la imagen.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingMedia(true);
    setMediaError('');
    setUploadInfo('');
    try {
      const res = await uploadInvitationAudio(user.id, uploadFolderRef.current, file);
      setMusicUrl(res.publicUrl);
      setUploadInfo(`Música subida (${formatKb(res.uploadedBytes)})`);
    } catch (err) {
      setMediaError(err?.message || 'No pudimos subir el audio.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleMusicLink = () => {
    const url = musicLink.trim();
    setMediaError('');
    if (!/^https:\/\/\S+$/i.test(url)) {
      setMediaError('Pega un enlace directo que empiece con https:// (por ejemplo, el enlace de descarga de tu MP3).');
      return;
    }
    setMusicUrl(url);
    setMusicLink('');
    setUploadInfo('Enlace de música agregado.');
  };

  const selectedExclusive = exclusiveId ? TEMPLATES.find((t) => t.id === exclusiveId) || null : null;

  // Vista previa de diseños exclusivos: iframe de celular (/vista-previa) que recibe los datos por postMessage
  const previewExclusiveId = selectedExclusive && EDITABLE_EXCLUSIVE_IDS.has(selectedExclusive.id) ? selectedExclusive.id : null;
  const previewFrameRef = useRef(null);
  const previewMessageRef = useRef(null);
  previewMessageRef.current = previewExclusiveId
    ? { type: PREVIEW_MESSAGE, designId: previewExclusiveId, content: previewContent, watermark: !isPaid }
    : null;

  useEffect(() => {
    const send = () => {
      const frame = previewFrameRef.current?.contentWindow;
      if (frame && previewMessageRef.current) frame.postMessage(previewMessageRef.current, window.location.origin);
    };
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== previewFrameRef.current?.contentWindow) return;
      if (e.data?.type === `${PREVIEW_MESSAGE}-ready`) send();
    };
    window.addEventListener('message', onMessage);
    send(); // por si el iframe ya estaba listo y solo cambiaron los datos
    return () => window.removeEventListener('message', onMessage);
  }, [previewExclusiveId, previewContent, isPaid, step]);

  const handleSave = async (action, { priceAccepted = false } = {}) => {
    setError('');
    // Diseño de precio superior al plan: antes de guardar se pide confirmar que cuesta más
    // (el cliente, siempre; el administrador, solo al publicar o pagar)
    if (aboveOwnerPlan && !priceAccepted && (!isAdmin || action !== 'draft')) {
      setPriceConfirm(action);
      return;
    }
    if (outOfEdits) {
      setError(SAVE_ERRORS.edit_limit_reached);
      return;
    }
    setPriceConfirm(null);
    const cleanSlug = slugify(slug || name);
    if (cleanSlug.length < 3) {
      setError('Escribe el enlace de la invitación (al menos 3 letras) en el Paso 2.');
      setStep(2);
      return;
    }

    if (rulesText.split('\n').filter((r) => r.trim()).length > 10) {
      setError('Indicaciones: escribe hasta 10 (una por línea).');
      setStep(2);
      return;
    }
    if (!loc2Name.trim() && (loc2Address.trim() || loc2Time.trim() || loc2MapsUrl.trim())) {
      setError('Segundo lugar: escribe el nombre del lugar o borra sus datos.');
      setStep(2);
      return;
    }
    const rowWithoutName = firstRowWithoutName(timelineRows);
    if (rowWithoutName) {
      setError(`Cronograma: escribe el nombre de la actividad ${rowWithoutName} o bórrala.`);
      setStep(2);
      return;
    }

    for (const [label, state] of [['Familia', familyState], ['Padrinos', sponsorsState]]) {
      const missing = personWithoutName(state);
      if (missing) {
        setError(`${label}: a la persona ${missing} le falta el nombre o la foto. Agrega uno de los dos o quítala.`);
        setStep(2);
        return;
      }
    }

    const extraProblem = firstExtraProblem(extraRows);
    if (extraProblem) {
      setError(extraProblem);
      setStep(2);
      return;
    }
    if (extraRows.length > maxExtraSections) {
      setError(
        `Tu paquete permite hasta ${maxExtraSections} secciones extra y tienes ${extraRows.length}. Borra ${extraRows.length - maxExtraSections} o escríbenos por WhatsApp para cambiar de paquete.`
      );
      setStep(2);
      return;
    }
    if (usedPhotos > maxPhotos) {
      setError(`Tu paquete permite hasta ${maxPhotos} fotos en total y tienes ${usedPhotos}. Quita algunas para guardar.`);
      setStep(3);
      return;
    }

    let contentPayload;
    try {
      contentPayload = buildContentPayload();
    } catch (err) {
      setError(err.message);
      setStep(2);
      return;
    }

    const parsed = parseInvitationContent(contentPayload);
    if (!parsed.ok) {
      setError(`Revisa los datos del evento: ${parsed.error.issues[0]?.message || 'formato inválido'}`);
      setStep(2);
      return;
    }

    const targetStatus = action === 'publish' && isPaid ? 'published' : 'draft';
    // El cliente no cambia el estado: una invitación publicada sigue publicada al guardar cambios
    const statusPatch = isAdmin ? { status: targetStatus } : {};

    setSaving(true);
    try {
      let saved;
      if (isEdit) {
        saved = await updateInvitation(id, {
          ...(isAdmin || !isPublished ? { slug: cleanSlug } : {}),
          theme_slug: themeSlug,
          content: parsed.data,
          ...statusPatch,
          ...(isAdmin && ownerId && ownerId !== savedOwnerId ? { organizer_id: ownerId } : {}),
        });
      } else {
        saved = await createInvitation({
          organizerId: isAdmin ? ownerId || user.id : user.id,
          slug: cleanSlug,
          themeSlug,
          content: parsed.data,
          status: 'draft',
        });
      }
      if (action === 'checkout') {
        // Cliente: se genera el QR al llegar (sin otro toque)
        navigate(`/panel/invitacion/${saved.id}/pago${isAdmin ? '' : '?generar=1'}`);
      } else {
        navigate(isAdmin ? '/panel' : '/panel?guardado=1');
      }
    } catch (err) {
      const code = Object.keys(SAVE_ERRORS).find((k) => err?.message?.includes(k));
      const msg = code
        ? SAVE_ERRORS[code]
        : err?.message?.includes('duplicate key')
        ? `El enlace "/i/${cleanSlug}" ya está en uso. Prueba otro.`
        : err?.message?.includes('row-level security')
          ? isAdmin
            ? 'Tu cuenta no tiene permiso para guardar esta invitación. Falta ejecutar en Supabase el permiso de administrador (archivo 20261215000100_admin_manages_all_invitations.sql).'
            : 'No pudimos guardar tu invitación. Escríbenos por WhatsApp y lo revisamos (falta un permiso en el sistema).'
          : err?.message || 'No pudimos guardar la invitación.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p role="status" className="text-sm font-semibold text-[#5d5470]">
        Cargando asistente...
      </p>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <Link to="/panel" className="inline-flex items-center gap-1 text-xs font-bold text-[#6742f5] underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isAdmin ? 'Mis invitaciones' : 'Volver a mi panel'}</span>
        </Link>
        <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold">
          {isEdit ? (isAdmin ? 'Editar invitación' : 'Editar mi invitación') : isAdmin ? 'Crear nueva invitación' : 'Arma tu invitación'}
        </h1>
        {!isAdmin && isPublished && (
          <p className={`mt-2 inline-block rounded-full border-2 px-3 py-1 text-xs font-extrabold ${outOfEdits ? 'border-[#c82848] bg-[#fff1f3] text-[#c82848]' : 'border-[#1b1230] bg-[#e7fff3] text-[#09726a]'}`}>
            {outOfEdits
              ? 'Ya usaste tus ediciones gratis'
              : `Te ${editsLeft === 1 ? 'queda 1 edición gratis' : `quedan ${editsLeft} ediciones gratis`} (cada vez que guardas cambios se usa 1)`}
          </p>
        )}
      </div>

      {/* Barra de pasos mobile-first */}
      <nav aria-label="Pasos del asistente" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {WIZARD_STEPS.map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num)}
            aria-current={step === s.num ? 'step' : undefined}
            className={`flex items-center gap-2 rounded-2xl border-2 border-[#1b1230] px-3 py-2.5 text-left text-xs font-extrabold transition ${
              step === s.num
                ? 'bg-[#ffc93c] text-[#1b1230] shadow-[3px_3px_0_#1b1230]'
                : step > s.num
                  ? 'bg-[#efe9ff] text-[#6742f5]'
                  : 'bg-white text-[#5d5470]'
            }`}
          >
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1b1230] bg-white text-[11px] text-[#1b1230]">
              {step > s.num ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : s.num}
            </span>
            <span className="truncate">{s.label}</span>
          </button>
        ))}
      </nav>

      {error && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-white p-3.5 text-sm font-bold text-[#c82848]">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-2xl border-2 border-[#1b1230] bg-[#fff1c2] p-3.5 text-sm font-bold text-[#1b1230]">
          {notice}{' '}
          <a href={whatsappUrl('Hola Eventos & Papel, quiero cambiar el diseño de mi invitación a uno de otro precio.')} target="_blank" rel="noopener noreferrer" className="underline">
            Escribir por WhatsApp
          </a>
        </p>
      )}

      {/* PASO 1: Elegir plantilla */}
      {step === 1 && (
        <div className="space-y-4">
          {!isAdmin && (
            <div className="rounded-2xl border-2 border-[#1b1230] bg-white p-4">
              <p className="text-base font-extrabold">
                Tu plan: {planName(myPlan)} · {priceLabel(myPlan)}
              </p>
              <p className="mt-1 text-sm text-[#5d5470]">
                Toca el diseño que más te guste. Los que tienen el precio en <strong className="text-[#c82848]">rojo</strong> cuestan más que tu plan.
              </p>
            </div>
          )}
          {isAdmin && (
          <div className="rounded-2xl border-2 border-[#1b1230] bg-white p-3.5">
            <label htmlFor="wizard-owner" className="block text-sm font-extrabold">
              ¿Para qué cliente es esta invitación?
            </label>
            <p className="mt-0.5 text-xs text-[#5d5470]">
              El cliente la verá en su panel: podrá verla, compartirla, ver quién confirmó y pagar.
            </p>
            <select
              id="wizard-owner"
              value={ownerId}
              onChange={(e) => setOwnerId(e.target.value)}
              className="mt-2 w-full min-h-11 rounded-xl border-2 border-[#1b1230] bg-white px-3 py-2 text-base"
            >
              <option value={user?.id || ''}>Para mí (todavía sin cliente)</option>
              {ownerId && ownerId !== user?.id && !clients.some((c) => c.id === ownerId) && (
                <option value={ownerId}>Cliente actual</option>
              )}
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {[c.full_name || 'Sin nombre', c.whatsapp || c.email].filter(Boolean).join(' · ')}
                </option>
              ))}
            </select>
            {clientsError && <p role="alert" className="mt-2 text-xs font-bold text-[#c82848]">{clientsError}</p>}
            <Link to="/panel/admin/clientes/nuevo" className="mt-2 inline-block text-xs font-bold text-[#6742f5] underline">
              ¿Cliente nuevo? Crea primero su acceso
            </Link>
          </div>
          )}
          {aboveOwnerPlan && (
            <div role="note" className="flex items-start gap-2.5 rounded-2xl border-2 border-[#c82848] bg-[#fff1f3] p-3.5 text-sm font-semibold text-[#1b1230]">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#c82848]" aria-hidden="true" />
              <span>
                El diseño elegido cuesta <strong className="text-[#c82848]">{priceLabel(currentTemplatePlan)}</strong>, más que{' '}
                {isAdmin ? 'el plan del cliente' : 'tu plan'} ({priceLabel(ownerPlan)}). Puedes seguir con él o elegir otro.
              </span>
            </div>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="search"
              value={templateSearch}
              onChange={(e) => setTemplateSearch(e.target.value)}
              placeholder="Buscar plantilla (ej. rústica, quince, infantil)..."
              aria-label="Buscar plantilla"
              className="flex-1 rounded-xl border-2 border-[#1b1230] bg-white px-3.5 py-2 text-sm"
            />
            <select
              value={templateCategory}
              onChange={(e) => setTemplateCategory(e.target.value)}
              aria-label="Filtrar por categoría"
              className="rounded-xl border-2 border-[#1b1230] bg-white px-3 py-2 text-sm font-semibold"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredThemes.map((t) => {
              const selected = !exclusiveId && t.slug === themeSlug;
              const above = isAbovePlan(t.plan, ownerPlan);
              const locked = lockedByPayment(t.plan);
              return (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => pickTemplate('theme', t)}
                  aria-pressed={selected}
                  className={`overflow-hidden rounded-2xl border-2 text-left transition ${
                    selected
                      ? 'border-[#6742f5] bg-[#efe9ff] shadow-[4px_4px_0_#6742f5]'
                      : 'border-[#1b1230] bg-white shadow-[3px_3px_0_#1b1230]'
                  }`}
                >
                  <div className="relative h-28 border-b-2 border-[#1b1230] overflow-hidden">
                    <TemplatePreview scene={t.slug} />
                    {selected && (
                      <span className="absolute right-2 top-2 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1b1230] bg-[#ffc93c] text-[#1b1230]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 p-2.5">
                    <p className="font-serif text-sm font-extrabold leading-snug line-clamp-2">{t.title}</p>
                    <p className={`text-xs font-extrabold ${above ? 'text-[#c82848]' : 'text-[#09726a]'}`}>
                      {locked ? '🔒 ' : ''}
                      {planName(t.plan)} · {priceLabel(t.plan)}
                      {above ? ' · cuesta más' : ''}
                    </p>
                  </div>
                </button>
              );
            })}

            {exclusiveTemplates.map((t) => {
              const selected = exclusiveId === t.id;
              return (
                <div
                  key={t.id}
                  className={`overflow-hidden rounded-2xl border-2 border-dashed text-left transition ${
                    selected
                      ? 'border-[#6742f5] bg-[#efe9ff] shadow-[4px_4px_0_#6742f5]'
                      : 'border-[#1b1230] bg-[#fff8f1] shadow-[3px_3px_0_#1b1230]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => pickTemplate('exclusive', t)}
                    aria-pressed={selected}
                    className="block w-full text-left"
                  >
                    <div className="relative h-28 border-b-2 border-[#1b1230] overflow-hidden">
                      <TemplatePreview scene={t.scene} />
                      <span className="absolute left-2 top-2 z-10 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                        Exclusivo
                      </span>
                      {selected && (
                        <span className="absolute right-2 top-2 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1b1230] bg-[#ffc93c] text-[#1b1230]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 px-2.5 pt-2.5">
                      <p className="font-serif text-sm font-extrabold leading-snug line-clamp-2">{t.title}</p>
                      <p className="text-xs font-extrabold text-[#c82848]">Exclusivo · {EXCLUSIVE_PRICE_LABEL}</p>
                    </div>
                  </button>
                  <a
                    href={t.route}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block px-2.5 pb-2.5 pt-1 text-[10px] font-bold text-[#6742f5] underline"
                  >
                    Ver demo del diseño
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PASO 2: Datos del evento */}
      {step === 2 && (
        <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 sm:p-6 shadow-[5px_5px_0_#1b1230] space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wiz-name" className="block text-xs font-extrabold mb-1">
                Nombres o título principal *
              </label>
              <input
                id="wiz-name"
                type="text"
                required
                maxLength={140}
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ej. Sofía & Mateo"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="wiz-slug" className="block text-xs font-extrabold mb-1">
                Enlace de la invitación (eventosypapel.com/i/…) *
              </label>
              <input
                id="wiz-slug"
                type="text"
                required
                maxLength={80}
                value={slug}
                disabled={!isAdmin && isPublished}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="boda-sofia-mateo"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="wiz-kicker" className="block text-xs font-extrabold mb-1">
                Encabezado breve
              </label>
              <input
                id="wiz-kicker"
                type="text"
                maxLength={120}
                value={kicker}
                onChange={(e) => setKicker(e.target.value)}
                placeholder="Nos casamos / Mis XV años"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="wiz-date" className="block text-xs font-extrabold mb-1">
                Fecha y hora del evento
              </label>
              <DateTimeField id="wiz-date" value={dateLocal} onChange={setDateLocal} />
            </div>
          </div>

          <div>
            <label htmlFor="wiz-sub" className="block text-xs font-extrabold mb-1">
              Subtítulo (opcional)
            </label>
            <input
              id="wiz-sub"
              type="text"
              maxLength={180}
              value={sub}
              onChange={(e) => setSub(e.target.value)}
              placeholder="Con la bendición de nuestras familias"
              className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="wiz-msg" className="block text-xs font-extrabold mb-1">
              Mensaje de bienvenida (puede ser largo)
            </label>
            <textarea
              id="wiz-msg"
              rows={4}
              maxLength={1500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Acompáñanos a celebrar este día tan especial..."
              className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wiz-loc-name" className="block text-xs font-extrabold mb-1">
                Lugar del evento
              </label>
              <input
                id="wiz-loc-name"
                type="text"
                maxLength={140}
                value={locName}
                onChange={(e) => setLocName(e.target.value)}
                placeholder="Ej. Quinta Los Olivos"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="wiz-loc-addr" className="block text-xs font-extrabold mb-1">
                Dirección
              </label>
              <input
                id="wiz-loc-addr"
                type="text"
                maxLength={240}
                value={locAddress}
                onChange={(e) => setLocAddress(e.target.value)}
                placeholder="Av. Cristo Redentor Km 7"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="wiz-loc-time" className="block text-xs font-extrabold mb-1">
                Hora visible
              </label>
              <input
                id="wiz-loc-time"
                type="text"
                maxLength={80}
                value={locTime}
                onChange={(e) => setLocTime(e.target.value)}
                placeholder="18:30 hrs"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="wiz-loc-maps" className="block text-xs font-extrabold mb-1">
                Enlace Google Maps (opcional)
              </label>
              <input
                id="wiz-loc-maps"
                type="url"
                maxLength={500}
                value={locMapsUrl}
                onChange={(e) => setLocMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/?q=..."
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="wiz-dress" className="block text-xs font-extrabold mb-1">
                Código de vestimenta (opcional)
              </label>
              <input
                id="wiz-dress"
                type="text"
                maxLength={240}
                value={dress}
                onChange={(e) => setDress(e.target.value)}
                placeholder="Formal / Elegante"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="block text-xs font-extrabold mb-1">¿Cómo confirman tus invitados?</legend>
              <label className="flex items-start gap-2 text-sm">
                <input type="radio" name="wiz-rsvp-mode" checked={rsvpMode === 'saved'} onChange={() => setRsvpMode('saved')} className="mt-1" />
                <span><strong>Lista guardada</strong> — ves quién confirma en tu panel y exportas a Excel.</span>
              </label>
              <label className="flex items-start gap-2 text-sm">
                <input type="radio" name="wiz-rsvp-mode" checked={rsvpMode === 'whatsapp'} onChange={() => setRsvpMode('whatsapp')} className="mt-1" />
                <span><strong>Solo por WhatsApp</strong> — el invitado te escribe su respuesta; no se guarda ninguna lista.</span>
              </label>
            </fieldset>

            <div>
              <label htmlFor="wiz-wa" className="block text-xs font-extrabold mb-1">
                {rsvpMode === 'whatsapp' ? 'Tu WhatsApp (donde llegarán las confirmaciones)' : 'WhatsApp opcional para aviso del anfitrión'}
              </label>
              <input
                id="wiz-wa"
                type="tel"
                maxLength={30}
                value={hostWhatsapp}
                onChange={(e) => setHostWhatsapp(e.target.value)}
                placeholder="59162138948"
                className="w-full rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {isBirthday && (
            <div className="rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-3.5">
              <label htmlFor="wiz-age" className="block text-sm font-extrabold">
                ¿Cuántos años cumple?
              </label>
              <p className="mt-0.5 text-xs text-[#5d5470]">Aparece en las velas del pastel y en los globos de número.</p>
              <input
                id="wiz-age"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value.replace(/\D/g, '').slice(0, 3))}
                placeholder="Ej. 30"
                className="mt-2 w-32 rounded-xl border-2 border-[#1b1230] bg-white px-3 py-2 text-base font-bold"
              />
            </div>
          )}

          {isGraduation && (
            <Fold title="Institución y promoción" hint="Colegio o universidad y nombre de la promoción." filled={Boolean(school || promo)}>
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField id="wiz-school" label="Colegio o institución" value={school} onChange={setSchool} maxLength={140} placeholder="Ej. Unidad Educativa Simón Bolívar" />
                <TextField id="wiz-promo" label="Promoción" value={promo} onChange={setPromo} maxLength={80} placeholder="Ej. Promoción 2026" />
              </div>
              <p className="text-xs text-[#1b1230]/70">La frase de la promoción va en el campo &quot;Subtítulo&quot;.</p>
            </Fold>
          )}

          <Fold
            title="Familia"
            hint="Padres, hermanos, abuelos… con foto opcional en un marco."
            filled={familyState.rows.length > 0}
          >
            <PeopleEditor
              kind="family"
              category={baseTheme.category}
              state={familyState}
              onChange={setFamilyState}
              uploadPhoto={uploadPersonPhoto}
              photosLeft={peoplePhotosLeft}
              themeColor={baseTheme.palette?.accent || '#C9A227'}
              disabled={saving}
            />
          </Fold>

          <Fold
            title="Padrinos"
            hint="Padrinos y madrinas con su rol y foto opcional en un marco."
            filled={sponsorsState.rows.length > 0}
          >
            <PeopleEditor
              kind="sponsors"
              category={baseTheme.category}
              state={sponsorsState}
              onChange={setSponsorsState}
              uploadPhoto={uploadPersonPhoto}
              photosLeft={peoplePhotosLeft}
              themeColor={baseTheme.palette?.accent || '#C9A227'}
              disabled={saving}
            />
            <p className="text-xs text-[#1b1230]/70">
              Puedes usar hasta {MAX_PEOPLE_PHOTOS} fotos entre Familia y Padrinos (no cuentan para la galería). Te quedan {peoplePhotosLeft}.
            </p>
          </Fold>

          <Fold
            title="Indicaciones y protocolo"
            hint="Indicaciones, regalos, parqueo, hashtag y wifi."
            filled={Boolean(rulesText.trim() || gifts || parking || hashtag || wifi)}
          >
            <div>
              <label htmlFor="wiz-rules" className={LABEL}>
                Indicaciones (una por línea, hasta 10)
              </label>
              <textarea
                id="wiz-rules"
                rows={3}
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                placeholder={'Ej.\nPuntualidad, por favor\nSilenciar celulares durante el acto'}
                className={FIELD}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField id="wiz-gifts" label="Regalos / presentes" value={gifts} onChange={setGifts} maxLength={320} placeholder="Ej. Buzón de sobres en la recepción" />
              <TextField id="wiz-parking" label="Parqueo y hospedaje" value={parking} onChange={setParking} placeholder="Ej. Parqueo gratuito en el lugar" />
              <TextField id="wiz-hashtag" label="Hashtag" value={hashtag} onChange={setHashtag} maxLength={80} placeholder="#Promo2026" />
              <TextField id="wiz-wifi" label="Wifi del lugar" value={wifi} onChange={setWifi} maxLength={160} placeholder="Red: Fiesta / Clave: 12345678" />
            </div>
          </Fold>

          <Fold
            title="Segundo lugar"
            hint="Por ejemplo, la fiesta o recepción después de la ceremonia."
            filled={Boolean(loc2Name || loc2Address)}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField id="wiz-loc2-name" label="Nombre del lugar" value={loc2Name} onChange={setLoc2Name} maxLength={140} placeholder="Ej. Salón Nueva Era" />
              <TextField id="wiz-loc2-addr" label="Dirección" value={loc2Address} onChange={setLoc2Address} placeholder="Ej. Calle 15 de Calacoto" />
              <TextField id="wiz-loc2-time" label="Hora (opcional)" value={loc2Time} onChange={setLoc2Time} maxLength={80} placeholder="21:30 hrs" />
              <TextField
                id="wiz-loc2-maps"
                label="Enlace Google Maps (opcional)"
                type="url"
                value={loc2MapsUrl}
                onChange={setLoc2MapsUrl}
                maxLength={500}
                placeholder="https://maps.google.com/?q=..."
              />
            </div>
            {loc2Name.trim() === '' && (loc2Address.trim() || loc2Time.trim()) && (
              <p className="text-xs font-bold text-[#c82848]">Escribe el nombre del lugar para que aparezca en la invitación.</p>
            )}
          </Fold>

          <TimelineEditor rows={timelineRows} onChange={setTimelineRows} />

          <ExtraSectionsEditor
            rows={extraRows}
            onChange={setExtraRows}
            maxSections={maxExtraSections}
            photosLeft={maxPhotos - usedPhotos}
            uploadPhotos={uploadSectionPhotos}
            uploading={uploadingMedia}
          />
        </div>
      )}

      {/* PASO 3: Fotos y música con compresión en navegador + Storage */}
      {step === 3 && mediaError && (
        <p role="alert" className="rounded-2xl border-2 border-[#c82848] bg-[#fff0f2] p-3.5 text-xs font-bold text-[#c82848]">
          {mediaError}
        </p>
      )}
      {step === 3 && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-extrabold flex items-center gap-2">
                <ImagePlus className="h-5 w-5 text-[#6742f5]" aria-hidden="true" />
                <span>Fotos ({usedPhotos}/{maxPhotos}, incluye las de tus secciones)</span>
              </h2>
              <button
                type="button"
                onClick={() => openPicker(photoInputRef, 'fotos')}
                className="rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3.5 py-1.5 text-xs font-extrabold text-[#1b1230] disabled:opacity-50"
              >
                {uploadingMedia ? 'Optimizando...' : 'Subir fotos'}
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                multiple
                onChange={handlePhotoUpload}
                hidden
              />
            </div>
            <p className="text-xs text-[#5d5470]">
              Las fotos se reducen en tu navegador a WebP (máx. 1600 px y ≤ 200 KB c/u). Tope: {MAX_PHOTOS_INTERACTIVA} fotos en Interactiva y {MAX_PHOTOS_PREMIUM} en Premium. Conserva siempre tus originales.
            </p>

            {uploadInfo && (
              <p role="status" className="text-xs font-bold text-[#09726a]">
                {uploadInfo}
              </p>
            )}

            {gallery.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {gallery.map((url, idx) => (
                  <div key={url} className="relative overflow-hidden rounded-xl border-2 border-[#1b1230] aspect-square">
                    <img src={url} alt={`Foto de galería ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`¿Quitar la foto ${idx + 1} de la galería?`)) setGallery((prev) => prev.filter((u) => u !== url));
                      }}
                      aria-label={`Quitar foto ${idx + 1}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1b1230] bg-white text-[#c82848]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-5 shadow-[5px_5px_0_#1b1230] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-extrabold flex items-center gap-2">
                <Music className="h-5 w-5 text-[#09726a]" aria-hidden="true" />
                <span>Música de fondo (opcional)</span>
              </h2>
              <button
                type="button"
                onClick={() => openPicker(audioInputRef, 'musica')}
                className="rounded-full border-2 border-[#1b1230] bg-[#efe9ff] px-3.5 py-1.5 text-xs font-extrabold text-[#6742f5]"
              >
                {uploadingMedia ? 'Subiendo...' : 'Subir MP3'}
              </button>
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,audio/wav,.mp3,.m4a,.ogg,.wav"
                onChange={handleAudioUpload}
                hidden
              />
            </div>
            <p className="text-xs text-[#5d5470]">
              Formatos MP3, M4A, OGG o WAV (máximo 5 MB). Se reproducirá al abrir la invitación con botón de silencio.
            </p>

            <div className="flex gap-2">
              <input
                type="url"
                value={musicLink}
                onChange={(e) => setMusicLink(e.target.value)}
                placeholder="O pega un enlace https:// a tu canción"
                aria-label="Enlace de la canción"
                className="min-w-0 flex-1 rounded-xl border-2 border-[#1b1230] bg-[#fff8f1] px-3 py-2 text-sm text-[#1b1230]"
              />
              <button
                type="button"
                onClick={handleMusicLink}
                className="rounded-full border-2 border-[#1b1230] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#1b1230]"
              >
                Usar
              </button>
            </div>

            {musicUrl ? (
              <div className="space-y-2 rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-3">
                <audio controls src={musicUrl} className="w-full" />
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('¿Quitar la música de la invitación?')) setMusicUrl('');
                  }}
                  className="min-h-[44px] text-sm font-bold text-[#c82848] underline"
                >
                  Quitar música
                </button>
              </div>
            ) : (
              <p className="text-xs italic text-[#5d5470]">Sin pista de audio seleccionada.</p>
            )}
          </div>
        </div>
      )}

      {/* PASO 4: Vista previa en vivo con InvitationEngine */}
      {step === 4 && (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr] items-start">
          <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-[32px] border-4 border-[#1b1230] bg-black shadow-[8px_8px_0_#6742f5]">
            <div style={{ transform: 'translateZ(0)' }} className="relative h-[640px] w-full overflow-hidden">
              <PreviewBoundary resetKey={`${previewTheme.slug}:${previewExclusiveId || ''}`}>
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center text-xs text-white">
                    Cargando vista previa...
                  </div>
                }
              >
                {previewExclusiveId ? (
                  <iframe
                    ref={previewFrameRef}
                    key={previewExclusiveId}
                    src="/vista-previa"
                    title={`Vista previa: ${selectedExclusive.title}`}
                    className="h-full w-full border-0 bg-black"
                  />
                ) : (
                  <InvitationEngine key={previewTheme.slug} theme={previewTheme} watermark={!isPaid} />
                )}
              </Suspense>
              </PreviewBoundary>
            </div>
          </div>

          <div className="rounded-3xl border-2 border-[#1b1230] bg-white p-6 shadow-[5px_5px_0_#1b1230] space-y-4">
            <div className="space-y-2 border-b border-[#1b1230]/10 pb-5">
              <h2 className="font-serif text-xl font-extrabold">Tipo de letra</h2>
              <p className="text-sm text-[#5d5470]">Toca una opción y mira el cambio en la vista previa. Los colores son los del diseño.</p>
              <FontPicker value={fontId} onChange={setFontId} disabled={saving} />
            </div>
            <h2 className="font-serif text-2xl font-extrabold">¿Todo listo?</h2>
            {aboveOwnerPlan && (
              <p role="note" className="flex items-start gap-2 rounded-2xl border-2 border-[#c82848] bg-[#fff1f3] p-3 text-sm font-semibold text-[#1b1230]">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#c82848]" aria-hidden="true" />
                <span>
                  El diseño elegido cuesta <strong className="text-[#c82848]">{priceLabel(currentTemplatePlan)}</strong>
                  {isAdmin ? ' (más que el plan del cliente).' : `, más que tu plan (${priceLabel(ownerPlan)}).`}
                </span>
              </p>
            )}

            {isAdmin ? (
              <>
                <p className="text-sm text-[#5d5470]">
                  {isPaid
                    ? `La invitación está pagada. Puedes guardar cambios en borrador o publicarla en /i/${slugify(slug || name) || 'tu-invitacion'}.`
                    : 'Sin pago la invitación se guarda como borrador con marca de agua. Al guardar puedes pasar directamente al pago por QR bancario para activarla.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('draft')}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-white px-5 py-3 text-xs font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{saving ? 'Guardando...' : 'Guardar borrador'}</span>
                  </button>
                  {isPaid ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave('publish')}
                      className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-6 py-3 text-xs font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
                    >
                      <Globe className="h-4 w-4" aria-hidden="true" />
                      <span>{saving ? 'Publicando...' : 'Guardar y publicar'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave('checkout')}
                      className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-6 py-3 text-xs font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      <span>{saving ? 'Guardando...' : 'Guardar y pagar con QR'}</span>
                    </button>
                  )}
                </div>
              </>
            ) : isPublished ? (
              outOfEdits ? (
                <div className="space-y-3 rounded-2xl border-2 border-[#c82848] bg-[#fff1f3] p-4">
                  <p className="text-sm font-bold text-[#1b1230]">
                    Ya usaste tus {freeEdits} ediciones gratis. Cada edición extra cuesta {formatPriceBs(EXTRA_EDIT_PRICE_BS)}.
                  </p>
                  <a
                    href={whatsappUrl(`Hola Eventos & Papel, quiero una edición extra (${formatPriceBs(EXTRA_EDIT_PRICE_BS)}) para mi invitación "${name || slug}".`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-5 py-3 text-sm font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
                  >
                    Pedir una edición extra por WhatsApp
                  </a>
                </div>
              ) : (
                <>
                  <p className="text-sm text-[#5d5470]">
                    Tu invitación ya está publicada: los cambios se ven al instante en el mismo enlace. Guardar usa 1 de tus ediciones gratis
                    (te {editsLeft === 1 ? 'queda 1' : `quedan ${editsLeft}`}).
                  </p>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('draft')}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-6 py-3 text-sm font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
                  </button>
                </>
              )
            ) : (
              <>
                <p className="text-sm text-[#5d5470]">
                  {isPaid
                    ? 'Ya registramos tu pago. Guarda tus cambios; tu invitación se publica en cuanto confirmemos el pago.'
                    : 'Puedes guardar y volver a tu panel para seguir otro día (antes de pagar, los cambios son ilimitados). Cuando esté lista, genera el QR para pagarla.'}
                </p>
                <div className="grid gap-3 pt-1 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('draft')}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-white px-5 py-3 text-sm font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{saving ? 'Guardando...' : 'Guardar'}</span>
                  </button>
                  {!isPaid && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave('checkout')}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-5 py-3 text-sm font-extrabold text-[#1b1230] shadow-[4px_4px_0_#1b1230]"
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      <span>{saving ? 'Guardando...' : 'Guardar y generar QR'}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {priceConfirm && (
        <PriceDialog
          title="Esta invitación cuesta más"
          text={
            isAdmin
              ? 'El diseño elegido tiene un precio superior al plan del cliente.'
              : `El diseño que elegiste cuesta más que tu plan ${planName(ownerPlan)} (${priceLabel(ownerPlan)}).`
          }
          price={priceLabel(currentTemplatePlan)}
          note={
            priceConfirm === 'checkout'
              ? 'Si continúas, se guarda y pasas a pedir el pago con este precio.'
              : priceConfirm === 'publish'
                ? 'Si continúas, la invitación se guarda y se publica con este diseño.'
                : 'Si continúas, se guarda con este diseño. Puedes cambiarlo antes de pagar.'
          }
          confirmLabel={priceConfirm === 'checkout' ? 'Continuar al pago' : priceConfirm === 'publish' ? 'Continuar y publicar' : 'Continuar y guardar'}
          cancelLabel="Elegir otro diseño"
          busy={saving}
          onCancel={() => {
            setPriceConfirm(null);
            setStep(1);
          }}
          onConfirm={() => handleSave(priceConfirm, { priceAccepted: true })}
        />
      )}

      {pickConfirm && (
        <PriceDialog
          title="Este diseño cuesta más"
          text={`"${pickConfirm.t.title}" es de ${pickConfirm.plan === 'exclusivo' ? 'diseño exclusivo' : `plan ${planName(pickConfirm.plan)}`}. ${isAdmin ? 'El plan del cliente' : 'Tu plan'} es ${planName(ownerPlan)} (${priceLabel(ownerPlan)}).`}
          price={priceLabel(pickConfirm.plan)}
          note="Si continúas, tu invitación costará este precio. Puedes cambiar de diseño cuando quieras antes de pagar."
          confirmLabel="Sí, usar este diseño"
          cancelLabel="No, ver otros"
          onCancel={() => setPickConfirm(null)}
          onConfirm={() => pickTemplate(pickConfirm.kind, pickConfirm.t, { confirmed: true })}
        />
      )}

      {/* Navegación inferior del asistente */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-white px-4 py-2.5 text-xs font-extrabold text-[#1b1230] disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Anterior</span>
        </button>

        {step < 4 && (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-5 py-2.5 text-xs font-extrabold text-white shadow-[3px_3px_0_#1b1230]"
          >
            <span>Siguiente</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
