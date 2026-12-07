import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, MessageCircle } from 'lucide-react';
import { LEGAL_META, TERMS_SECTIONS } from '../landing-options/shared/legal';
import { whatsappUrl } from '../landing-options/shared/contact';

/**
 * Términos y condiciones editables para Eventos & Papel.
 */
export default function TermsOfService() {
  const supportHref = whatsappUrl(
    'Hola Eventos & Papel, tengo una consulta sobre los términos del servicio o sobre el borrado de datos.'
  );

  return (
    <main className="min-h-screen bg-[#fff8f1] text-[#1b1230] px-5 py-16 md:py-24 font-sans">
      <div className="mx-auto max-w-3xl rounded-3xl border-2 border-[#1b1230] bg-white p-6 sm:p-10 shadow-[8px_8px_0_#1b1230]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.16em]">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Términos
          </span>
          <span className="text-xs font-semibold text-[#5d5470]">
            Actualizado: {LEGAL_META.lastUpdated}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-3xl sm:text-4xl font-extrabold leading-tight">
          Términos y condiciones del servicio
        </h1>

        <p
          role="note"
          className="mt-4 rounded-2xl border-2 border-dashed border-[#1b1230]/40 bg-[#fff8f1] p-3.5 text-xs font-semibold leading-relaxed text-[#5d5470]"
        >
          {LEGAL_META.templateNotice}
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#1b1230]">
          {TERMS_SECTIONS.map((section) => (
            <section key={section.id}>
              <h2 className="font-serif text-xl font-bold">{section.title}</h2>
              <p className="mt-1.5 text-[#5d5470]">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-7 rounded-2xl border-2 border-[#1b1230] bg-[#fff8f1] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[#1b1230]">
            <p className="font-extrabold">¿Tienes dudas sobre tu pedido o tus datos?</p>
            <p className="mt-0.5 text-[#5d5470]">
              Escríbenos por WhatsApp y te ayudamos directamente.
            </p>
          </div>
          <a
            href={supportHref}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#25d366] px-4 py-2.5 text-xs font-extrabold text-[#1b1230] shadow-[3px_3px_0_#1b1230]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Contactar por WhatsApp</span>
          </a>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-6 py-3 text-xs font-extrabold text-white shadow-[4px_4px_0_#1b1230]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver a {LEGAL_META.brandName}</span>
          </Link>
          <Link to="/privacidad" className="text-xs font-extrabold text-[#6742f5] underline">
            Ver política de privacidad
          </Link>
        </div>
      </div>
    </main>
  );
}
