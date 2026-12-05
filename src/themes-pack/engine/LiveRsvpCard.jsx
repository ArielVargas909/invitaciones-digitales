import { useState } from 'react';
import { Check, Send } from 'lucide-react';
import { submitRsvp } from '../../lib/supabase';

const ERROR_MESSAGES = {
  rate_limit_exceeded: 'Recibimos varias respuestas seguidas. Intenta nuevamente en unos minutos.',
  party_size_exceeds_limit: 'La cantidad de asistentes supera el cupo asignado.',
  invalid_guest_token: 'No pudimos validar tu enlace personalizado.',
  invalid_guest_name: 'Ingresa tu nombre completo (al menos 2 caracteres).',
  invalid_party_size: 'Indica cuántas personas asistirán.',
  message_too_long: 'El mensaje es demasiado largo (máximo 500 caracteres).',
  invitation_not_found: 'Esta invitación ya no está disponible para confirmar.',
};

/**
 * Formulario de confirmación (RSVP) integrado dentro del motor de invitaciones
 * SOLO cuando la invitación se sirve en vivo desde `/i/:slug`.
 * Hereda las variables CSS del tema (--e-ink, --e-accent, --e-soft, .eng-card, .eng-btn)
 * sin alterar el aspecto visual del tema.
 */
export default function LiveRsvpCard({ slug, guestPass }) {
  const maxParty = guestPass?.party_size ?? 10;
  const [guestName, setGuestName] = useState(guestPass?.name ?? '');
  const [attending, setAttending] = useState(true);
  const [partySize, setPartySize] = useState(guestPass?.party_size ?? 1);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const data = await submitRsvp({
        slug,
        attending,
        partySize: attending ? Number(partySize) : 0,
        guestToken: guestPass?.token ?? null,
        guestName: guestName.trim() || guestPass?.name || null,
        message: message.trim() || null,
      });
      setSubmitted(data);
    } catch (err) {
      const code = err?.message || '';
      setErrorMsg(
        ERROR_MESSAGES[code] || 'No pudimos guardar tu confirmación. Intenta nuevamente en un momento.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="eng-card eng-rise text-center" role="status" aria-live="polite">
        <div className="mx-auto mb-2 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--e-accent)] text-[color:var(--e-accent)]">
          <Check className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="eng-card-title">
          {submitted.attending ? '¡Confirmación registrada!' : 'Gracias por avisarnos'}
        </p>
        <p className="eng-soft eng-text mt-1">
          {submitted.attending
            ? `Registramos tu asistencia para ${submitted.party_size} ${submitted.party_size === 1 ? 'persona' : 'personas'}.`
            : 'Lamentamos que no puedas acompañarnos. ¡Gracias por responder!'}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="eng-card eng-rise text-left space-y-3" noValidate>
      <div className="text-center">
        <p className="eng-card-title">Confirmar asistencia</p>
        {guestPass?.name && (
          <p className="eng-soft eng-text mt-0.5">
            Invitación para <strong>{guestPass.name}</strong> · Cupo: {guestPass.party_size}{' '}
            {guestPass.party_size === 1 ? 'lugar' : 'lugares'}
          </p>
        )}
      </div>

      {!guestPass?.name && (
        <div>
          <label htmlFor="rsvp-name" className="eng-soft block text-xs font-semibold mb-1">
            Tu nombre
          </label>
          <input
            id="rsvp-name"
            type="text"
            required
            maxLength={120}
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Nombre y apellido"
            className="eng-input"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="¿Asistirás al evento?">
        <button
          type="button"
          aria-pressed={attending}
          onClick={() => setAttending(true)}
          className={`eng-rsvp-choice ${attending ? 'is-selected' : ''}`}
        >
          Sí, asistiré
        </button>
        <button
          type="button"
          aria-pressed={!attending}
          onClick={() => setAttending(false)}
          className={`eng-rsvp-choice ${!attending ? 'is-selected' : ''}`}
        >
          No podré ir
        </button>
      </div>

      {attending && (
        <div>
          <label htmlFor="rsvp-party" className="eng-soft block text-xs font-semibold mb-1">
            Personas que asistirán (máx. {maxParty})
          </label>
          <select
            id="rsvp-party"
            value={partySize}
            onChange={(e) => setPartySize(Number(e.target.value))}
            className="eng-input"
          >
            {Array.from({ length: maxParty }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'persona' : 'personas'}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="rsvp-message" className="eng-soft block text-xs font-semibold mb-1">
          Mensaje opcional
        </label>
        <textarea
          id="rsvp-message"
          rows={2}
          maxLength={500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Un saludo o nota para los anfitriones..."
          className="eng-input"
        />
      </div>

      {errorMsg && (
        <p role="alert" className="text-xs font-semibold text-red-400">
          {errorMsg}
        </p>
      )}

      <button type="submit" disabled={submitting} className="eng-btn w-full justify-center">
        <Send className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{submitting ? 'Enviando...' : 'Enviar confirmación'}</span>
      </button>
    </form>
  );
}
