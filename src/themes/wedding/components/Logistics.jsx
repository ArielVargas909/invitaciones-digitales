import { useState } from 'react';
import { Heart, Sparkles, Gift, Users } from 'lucide-react';
import config from '../data/config.json';
import Countdown from './Countdown';

export default function Logistics({ data = config }) {
  const event = data?.event || config.event;
  // En una invitación real del panel `data` trae parents/giftRegistry vacíos a propósito: no se usan los de la demo
  const parents = data ? data.parents : config.parents;
  const giftRegistry = data ? data.giftRegistry : config.giftRegistry;
  const notes = (data && data.notes) || [];
  const hasParents = Boolean(parents?.brideParents?.length || parents?.groomParents?.length);

  const [blessingSent, setBlessingSent] = useState(false);

  return (
    <section className="relative z-10 min-h-full w-full flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-2xl space-y-6">
        {/* Cuenta Regresiva Aislada */}
        <div className="wedding-card wedding-stagger-floral rounded-[28px] p-6 sm:p-8 text-center">
          <span className="text-[11px] uppercase tracking-[0.3em] text-[#967334] font-semibold">
            Cuenta Regresiva
          </span>
          <h2 className="wedding-serif text-2xl sm:text-3xl font-semibold text-[#3B2E32] mt-1">
            Falta muy poco para nuestro gran día
          </h2>
          <p className="whitespace-pre-line text-xs sm:text-sm text-[#756268] mt-2 max-w-md mx-auto">
            {event.message}
          </p>

          <Countdown targetDate={event.date} />
        </div>

        {/* Padres y Padrinos */}
        {(hasParents || parents?.godparents?.length > 0) && (
        <div className="wedding-card wedding-stagger-names rounded-[28px] p-6 sm:p-8">
          <div className="flex items-center justify-center gap-2 text-[#967334] mb-4">
            <Users className="w-4 h-4" />
            <span className="text-[11px] uppercase tracking-[0.28em] font-semibold">
              Con la Bendición de Nuestras Familias
            </span>
          </div>

          {hasParents && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-center">
            <div className="p-4 rounded-2xl bg-[#FAF6F0]/75 border border-[#D8A7B1]/35">
              <h3 className="wedding-serif text-lg font-semibold text-[#3B2E32] mb-2">
                Padres de la Novia
              </h3>
              {(parents.brideParents || []).map((name, i) => (
                <p key={i} className="text-xs sm:text-sm text-[#5A464C] leading-relaxed">
                  {name}
                </p>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF6F0]/75 border border-[#D8A7B1]/35">
              <h3 className="wedding-serif text-lg font-semibold text-[#3B2E32] mb-2">
                Padres del Novio
              </h3>
              {(parents.groomParents || []).map((name, i) => (
                <p key={i} className="text-xs sm:text-sm text-[#5A464C] leading-relaxed">
                  {name}
                </p>
              ))}
            </div>
          </div>
          )}

          {parents.godparents?.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[#C5A059]/25 text-center space-y-1">
              {parents.godparents.map((godparent, idx) => (
                <p key={idx} className="text-xs text-[#756268]">
                  {godparent}
                </p>
              ))}
            </div>
          )}
        </div>
        )}

        {/* Detalle de Cariño y Brindis Interactivo */}
        <div className="wedding-card wedding-stagger-date rounded-[28px] p-6 sm:p-8 text-center">
          {giftRegistry && (
          <>
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F4E3E6] text-[#B67686] mb-3">
            <Gift className="w-5 h-5" />
          </div>
          <h3 className="wedding-serif text-xl sm:text-2xl font-semibold text-[#3B2E32]">
            {giftRegistry.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#756268] mt-1.5 max-w-lg mx-auto leading-relaxed">
            {giftRegistry.description}
          </p>

          {giftRegistry.bankName && (
          <div className="mt-4 inline-block rounded-2xl bg-[#FAF6F0] border border-[#C5A059]/35 px-5 py-3 text-xs text-[#5A464C]">
            <p className="font-semibold text-[#3B2E32]">{giftRegistry.bankName}</p>
            <p className="mt-0.5">{giftRegistry.accountHolder}</p>
            <p className="font-mono text-[#967334] mt-0.5">Cta: {giftRegistry.accountNumber}</p>
          </div>
          )}
          </>
          )}

          {notes.length > 0 && (
            <div className="mt-4 space-y-1 text-xs sm:text-sm text-[#756268] [overflow-wrap:anywhere]">
              {notes.map((note) => <p key={note}>{note}</p>)}
            </div>
          )}

          <div className="mt-5">
            <button
              type="button"
              onClick={() => setBlessingSent(true)}
              className="wedding-btn-gold px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold"
            >
              {blessingSent ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>¡Gracias por tus buenos deseos!</span>
                </>
              ) : (
                <>
                  <Heart className="w-4 h-4" />
                  <span>Brindar por los Novios</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
