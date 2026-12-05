import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

/**
 * Política de privacidad para los datos mínimos recopilados en las confirmaciones (RSVP).
 */
export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-[#fff8f1] text-[#1b1230] px-5 py-16 md:py-24 font-sans">
      <div className="mx-auto max-w-3xl rounded-3xl border-2 border-[#1b1230] bg-white p-6 sm:p-10 shadow-[8px_8px_0_#1b1230]">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1b1230] bg-[#ffc93c] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.16em]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Privacidad
        </span>

        <h1 className="mt-4 font-serif text-3xl sm:text-4xl font-extrabold leading-tight">
          Política de privacidad de confirmaciones (RSVP)
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#5d5470]">
          En <strong>Eventos &amp; Papel</strong> recopilamos únicamente los datos mínimos necesarios para
          ayudar a los anfitriones a organizar la asistencia de su evento.
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#1b1230]">
          <section>
            <h2 className="font-serif text-xl font-bold">1. Qué datos recopilamos</h2>
            <p className="mt-1.5 text-[#5d5470]">
              Cuando confirmas tu asistencia en una invitación digital guardamos solo tu nombre, si
              asistirás o no, la cantidad de personas, tus restricciones alimentarias (si decides
              indicarlas) y el mensaje opcional para los anfitriones. No solicitamos correo electrónico,
              dirección personal ni número de teléfono en el formulario.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">2. Para qué se utilizan</h2>
            <p className="mt-1.5 text-[#5d5470]">
              Exclusivamente para confirmar cupos, organizar mesas y atender restricciones alimentarias
              del evento al que fuiste invitado. Nunca vendemos ni compartimos estos datos con terceros
              para publicidad.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">3. Quién puede ver tus datos</h2>
            <p className="mt-1.5 text-[#5d5470]">
              El acceso a la lista de invitados y confirmaciones está restringido mediante reglas de
              seguridad a nivel de fila (RLS) únicamente al organizador del evento. Otros invitados no
              pueden consultar tus respuestas ni listar la lista de invitados.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">4. Modificación o eliminación</h2>
            <p className="mt-1.5 text-[#5d5470]">
              Si recibiste un enlace personalizado puedes actualizar tu respuesta directamente desde la
              misma invitación. También puedes solicitar la eliminación de tu confirmación comunicándote
              con los anfitriones o con Eventos &amp; Papel.
            </p>
          </section>
        </div>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1b1230] bg-[#6742f5] px-6 py-3 text-xs font-extrabold text-white shadow-[4px_4px_0_#1b1230]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver a Eventos &amp; Papel</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
