import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight, ArrowUpRight, Layers } from 'lucide-react';
import { TEMPLATES, categoryLabel } from '../shared/templates';
import { whatsappForTemplate } from '../shared/contact';
import { track } from '../shared/analytics';
import TemplatePreview from '../shared/TemplatePreview';
import { WhatsAppIcon } from '../shared/Icons';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Construye paquetes curados de 5 plantillas seguidas para comparar de un solo vistazo.
 */
function buildPackagesOfFive() {
  const packages = [];

  const presets = [
    {
      id: 'destacados',
      shortName: 'Destacados',
      name: 'Paquete 1 · Destacados Variados',
      subtitle: '5 estilos estrella de distintas celebraciones',
      filter: (t) =>
        ['boda-cortina', 'quince-gala', 'cumpleanos-party', 'graduacion-secundaria', 'navidad-esfera'].includes(t.id)
    },
    {
      id: 'bodas',
      shortName: 'Bodas',
      name: 'Paquete 2 · Bodas & Aniversario',
      subtitle: '5 diseños nupciales y románticos',
      filter: (t) => t.category === 'bodas' || t.category === 'aniversario'
    },
    {
      id: 'quince',
      shortName: '15 Años',
      name: 'Paquete 3 · 15 Años & Gala',
      subtitle: '5 estilos mágicos y de gala para Quinceañeras',
      filter: (t) => t.category === 'quince'
    },
    {
      id: 'cumple-infantil',
      shortName: 'Cumpleaños',
      name: 'Paquete 4 · Cumpleaños & Infantiles',
      subtitle: '5 diseños festivos llenos de color',
      filter: (t) => t.category === 'cumpleanos' || t.category === 'infantil'
    },
    {
      id: 'graduacion',
      shortName: 'Graduación',
      name: 'Paquete 5 · Graduaciones',
      subtitle: '5 estilos académicos para colegio y universidad',
      filter: (t) => t.category === 'graduacion'
    },
    {
      id: 'baby-familia',
      shortName: 'Baby Shower',
      name: 'Paquete 6 · Baby Shower & Bautizo',
      subtitle: '5 diseños tiernos para celebrar en familia',
      filter: (t) => t.category === 'familia'
    },
    {
      id: 'tematicas-navidad',
      shortName: 'Temáticas & Navidad',
      name: 'Paquete 7 · Temáticas & Festividades',
      subtitle: '5 invitaciones para fiestas temáticas y Navidad',
      filter: (t) => t.category === 'tematica' || t.category === 'festividades' || t.category === 'navidad'
    },
    {
      id: 'corporativo',
      shortName: 'Corporativo',
      name: 'Paquete 8 · Eventos Corporativos',
      subtitle: '5 diseños ejecutivos para empresas y galas',
      filter: (t) => t.category === 'corporativo'
    }
  ];

  presets.forEach((preset) => {
    const items = TEMPLATES.filter(preset.filter).slice(0, 5);
    if (items.length > 0) {
      packages.push({
        id: preset.id,
        shortName: preset.shortName,
        name: preset.name,
        subtitle: preset.subtitle,
        items
      });
    }
  });

  return packages;
}

const QuickSampleModal = memo(function QuickSampleModal({ open, onClose, onOpenDemo }) {
  const packages = useMemo(() => buildPackagesOfFive(), []);
  const [pkgIndex, setPkgIndex] = useState(0);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const navigatingAwayRef = useRef(false);

  // Gestión de foco accesible: enfoque inicial, focus trap, Escape, bloqueo de scroll y retorno de foco
  useEffect(() => {
    if (!open) return undefined;

    navigatingAwayRef.current = false;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key !== 'Tab') return;

      const container = dialogRef.current;
      if (!container) return;

      const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el instanceof HTMLElement && el.offsetParent !== null
      );
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !container.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (!navigatingAwayRef.current && previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const currentPkg = packages[pkgIndex] || packages[0];
  const prevPkg = () => setPkgIndex((i) => (i - 1 + packages.length) % packages.length);
  const nextPkg = () => setPkgIndex((i) => (i + 1) % packages.length);

  const handleDemoClick = (tpl) => {
    track('abrir_demo', { placement: 'quick_sample_modal', template_slug: tpl.id, category: tpl.category });
    navigatingAwayRef.current = true;
    if (onOpenDemo) onOpenDemo();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-[#1b1230]/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-sample-title"
      aria-describedby="quick-sample-subtitle"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="ff-quick-modal relative flex h-[94dvh] sm:h-auto sm:max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border-t-2 sm:border-2 border-[#1b1230] bg-[#fff8f1] sm:shadow-[8px_8px_0_#1b1230]"
      >
        {/* Encabezado limpio y responsivo */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#1b1230] bg-white px-3.5 py-2.5 sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1b1230] bg-[#ffc93c] text-[#1b1230]"
            >
              <Layers className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#c82848]">
                Muestra Rápida · Paquete {pkgIndex + 1} de {packages.length}
              </span>
              <h2
                id="quick-sample-title"
                className="truncate font-serif text-base font-extrabold leading-tight text-[#1b1230] sm:text-2xl"
              >
                {currentPkg.name}
              </h2>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar muestra rápida"
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1b1230] bg-[#c82848] text-white shadow-[2px_2px_0_#1b1230] transition active:scale-95"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Selector horizontal deslizable de paquetes */}
        <div
          role="group"
          aria-label="Seleccionar paquete de plantillas"
          className="flex gap-1.5 overflow-x-auto border-b-2 border-[#1b1230] bg-[#fff1f4] px-3 py-2 sm:px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {packages.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={idx === pkgIndex}
              onClick={() => setPkgIndex(idx)}
              className={`shrink-0 rounded-full border-2 border-[#1b1230] px-3 py-1 text-[11px] sm:text-xs font-extrabold transition ${
                idx === pkgIndex
                  ? 'bg-[#ffc93c] text-[#1b1230] shadow-[2px_2px_0_#1b1230]'
                  : 'bg-white text-[#5d5470] hover:bg-neutral-100'
              }`}
            >
              {p.shortName}
            </button>
          ))}
        </div>

        {/* Contenido:
            - En móvil (< lg): 5 filas horizontales compactas que caben juntas en la pantalla sin scroll interminable.
            - En escritorio (lg): 5 columnas verticales seguidas. */}
        <div className="flex-1 overflow-y-auto px-3 py-2.5 sm:p-5">
          <p
            id="quick-sample-subtitle"
            className="mb-2.5 text-center text-[11px] font-semibold text-[#5d5470] sm:mb-4 sm:text-sm"
          >
            {currentPkg.subtitle}
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5 sm:gap-4">
            {currentPkg.items.map((tpl, i) => (
              <div
                key={tpl.id}
                className="flex flex-row sm:flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#1b1230] bg-white shadow-[3px_3px_0_#1b1230] sm:shadow-[4px_4px_0_#1b1230]"
              >
                {/* Vista parcial/recortada en vivo */}
                <Link
                  to={tpl.route}
                  onClick={() => handleDemoClick(tpl)}
                  aria-label={`Ver demo ${tpl.title}`}
                  className="relative w-[118px] min-h-[96px] sm:w-full sm:h-44 shrink-0 overflow-hidden border-r-2 sm:border-r-0 sm:border-b-2 border-[#1b1230]"
                >
                  <TemplatePreview scene={tpl.scene} />
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-1.5 z-10 rounded-full border border-[#1b1230] bg-[#ffc93c] px-1.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold text-[#1b1230]"
                  >
                    #{i + 1}
                  </span>
                </Link>

                {/* Información y botones de acción */}
                <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3 min-w-0">
                  <div>
                    <span className="ff-pill !text-[9px] sm:!text-[10px] !px-2 !py-0.5">
                      {categoryLabel(tpl.category)}
                    </span>
                    <h3 className="mt-1 font-serif text-xs sm:text-sm font-bold leading-snug text-[#1b1230] line-clamp-1 sm:line-clamp-2">
                      {tpl.title}
                    </h3>
                  </div>

                  <div className="mt-2 flex flex-row sm:flex-col gap-1.5">
                    <Link
                      to={tpl.route}
                      onClick={() => handleDemoClick(tpl)}
                      className="ff-btn flex-1 !px-2.5 !py-1.5 !text-[10px] sm:!text-[11px] !shadow-[2px_2px_0_#ffc93c]"
                    >
                      <span>Ver demo</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </Link>
                    <a
                      href={whatsappForTemplate(tpl.title, tpl.exclusive)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        track('clic_whatsapp', {
                          placement: 'quick_sample_modal',
                          template_slug: tpl.id,
                          category: tpl.category,
                        })
                      }
                      className="ff-btn ff-btn--green flex-1 !px-2.5 !py-1.5 !text-[10px] sm:!text-[11px] !shadow-[2px_2px_0_#1b1230]"
                    >
                      <WhatsAppIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Cotizar</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Barra inferior fija para cambiar de paquete cómodamente con el pulgar en celular */}
        <div className="flex items-center justify-between gap-2 border-t-2 border-[#1b1230] bg-white px-3.5 py-2.5 sm:px-6 sm:py-3">
          <button
            type="button"
            onClick={prevPkg}
            className="ff-btn !px-3.5 !py-2 !text-xs"
            aria-label="Paquete anterior"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Anterior</span>
          </button>

          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d5470]" aria-live="polite">
            {pkgIndex + 1} / {packages.length}
          </span>

          <button
            type="button"
            onClick={nextPkg}
            className="ff-btn !bg-[#6742f5] !px-4 !py-2 !text-xs"
          >
            <span>Siguiente paquete de 5</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
});

export default QuickSampleModal;
