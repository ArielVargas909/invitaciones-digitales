import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, Crown, Cake, PartyPopper, Baby, GraduationCap, TreePine, Briefcase, Check, Eye, X,
  MessageCircle, Link2, PenLine, QrCode, ChevronDown, Star, Sparkles, Music, MapPin, Timer, MailOpen, Smartphone
} from 'lucide-react';
import { BRAND_LOGO, BRAND_LOGO_SRCSET, TIKTOK_URL, whatsappUrl } from '../shared/contact';
import { CATEGORIES, CATALOG_TEMPLATES, inGroup } from '../shared/templates';
import { PRICING_PACKAGES, PLAN_IDS, FAQ_ITEMS, formatPriceBs, planPriceBs, planName } from '../shared/pricing';
import TemplatePreview from '../shared/TemplatePreview';
import { WhatsAppIcon, TikTokIcon } from '../shared/Icons';
import { track } from '../shared/analytics';
import '../shared/shared.css';
import './landing-simple.css';

const GROUP_ICONS = { Heart, Crown, Cake, PartyPopper, Baby, GraduationCap, TreePine, Briefcase, Sparkles };
const GROUPS = CATEGORIES.filter((c) => c.id !== 'todos');
/** En "¿Qué vas a celebrar?" además aparece "Otro" para escribir el evento. */
const EVENT_CHIPS = [...GROUPS, { id: 'otro', label: 'Otro', short: 'Otro', icon: 'Sparkles' }];

/** Secciones del catálogo por precio (de menor a mayor). */
const PLAN_SECTIONS = [
  { id: 'basica', title: 'Plan Básica', text: 'Lo esencial, bonito y listo para WhatsApp.' },
  { id: 'interactiva', title: 'Plan Interactiva', text: 'Con música y lista de quién confirma.' },
  { id: 'premium', title: 'Plan Premium', text: 'Nuestros diseños más especiales, con todo incluido.' },
  { id: 'exclusivo', title: 'Diseño exclusivo', text: 'Hecho a mano, con animaciones únicas.' },
];
const PLANS = PLAN_IDS.map((id) => PRICING_PACKAGES.find((p) => p.id === id)).filter(Boolean);

/** Lo esencial de cada plan, en palabras simples (3 líneas como máximo). */
const PLAN_POINTS = {
  basica: ['Diseño a elegir del plan Básica', 'Confirmación por WhatsApp', 'Hasta 6 fotos, mapa y cuenta regresiva'],
  interactiva: ['Diseños Básica e Interactiva', 'Lista de quién confirma, hasta 100 invitados', 'Música de fondo y 6 fotos'],
  premium: ['Todos los diseños del catálogo', 'Hasta 250 invitados y lista en Excel', 'Música y hasta 8 fotos'],
};

/** Diseños que se muestran en los celulares de la portada. */
const HERO_PHONES = ['quince-globos-esmeralda', 'boda-arco-floral', 'cumple-pastel-confeti'];

/** Lo que trae cada invitación (franja de íconos). */
const FEATURES = [
  { icon: MailOpen, text: 'Apertura animada' },
  { icon: Music, text: 'Música de fondo' },
  { icon: MapPin, text: 'Ubicación con GPS' },
  { icon: Timer, text: 'Cuenta regresiva' },
  { icon: Check, text: 'Confirmación de asistencia' },
  { icon: Smartphone, text: 'Sin instalar apps' },
];

const HOW_STEPS = [
  { icon: MessageCircle, title: 'Pides por WhatsApp', text: 'Eliges tu plan aquí arriba y nos escribes.' },
  { icon: Link2, title: 'Recibes tu enlace', text: 'Te enviamos un enlace personal para entrar a tu panel.' },
  { icon: PenLine, title: 'Armas tu invitación', text: 'Eliges el diseño y pones tus datos, fotos y música.' },
  { icon: QrCode, title: 'Pagas y compartes', text: 'Pagas con QR y tu invitación queda lista para enviar.' },
];

/** "Boda · Arco de Flores" → "Arco de Flores" */
const shortTitle = (title) => (title.includes('·') ? title.split('·').slice(1).join('·').trim() : title);

/** Número de WhatsApp: si escriben 8 dígitos (Bolivia), se agrega 591. */
function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 8) return `591${digits}`;
  return digits;
}

function buildMessage({ name, event, planId, template }) {
  const parts = [`Hola Eventos & Papel, soy ${name.trim()}.`];
  if (template) {
    parts.push(
      `Quiero el diseño "${template.title}"${event ? ` para: ${event}` : ''} (${template.exclusive ? 'diseño exclusivo, desde' : `plan ${planName(template.plan)},`} ${formatPriceBs(planPriceBs(template.plan))}).`
    );
  } else {
    const plan = PLANS.find((p) => p.id === planId);
    parts.push(`Quiero una invitación${event ? ` de ${event}` : ''} con el plan ${plan?.name} (${formatPriceBs(plan?.priceBs)}).`);
  }
  parts.push('¿Me envían mi enlace para armarla?');
  return parts.join(' ');
}

/**
 * Formulario corto de pedido: nombre + celular → guarda la solicitud (aviso al administrador)
 * y abre WhatsApp con el mensaje listo.
 */
function OrderForm({ event = '', planId, template = null, onSent }) {
  const uid = useId();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setError('');
    const whatsapp = normalizePhone(phone);
    if (name.trim().length < 2) {
      setError('Escribe tu nombre.');
      return;
    }
    if (whatsapp.length < 8 || whatsapp.length > 15) {
      setError('Escribe tu número de celular (ej. 71234567).');
      return;
    }
    const pkg = template ? (template.exclusive ? 'a-medida' : template.plan) : planId;
    // Se guarda la solicitud (le llega el aviso al administrador) sin hacer esperar a la persona
    try {
      fetch('/api/request-invitation', {
        method: 'POST',
        keepalive: true,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          whatsapp,
          event_type: event.slice(0, 80),
          package_id: PLAN_IDS.includes(pkg) || pkg === 'a-medida' ? pkg : '',
          extra_animations: false,
          notes: template ? `Diseño elegido: ${template.title} (${template.id})` : '',
          website: '',
        }),
      }).catch(() => {});
    } catch {
      /* sin conexión: igual se abre WhatsApp */
    }
    track('clic_whatsapp', { placement: template ? 'pedido_diseno' : 'pedido_plan', package_id: pkg || 'sin_elegir', template_slug: template?.id || '' });
    onSent?.();
    window.location.href = whatsappUrl(buildMessage({ name, event, planId, template }));
  };

  return (
    <form onSubmit={submit} noValidate className="ls-form">
      <div className="ls-fields">
        <label htmlFor={`${uid}-n`} className="ls-field">
          <span>Tu nombre</span>
          <input id={`${uid}-n`} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" placeholder="Ej. María López" />
        </label>
        <label htmlFor={`${uid}-w`} className="ls-field">
          <span>Tu celular (WhatsApp)</span>
          <input id={`${uid}-w`} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="Ej. 71234567" />
        </label>
      </div>
      {error && (
        <p role="alert" className="ls-error">
          {error}
        </p>
      )}
      <button type="submit" className="ls-btn ls-btn--wa">
        <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
        <span>Pedir por WhatsApp</span>
      </button>
    </form>
  );
}

/** Ventana del diseño elegido en el catálogo (Opción A del flujo): vista previa + precio + pedido. */
function TemplateSheet({ template, event, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="ls-sheet-bg" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="ls-sheet-title" className="ls-sheet" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" onClick={onClose} className="ls-sheet-x" aria-label="Cerrar">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="ls-sheet-top">
          <div className="ls-sheet-prev">
            <TemplatePreview scene={template.scene} />
          </div>
          <div className="min-w-0">
            <p className="ls-eyebrow">{template.exclusive ? 'Diseño exclusivo' : `Plan ${planName(template.plan)}`}</p>
            <h3 id="ls-sheet-title" className="ls-sheet-title">{shortTitle(template.title)}</h3>
            <p className="ls-sheet-price">{template.exclusive ? 'Desde ' : ''}{formatPriceBs(planPriceBs(template.plan))}</p>
            <Link to={template.route} className="ls-link" onClick={() => track('abrir_demo', { template_slug: template.id, placement: 'ventana_diseno' })}>
              <Eye className="h-4 w-4" aria-hidden="true" /> Ver cómo se ve
            </Link>
          </div>
        </div>
        <p className="ls-sheet-desc">{template.description}</p>
        <OrderForm event={event} template={template} />
      </div>
    </div>
  );
}

export default function LandingSimple() {
  // Evento elegido en "Pídelo ahora" (puede ser "otro") y categoría que se ve en el catálogo
  const [eventId, setEventId] = useState('bodas');
  const [otherEvent, setOtherEvent] = useState('');
  const [group, setGroup] = useState('bodas');
  const [planId, setPlanId] = useState('interactiva');
  const [sheet, setSheet] = useState(null);

  const designs = useMemo(() => CATALOG_TEMPLATES.filter((t) => inGroup(t, group)).slice(0, 5), [group]);
  const sections = useMemo(
    () => PLAN_SECTIONS.map((sec) => ({ ...sec, items: designs.filter((t) => t.plan === sec.id) })).filter((sec) => sec.items.length),
    [designs]
  );
  const groupLabel = GROUPS.find((g) => g.id === group)?.label;
  // Los celulares de la portada muestran 3 diseños del evento que eligió (o una mezcla si es "Otro")
  const heroPhones = useMemo(() => {
    if (eventId === 'otro') return HERO_PHONES;
    const list = CATALOG_TEMPLATES.filter((t) => inGroup(t, eventId)).map((t) => t.scene);
    return list.length >= 3 ? [list[2], list[0], list[1]] : HERO_PHONES;
  }, [eventId]);
  const eventLabel = eventId === 'otro' ? otherEvent.trim() || 'Otro evento' : GROUPS.find((g) => g.id === eventId)?.label || '';

  const pickGroup = (id) => setGroup(id);
  const pickEvent = (id) => {
    setEventId(id);
    if (id !== 'otro') setGroup(id);
  };

  return (
    <div className="ls-root">
      <a href="#pedir" className="sr-skip-link">
        Saltar al pedido
      </a>

      <header className="ls-nav">
        <span className="flex items-center gap-2">
          <img src={BRAND_LOGO} srcSet={BRAND_LOGO_SRCSET} width={34} height={34} alt="Logo Eventos & Papel" className="ls-logo" />
          <span className="ls-brand">
            EVENTOS <span>&amp;</span> PAPEL
          </span>
        </span>
        <a href="#disenos" className="ls-nav-link">
          Ver diseños
        </a>
      </header>

      <main>
        {/* ------------------ 1. Pídelo ahora (lo primero que se ve) ------------------ */}
        <section id="pedir" className="ls-hero">
          <div className="ls-hero-text">
            <p className="ls-kicker">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Invitaciones digitales · Bolivia
            </p>
            <h1>
              Invitaciones que <em>emocionan</em> desde el primer toque
            </h1>
            <p>Elige qué celebras y tu plan. Te enviamos tu enlace y armas tu invitación desde el celular, lista para WhatsApp.</p>
            <ul className="ls-trust">
              <li>
                <Check className="h-4 w-4" aria-hidden="true" /> Sin apps
              </li>
              <li>
                <Check className="h-4 w-4" aria-hidden="true" /> Pago con QR
              </li>
              <li>
                <Check className="h-4 w-4" aria-hidden="true" /> Desde Bs 70
              </li>
            </ul>
          </div>

          <div className="ls-order">
            <p className="ls-badge">Pídelo ahora</p>

            <h2 className="ls-step">
              <b>1</b> ¿Qué vas a celebrar?
            </h2>
            <div className="ls-chips" role="group" aria-label="Tipo de evento">
              {EVENT_CHIPS.map((g) => {
                const Icon = GROUP_ICONS[g.icon] ?? Heart;
                return (
                  <button key={g.id} type="button" aria-pressed={eventId === g.id} onClick={() => pickEvent(g.id)} className="ls-chip">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{g.short}</span>
                  </button>
                );
              })}
            </div>

            {eventId === 'otro' && (
              <label className="ls-field mt-2">
                <span>¿Qué vas a celebrar?</span>
                <input
                  value={otherEvent}
                  onChange={(e) => setOtherEvent(e.target.value)}
                  maxLength={70}
                  autoFocus
                  placeholder="Ej. Bodas de plata, inauguración, despedida…"
                />
              </label>
            )}

            <h2 className="ls-step">
              <b>2</b> Elige tu plan
            </h2>
            <div className="ls-plans" role="radiogroup" aria-label="Plan">
              {PLANS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={planId === p.id}
                  onClick={() => {
                    setPlanId(p.id);
                    track('clic_paquete', { package_id: p.id, placement: 'pedir_ahora' });
                  }}
                  className={`ls-plan ls-plan--${p.id}`}
                >
                  {p.highlight && (
                    <span className="ls-plan-tag">
                      <Star className="h-3 w-3" aria-hidden="true" /> Más elegido
                    </span>
                  )}
                  <span className="ls-plan-head">
                    <span className="ls-radio" aria-hidden="true">{planId === p.id && <Check className="h-3.5 w-3.5" />}</span>
                    <span className="ls-plan-name">{p.name}</span>
                    <span className="ls-plan-price">
                      {p.listPriceBs && <s>Bs {p.listPriceBs}</s>}
                      {formatPriceBs(p.priceBs)}
                    </span>
                  </span>
                  <ul className="ls-plan-points">
                    {(PLAN_POINTS[p.id] || []).map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </button>
              ))}
            </div>

            <h2 className="ls-step">
              <b>3</b> Déjanos tu nombre
            </h2>
            <OrderForm event={eventLabel} planId={planId} />
            <p className="ls-fine">Pago único con QR. ¿Quieres algo especial? Lo vemos por WhatsApp.</p>
          </div>
          <div className="ls-phones" aria-hidden="true">
            {heroPhones.map((slug, i) => (
              <div key={slug} className={`ls-phone ls-phone--${i}`}>
                <span className="ls-phone-notch" />
                <div className="ls-phone-screen">
                  <TemplatePreview scene={slug} />
                </div>
              </div>
            ))}
            <span className="ls-spark ls-spark--a">✦</span>
            <span className="ls-spark ls-spark--b">✧</span>
            <span className="ls-spark ls-spark--c">✦</span>
          </div>
        </section>

        {/* ------------------ Qué trae cada invitación ------------------ */}
        <section className="ls-features" aria-label="Qué incluye cada invitación">
          {FEATURES.map((f) => (
            <span key={f.text} className="ls-feature">
              <f.icon className="h-4 w-4" aria-hidden="true" />
              {f.text}
            </span>
          ))}
        </section>

        {/* ------------------ 2. Cómo funciona (4 pasos) ------------------ */}
        <section className="ls-how-wrap" aria-labelledby="ls-how-title">
          <h2 id="ls-how-title" className="ls-h2">
            Así de <em>fácil</em>
          </h2>
          <div className="ls-how">
            {HOW_STEPS.map((s, i) => (
              <div key={s.title} className="ls-how-step">
                <span className="ls-how-num">{i + 1}</span>
                <span className="ls-how-ico">
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="ls-how-title">{s.title}</p>
                <p className="ls-how-text">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------ 3. Diseños: 5 por categoría ------------------ */}
        <section id="disenos" className="ls-catalog">
          <h2 className="ls-h2">
            Mira los <em>diseños</em>
          </h2>
          <p className="ls-sub">Toca tu tipo de evento. Los diseños están ordenados por plan y precio.</p>

          <div className="ls-tabs" role="tablist" aria-label="Tipo de evento">
            {GROUPS.map((g) => {
              const Icon = GROUP_ICONS[g.icon] ?? Heart;
              return (
                <button key={g.id} type="button" role="tab" aria-selected={group === g.id} onClick={() => pickGroup(g.id)} className="ls-tab">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{g.label}</span>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" aria-label={groupLabel} className="ls-sections">
            {sections.map((sec) => (
              <div key={sec.id} className={`ls-plan-sec ls-plan-sec--${sec.id}`}>
                <div className="ls-plan-sec-head">
                  <h3>{sec.title}</h3>
                  <span className="ls-plan-sec-price">
                    {sec.id === 'exclusivo' ? 'desde ' : ''}
                    {formatPriceBs(planPriceBs(sec.id))}
                  </span>
                  <p>{sec.text}</p>
                </div>
                <div className="ls-grid">
            {sec.items.map((t) => (
              <article key={t.id} className="ls-card">
                <Link to={t.route} className="ls-card-prev" aria-label={`Ver ${t.title}`} onClick={() => track('abrir_demo', { template_slug: t.id, placement: 'catalogo_imagen' })}>
                  <TemplatePreview scene={t.scene} />
                  <span className={`ls-price ls-price--${t.plan}`}>
                    {t.exclusive ? 'Exclusivo · desde ' : `${planName(t.plan)} · `}
                    {formatPriceBs(planPriceBs(t.plan))}
                  </span>
                </Link>
                <div className="ls-card-body">
                  <h3>{shortTitle(t.title)}</h3>
                  <div className="ls-card-actions">
                    <Link to={t.route} className="ls-btn ls-btn--light" onClick={() => track('abrir_demo', { template_slug: t.id, placement: 'catalogo_boton' })}>
                      <Eye className="h-5 w-5" aria-hidden="true" />
                      <span className="sr-only">Ver diseño</span>
                    </Link>
                    <button
                      type="button"
                      className="ls-btn ls-btn--wa"
                      onClick={() => {
                        setSheet(t);
                        track('ver_plantilla', { template_slug: t.id, placement: 'la_quiero' });
                      }}
                    >
                      <WhatsAppIcon className="h-4 w-4" aria-hidden="true" />
                      <span>La quiero</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------ 4. Preguntas (pocas y cortas) ------------------ */}
        <section className="ls-faq" aria-labelledby="ls-faq-title">
          <h2 id="ls-faq-title" className="ls-h2">Preguntas frecuentes</h2>
          {FAQ_ITEMS.filter((f) => ['cambios', 'pago-qr', 'vigencia', 'confirmacion'].includes(f.id)).map((f) => (
            <details key={f.id} className="ls-q">
              <summary>
                <span>{f.question}</span>
                <ChevronDown className="h-5 w-5 shrink-0" aria-hidden="true" />
              </summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </section>
      </main>

      <section className="ls-cta">
        <h2>¿Lista tu fecha? Hagamos tu invitación</h2>
        <p>Te respondemos por WhatsApp y en minutos tienes tu enlace para armarla.</p>
        <a href="#pedir" className="ls-btn ls-btn--wa">
          <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
          <span>Pedir mi invitación</span>
        </a>
      </section>

      <footer className="ls-foot">
        <span className="ls-foot-brand">
          <img src={BRAND_LOGO} srcSet={BRAND_LOGO_SRCSET} width={28} height={28} alt="" className="ls-logo" />
          Eventos &amp; Papel
        </span>
        <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5">
          <TikTokIcon className="h-4 w-4" aria-hidden="true" /> TikTok
        </a>
        <Link to="/privacidad">Privacidad</Link>
        <Link to="/terminos">Términos</Link>
        <Link to="/panel">Mi panel</Link>
        <p>© {new Date().getFullYear()} Eventos &amp; Papel · Bolivia</p>
      </footer>

      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="ls-fab"
        aria-label="Escríbenos por WhatsApp"
        onClick={() => track('clic_whatsapp', { placement: 'flotante' })}
      >
        <WhatsAppIcon className="h-6 w-6" aria-hidden="true" />
      </a>

      {sheet && <TemplateSheet template={sheet} event={groupLabel} onClose={() => setSheet(null)} />}
    </div>
  );
}
