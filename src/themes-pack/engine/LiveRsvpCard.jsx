import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Check, MessageCircle, Pencil, Send } from 'lucide-react';
import { isSupabaseConfigured, submitRsvp } from '../../lib/supabase';
import {
  buildHostWhatsappNotifyUrl,
  createRsvpFormSchema,
  downloadCalendarIcs,
  validateWhatsappPhone,
} from '../../lib/rsvp';
import { track } from '../../landing-options/shared/analytics';

const RPC_ERROR_MESSAGES = {
  rate_limit_exceeded: 'Recibimos varias respuestas seguidas. Intenta nuevamente en unos minutos.',
  party_size_exceeds_limit: 'La cantidad de asistentes supera el cupo asignado.',
  invalid_guest_token: 'No pudimos validar tu enlace personalizado.',
  invalid_guest_name: 'Ingresa tu nombre completo (al menos 2 caracteres).',
  invalid_party_size: 'Indica cuántas personas asistirán.',
  dietary_too_long: 'Las restricciones alimentarias superan el límite de 240 caracteres.',
  message_too_long: 'El mensaje es demasiado largo (máximo 500 caracteres).',
  invitation_not_found: 'Esta invitación ya no está disponible para confirmar.',
  spam_detected: 'No pudimos procesar tu respuesta. Intenta de nuevo.',
};

/**
 * Formulario RSVP accesible con validación Zod, honeypot, límite de frecuencia,
 * descarga de calendario (.ics) y aviso opcional por WhatsApp al anfitrión.
 *
 * - En `/i/:slug` (con `slug` presente) guarda/actualiza el registro en Supabase vía RPC.
 * - En demos (`/tema/:slug` o temas a mano sin `slug`), funciona en modo demostración
 *   con las mismas validaciones, .ics y enlace opcional de aviso por WhatsApp.
 */
export default function LiveRsvpCard({
  slug = null,
  guestPass = null,
  eventMeta = {},
  hostWhatsapp = null,
  mode = 'saved', // 'saved' | 'whatsapp'
  variant = 'engine', // 'engine' | 'party'
}) {
  const uid = useId();
  const maxParty = guestPass?.party_size ?? 10;
  const schema = useMemo(() => createRsvpFormSchema(maxParty), [maxParty]);

  const [guestName, setGuestName] = useState(guestPass?.name ?? '');
  const [attending, setAttending] = useState(true);
  const [partySize, setPartySize] = useState(guestPass?.party_size ?? 1);
  const [dietaryRestrictions, setDietaryRestrictions] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot anti-bots
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  // Modo WhatsApp: solo si el anfitrión dejó un número válido; si no, se guarda como siempre
  const directWhatsapp = mode === 'whatsapp' && validateWhatsappPhone(hostWhatsapp).ok;
  const isLiveDb = Boolean(slug && isSupabaseConfigured) && !directWhatsapp;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const parsed = schema.safeParse({
      guestName,
      attending,
      partySize: attending ? Number(partySize) : 0,
      dietaryRestrictions,
      message,
      website,
    });

    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      if (nextErrors.website) {
        setFormError(RPC_ERROR_MESSAGES.spam_detected);
      } else {
        setFieldErrors(nextErrors);
      }
      return;
    }

    const clean = parsed.data;
    setSubmitting(true);

    try {
      if (isLiveDb) {
        const result = await submitRsvp({
          slug,
          attending: clean.attending,
          partySize: clean.attending ? clean.partySize : 0,
          guestToken: guestPass?.token ?? null,
          guestName: clean.guestName,
          dietaryRestrictions: clean.dietaryRestrictions || null,
          message: clean.message || null,
          honeypot: clean.website || null,
        });
        setSubmitted({
          ...result,
          guestName: clean.guestName,
          dietaryRestrictions: clean.dietaryRestrictions,
          demo: false,
        });
        track('rsvp_enviado', {
          invitation_slug: slug,
          template_slug: eventMeta.templateSlug || undefined,
          attending: clean.attending,
        });
      } else {
        setSubmitted({
          attending: clean.attending,
          party_size: clean.attending ? clean.partySize : 0,
          guestName: clean.guestName,
          dietaryRestrictions: clean.dietaryRestrictions,
          updated: Boolean(submitted),
          demo: !directWhatsapp,
          direct: directWhatsapp,
        });
      }
    } catch (err) {
      const code = err?.message || '';
      setFormError(
        RPC_ERROR_MESSAGES[code] ||
          'No pudimos guardar tu confirmación. Intenta nuevamente en un momento.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cardClass = variant === 'party' ? 'bp-card text-left' : 'eng-card text-left';
  const btnClass = variant === 'party' ? 'bp-btn' : 'eng-btn';
  const inputClass = variant === 'party' ? 'eng-input bp-rsvp-input' : 'eng-input';
  const choiceClass = variant === 'party' ? 'eng-rsvp-choice bp-rsvp-choice' : 'eng-rsvp-choice';

  if (submitted) {
    const whatsappNotifyUrl = buildHostWhatsappNotifyUrl({
      phone: hostWhatsapp,
      eventName: eventMeta.title || 'la invitación',
      guestName: submitted.guestName,
      attending: submitted.attending,
      partySize: submitted.party_size,
      dietaryRestrictions: submitted.dietaryRestrictions,
      direct: Boolean(submitted.direct),
    });

    return (
      <div className={`${cardClass} text-center space-y-3`} role="status" aria-live="polite">
        <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-current">
          <Check className="h-5 w-5" aria-hidden="true" />
        </div>

        <div>
          <h3 className={variant === 'party' ? 'bp-card-title text-base' : 'eng-card-title'}>
            {submitted.direct
              ? 'Último paso: envía tu confirmación'
              : submitted.updated
              ? '¡Respuesta actualizada!'
              : submitted.attending
                ? '¡Confirmación guardada!'
                : 'Gracias por avisarnos'}
          </h3>
          <p className={variant === 'party' ? 'bp-text mt-1 opacity-85' : 'eng-soft eng-text mt-1'}>
            {submitted.direct
              ? 'Toca el botón verde para mandar tu respuesta por WhatsApp al anfitrión. Así queda confirmada.'
              : submitted.attending
              ? `Registramos a ${submitted.guestName} (${submitted.party_size} ${submitted.party_size === 1 ? 'persona' : 'personas'}).`
              : `Registramos que ${submitted.guestName} no podrá asistir.`}
          </p>
          {submitted.dietaryRestrictions && (
            <p className={variant === 'party' ? 'bp-text mt-1 text-xs opacity-80' : 'eng-soft eng-text mt-1 text-xs'}>
              Restricciones: {submitted.dietaryRestrictions}
            </p>
          )}
          {submitted.demo && (
            <p className="mt-2 text-[11px] opacity-75">
              Modo demostración · En tu invitación real se guarda directamente en tu base de datos.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:justify-center">
          {submitted.attending && eventMeta.startIso && (
            <button
              type="button"
              onClick={() => downloadCalendarIcs(eventMeta, slug || eventMeta.slug || 'evento')}
              className={`${btnClass} justify-center`}
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>Agregar al calendario (.ics)</span>
            </button>
          )}

          {whatsappNotifyUrl && (
            <a
              href={whatsappNotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btnClass} ${variant === 'party' ? 'bp-btn--green' : 'eng-btn--alt'} justify-center`}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{submitted.direct ? 'Enviar confirmación por WhatsApp' : 'Avisar por WhatsApp (opcional)'}</span>
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold underline opacity-80 hover:opacity-100"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Modificar mi respuesta</span>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`${cardClass} space-y-3`}
      aria-labelledby={`${uid}-heading`}
      noValidate
    >
      <div className="text-center">
        <h3 id={`${uid}-heading`} className={variant === 'party' ? 'bp-card-title text-base' : 'eng-card-title'}>
          Confirmar asistencia
        </h3>
        {guestPass?.name && (
          <p className={variant === 'party' ? 'bp-text mt-0.5 text-xs' : 'eng-soft eng-text mt-0.5'}>
            Invitación para <strong>{guestPass.name}</strong> · Cupo: {guestPass.party_size}{' '}
            {guestPass.party_size === 1 ? 'lugar' : 'lugares'}
          </p>
        )}
      </div>

      {/* Honeypot oculto para bots (inaccesible por teclado y lectores de pantalla) */}
      <div className="eng-hp" aria-hidden="true">
        <label htmlFor={`${uid}-website`}>Sitio web</label>
        <input
          id={`${uid}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor={`${uid}-name`} className="block text-xs font-semibold mb-1">
          Nombre completo
        </label>
        <input
          id={`${uid}-name`}
          name="guestName"
          type="text"
          required
          autoComplete="name"
          maxLength={120}
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Nombre y apellido"
          aria-invalid={Boolean(fieldErrors.guestName)}
          aria-describedby={fieldErrors.guestName ? `${uid}-name-err` : undefined}
          className={inputClass}
        />
        {fieldErrors.guestName && (
          <p id={`${uid}-name-err`} role="alert" className="mt-1 text-xs font-semibold text-red-500">
            {fieldErrors.guestName}
          </p>
        )}
      </div>

      <fieldset className="border-0 p-0 m-0">
        <legend className="block text-xs font-semibold mb-1.5">¿Asistirás al evento?</legend>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={attending}
            onClick={() => setAttending(true)}
            className={`${choiceClass} ${attending ? 'is-selected' : ''}`}
          >
            Sí, asistiré
          </button>
          <button
            type="button"
            aria-pressed={!attending}
            onClick={() => setAttending(false)}
            className={`${choiceClass} ${!attending ? 'is-selected' : ''}`}
          >
            No podré ir
          </button>
        </div>
      </fieldset>

      {attending && (
        <div>
          <label htmlFor={`${uid}-party`} className="block text-xs font-semibold mb-1">
            Personas que asistirán (máx. {maxParty})
          </label>
          <select
            id={`${uid}-party`}
            name="partySize"
            value={partySize}
            onChange={(e) => setPartySize(Number(e.target.value))}
            aria-invalid={Boolean(fieldErrors.partySize)}
            aria-describedby={fieldErrors.partySize ? `${uid}-party-err` : undefined}
            className={inputClass}
          >
            {Array.from({ length: maxParty }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'persona' : 'personas'}
              </option>
            ))}
          </select>
          {fieldErrors.partySize && (
            <p id={`${uid}-party-err`} role="alert" className="mt-1 text-xs font-semibold text-red-500">
              {fieldErrors.partySize}
            </p>
          )}
        </div>
      )}

      <div>
        <label htmlFor={`${uid}-dietary`} className="block text-xs font-semibold mb-1">
          Restricciones alimentarias (opcional)
        </label>
        <input
          id={`${uid}-dietary`}
          name="dietaryRestrictions"
          type="text"
          maxLength={240}
          value={dietaryRestrictions}
          onChange={(e) => setDietaryRestrictions(e.target.value)}
          placeholder="Ej. vegetariano, sin gluten, alergias"
          aria-invalid={Boolean(fieldErrors.dietaryRestrictions)}
          aria-describedby={fieldErrors.dietaryRestrictions ? `${uid}-dietary-err` : undefined}
          className={inputClass}
        />
        {fieldErrors.dietaryRestrictions && (
          <p id={`${uid}-dietary-err`} role="alert" className="mt-1 text-xs font-semibold text-red-500">
            {fieldErrors.dietaryRestrictions}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${uid}-message`} className="block text-xs font-semibold mb-1">
          Mensaje para los anfitriones (opcional)
        </label>
        <textarea
          id={`${uid}-message`}
          name="message"
          rows={2}
          maxLength={500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Un saludo o nota breve..."
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? `${uid}-message-err` : undefined}
          className={inputClass}
        />
        {fieldErrors.message && (
          <p id={`${uid}-message-err`} role="alert" className="mt-1 text-xs font-semibold text-red-500">
            {fieldErrors.message}
          </p>
        )}
      </div>

      {formError && (
        <p role="alert" className="text-xs font-semibold text-red-500">
          {formError}
        </p>
      )}

      <button type="submit" disabled={submitting} className={`${btnClass} w-full justify-center`}>
        <Send className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{submitting ? 'Guardando...' : 'Confirmar asistencia'}</span>
      </button>

      <p className="text-center text-[11px] leading-snug opacity-80">
        Usamos tus datos solo para organizar este evento. Consulta nuestra{' '}
        <Link to="/privacidad" className="font-semibold underline">
          Política de privacidad
        </Link>{' '}
        y{' '}
        <Link to="/terminos" className="font-semibold underline">
          Términos
        </Link>
        .
      </p>
    </form>
  );
}
