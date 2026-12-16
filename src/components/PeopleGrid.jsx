import FramedPhoto from './FramedPhoto';

/** Títulos por defecto de las secciones de personas. */
export const PEOPLE_TITLES = { family: 'Familia', sponsors: 'Padrinos' };

/**
 * Personas de Familia o Padrinos: foto en marco (o iniciales), rol y nombre.
 * 1 persona: grande y centrada; 2 o más: 2 por fila en el celular (3 en pantallas anchas cuando son
 * muchas), con la última fila centrada. `nameClass` / `roleClass` dan la tipografía de cada diseño.
 */
export default function PeopleGrid({ group, themeColor, themeInk = null, nameClass = '', roleClass = '' }) {
  const people = group?.people || [];
  if (!people.length) return null;
  const single = people.length === 1;
  // Filas centradas: si queda una persona sola en la última fila, va al centro (nunca en una esquina)
  const itemWidth = single ? 'w-full' : people.length >= 5 ? 'w-1/2 sm:w-1/3' : 'w-1/2';
  const photoWidth = single ? 'w-40 sm:w-48' : people.length > 4 ? 'w-[5.5rem] sm:w-28' : 'w-28 sm:w-32';
  return (
    <ul className="flex flex-wrap justify-center gap-y-5">
      {people.map((person, i) => (
        <li key={`${person.name || person.photo}-${i}`} className={`flex min-w-0 flex-col items-center px-2 text-center ${itemWidth}`}>
          <FramedPhoto
            src={person.photo}
            name={person.name}
            frame={person.frame || group.frame}
            color={group.color}
            themeColor={themeColor}
            themeInk={themeInk}
            x={person.x}
            y={person.y}
            zoom={person.zoom}
            tilt={i % 2 ? 3 : -3}
            delay={120 + i * 90}
            className={photoWidth}
          />
          {person.role && <p className={`mt-3 text-xs uppercase tracking-[0.14em] opacity-80 [overflow-wrap:anywhere] ${roleClass}`}>{person.role}</p>}
          {person.name && (
            <p className={`${person.role ? 'mt-0.5' : 'mt-3'} text-sm font-semibold leading-snug [overflow-wrap:anywhere] ${nameClass}`}>{person.name}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
