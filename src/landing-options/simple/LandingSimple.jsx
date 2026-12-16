import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, Crown, Cake, PartyPopper, Baby, GraduationCap, TreePine, Briefcase, Check, Eye, X,
  MessageCircle, Link2, PenLine, QrCode, ChevronDown, Star
} from 'lucide-react';
import { BRAND_LOGO, BRAND_LOGO_SRCSET, TIKTOK_URL, whatsappUrl } from '../shared/contact';
import { CATEGORIES, CATALOG_TEMPLATES, inGroup } from '../shared/templates';
import { PRICING_PACKAGES, PLAN_IDS, FAQ_ITEMS, formatPriceBs, planPriceBs, planName } from '../shared/pricing';
import TemplatePreview from '../shared/TemplatePreview';
import { WhatsAppIcon, TikTokIcon } from '../shared/Icons';
import { track } from '../shared/analytics';
import '../shared/shared.css';
import './landing-simple.css';

const GROUP_ICONS = { Heart, Crown, Cake, PartyPopper, Baby, GraduationCap, TreePine, Briefcase };
const GROUPS = CATEGORIES.filter((c) => c.id !== 'todos');
const PLANS = PLAN_IDS.map((id) => PRICING_PACKAGES.find((p) => p.id === id)).filter(Boolean);

/** Lo esencial de cada plan, en palabras simples (3 líneas como máximo). */
const PLAN_POINTS = {
  basica: ['Diseño a elegir del plan Básica', 'Confirmación por WhatsApp', 'Hasta 6 fotos, mapa y cuenta regresiva'],
  interactiva: ['Diseños Básica e Interactiva', 'Lista de quién confirma, hasta 100 invitados', 'Música de fondo y 6 fotos'],
  premium: ['Todos los diseños del catálogo', 'Hasta 250 invitados y lista en Excel', 'Música y hasta 8 fotos'],
};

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

function buildMessage({ name, group, planId, template }) {
  const parts = [`Hola Eventos & Papel, soy ${name.trim()}.`];
  const event = group ? GROUPS.find((g) => g.id === group)?.label : '';
  if (template) {
    parts.push(
      `Quiero el diseño "${template.title}"${event ? ` para mi ${event.toLowerCase()}` : ''} (${template.exclusive ? 'diseño exclusivo, desde' : `plan ${planName(template.plan)},`} ${formatPriceBs(planPriceBs(template.plan))}).`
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
function OrderForm({ group, planId, template = null, onSent }) {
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
    const event = GROUPS.find((g) => g.id === group)?.label || '';
    // Se guarda la solicitud (le llega el aviso al administrador) sin hacer esperar a la persona
    try {
      fetch('/api/request-invitation', {
        method: 'POST',
        keepalive: true,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          whatsapp,
          event_type: event,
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
    window.location.href = whatsappUrl(buildMessage({ name, group, planId, template }));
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
function TemplateSheet({ template, group, onClose }) {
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
        <OrderForm group={group} template={template} />
      </div>
    </div>
  );
}

export default function LandingSimple() {
  const [group, setGroup] = useState('bodas');
  const [planId, setPlanId] = useState('interactiva');
  const [sheet, setSheet] = useState(null);

  const designs = useMemo(() => CATALOG_TEMPLATES.filter((t) => inGroup(t, group)).slice(0, 5), [group]);
  const groupLabel = GROUPS.find((g) => g.id === group)?.label;

  const pickGroup = (id) => {
    setGroup(id);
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
            <h1>Invitaciones digitales para enviar por WhatsApp</h1>
            <p>Elige qué celebras y tu plan. Te enviamos tu enlace y armas tu invitación desde el celular.</p>
          </div>

          <div className="ls-order">
            <p className="ls-badge">Pídelo ahora</p>

            <h2 className="ls-step">
              <b>1</b> ¿Qué vas a celebrar?
            </h2>
            <div className="ls-chips" role="group" aria-label="Tipo de evento">
              {GROUPS.map((g) => {
                const Icon = GROUP_ICONS[g.icon] ?? Heart;
                return (
                  <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => pickGroup(g.id)} className="ls-chip">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{g.short}</span>
                  </button>
                );
              })}
            </div>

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
            <OrderForm group={group} planId={planId} />
            <p className="ls-fine">Pago único con QR. ¿Quieres algo especial? Lo vemos por WhatsApp.</p>
          </div>
        </section>

        {/* ------------------ 2. Cómo funciona (4 pasos) ------------------ */}
        <section className="ls-how" aria-label="Cómo funciona">
          {HOW_STEPS.map((s, i) => (
            <div key={s.title} className="ls-how-step">
              <span className="ls-how-ico">
                <s.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="ls-how-title">
                  {i + 1}. {s.title}
                </p>
                <p className="ls-how-text">{s.text}</p>
              </div>
            </div>
          ))}
        </section>

        {/* ------------------ 3. Diseños: 5 por categoría ------------------ */}
        <section id="disenos" className="ls-catalog">
          <h2 className="ls-h2">Mira los diseños</h2>
          <p className="ls-sub">Toca tu tipo de evento. Cada diseño muestra su precio.</p>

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

          <div className="ls-grid" role="tabpanel" aria-label={groupLabel}>
            {designs.map((t) => (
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

      <footer className="ls-foot">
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

      {sheet && <TemplateSheet template={sheet} group={group} onClose={() => setSheet(null)} />}
    </div>
  );
}
