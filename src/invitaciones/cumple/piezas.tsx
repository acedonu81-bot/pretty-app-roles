import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PLANTILLA } from '@/invitaciones/plantillas';
import { ejemploDe } from '@/invitaciones/Formulario';
import { guardarBorrador, leerBorrador } from '@/invitaciones/borrador';
import Portada from '@/invitaciones/Portada';
import { LIMITES, type DatosInvitacion, type IdPlantilla } from '@/invitaciones/reglas';
import { seCobra } from '@/invitaciones/cobro';
import { logEvent } from '@/lib/track';

export const RUTA = '/invitaciones/cumpleanos';
export const medirCumple = (detalle: string) => void logEvent('cta_click', RUTA, `inv_cumple ${detalle}`);

export type Grupo = 'adultos' | 'ninos';
export const DISENOS: Record<Grupo, IdPlantilla[]> = {
  adultos: ['espejos', 'hinchable', 'bodegon', 'cabina', 'gala', 'piscina', 'cartel', 'eclipse', 'embarque'],
  ninos: ['papel', 'arcade', 'hinchable', 'piscina'],
};
// Algunos diseños traen de ejemplo un aniversario o una despedida: aquí todo son cumpleaños.
const EJEMPLO: Record<Grupo, Partial<Record<IdPlantilla, [string, string, string]>>> = {
  adultos: { cartel: ['Marta', '35', '21:00'], eclipse: ['Lucía', '40', '20:30'], embarque: ['Álvaro', '33', '13:30'] },
  ninos: { hinchable: ['Vega', '7', '17:00'], piscina: ['Bruno', '9', '12:00'] },
};

export function datosDe(id: IdPlantilla, grupo: Grupo, nombre = '', edad = ''): DatosInvitacion {
  const [n, e, h] = EJEMPLO[grupo][id] ?? [];
  const base = ejemploDe(PLANTILLA[id]);
  // Con nombre escrito y sin edad no se enseña la del ejemplo: no sería la suya.
  return { ...base, tipo: 'Cumpleaños', hora: h ?? base.hora, nombre: nombre.trim() || n || base.nombre, edad: edad || (nombre.trim() ? '' : e || base.edad) };
}

/** Deja el creador con el diseño, el nombre y la edad ya puestos, sin borrar lo demás que hubiera. */
export function preparar(plantilla: IdPlantilla, nombre = '', edad = '') {
  const b = leerBorrador();
  guardarBorrador({ ...b, plantilla, datos: { ...b.datos, tipo: 'Cumpleaños', nombre: nombre.trim() || b.datos.nombre, edad: edad || b.datos.edad } });
  medirCumple(`diseno=${plantilla}`);
}

export const soloEdad = (v: string) => v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 3);

/** Se pinta al acercarse: once diseños de golpe pesan demasiado en el móvil. */
export function Perezosa({ id, datos }: { id: IdPlantilla; datos: DatosInvitacion }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cerca, setCerca] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setCerca(true); o.disconnect(); } }, { rootMargin: '300px' });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return <div ref={ref} className="hueco">{cerca && <Portada plantilla={id} datos={datos} />}</div>;
}

export function CamposNombre({ nombre, edad, ponNombre, ponEdad }: { nombre: string; edad: string; ponNombre: (v: string) => void; ponEdad: (v: string) => void }) {
  return (
    <div className="campos">
      <label>¿Quién cumple?<input value={nombre} maxLength={LIMITES.nombre} autoComplete="off" placeholder="Su nombre" onChange={e => ponNombre(e.target.value)} /></label>
      <label>¿Cuántos?<input value={edad} inputMode="numeric" autoComplete="off" placeholder="Edad" onChange={e => ponEdad(soloEdad(e.target.value))} /></label>
    </div>
  );
}

export function Cabecera() {
  return <header className="cab"><Link className="marca" to="/">XPEAK</Link>{/* Enlace normal: es otra entrada de la web, sin Google ni Meta. */}<a href="/mis-invitaciones">Mis invitaciones</a></header>;
}

function Galeria({ grupo, nombre, edad, hacer }: { grupo: Grupo; nombre: string; edad: string; hacer: (id: IdPlantilla) => void }) {
  return (
    <ul className={`gal ${grupo}`}>
      {DISENOS[grupo].map(id => (
        <li key={id}><button type="button" onClick={() => hacer(id)} aria-label={`Hacer la invitación con el diseño ${PLANTILLA[id].nombre}`}>
          <Perezosa id={id} datos={datosDe(id, grupo, nombre, edad)} /><b>{PLANTILLA[id].nombre}</b>
        </button></li>
      ))}
    </ul>
  );
}

const PREGUNTAS = [
  ...(seCobra() ? [] : [['¿Son gratis?', 'Sí. No pedimos tarjeta. Solo tu correo, para mandarte la entrada a tu lista de invitados.']]),
  ['¿Cómo la mando por WhatsApp?', 'Al crearla tienes un botón que abre WhatsApp con el enlace. Eliges el grupo o la persona y la envías.'],
  ['¿Mis invitados tienen que instalar algo?', 'No. Tocan el enlace, ven la invitación y dicen si vienen.'],
  ['¿Puedo cambiar la hora o el sitio después?', 'Sí. Lo cambias y el enlace que ya mandaste enseña lo nuevo.'],
  ['¿Qué pongo si es el cumpleaños de un niño?', 'Solo su nombre de pila. Los datos de los invitados se borran 30 días después de la fiesta.'],
];

/** Lo que va debajo de la portada. */
export function Resto({ nombre, edad, hacer }: { nombre: string; edad: string; hacer: (id: IdPlantilla) => void }) {
  return (
    <>
      <div className="ancho">
        {(['adultos', 'ninos'] as const).map(g => (
          <section key={g} className="sec" aria-labelledby={`g-${g}`}>
            <h2 id={`g-${g}`}>{g === 'adultos' ? 'Invitaciones de cumpleaños para adultos' : 'Invitaciones de cumpleaños infantiles'}</h2>
            <p className="bajo">{g === 'adultos' ? 'Toca la que más te guste y cambia lo que quieras.' : 'De 1 a 11 años. Las capas del fondo del mar se abren y el robot salta.'}</p>
            <Galeria grupo={g} nombre={nombre} edad={edad} hacer={hacer} />
          </section>
        ))}
      </div>
      <section className="como"><div className="ancho">
        <h2>De aquí al grupo de WhatsApp</h2>
        <ol>
          <li><b>Elige el diseño</b><span>Pon nombre, día, hora y sitio. Lo ves al momento.</span></li>
          <li><b>Mándala</b><span>Por WhatsApp, a un grupo o persona a persona.</span></li>
          <li><b>Mira quién viene</b><span>Cada respuesta sale en tu lista, con acompañantes.</span></li>
        </ol>
      </div></section>
      <section className="ancho pide" aria-labelledby="pide">
        <h2 id="pide">¿Y quién anima la fiesta?</h2>
        <p className="bajo">Di el día y la ciudad. Te contestan con su precio y eliges tú.</p>
        <div className="dos">
          <Link to="/contratar-dj" onClick={() => medirCumple('pide=dj')}><b>Un DJ</b><span>Para fiestas de adultos</span></Link>
          <Link to="/contratar-mago" onClick={() => medirCumple('pide=mago')}><b>Un mago</b><span>Para niños y mayores</span></Link>
          <Link to="/contratar-animador" onClick={() => medirCumple('pide=animador')}><b>Un animador</b><span>Para cumpleaños infantiles</span></Link>
        </div>
      </section>
      <section className="ancho preg" aria-labelledby="preg">
        <h2 id="preg">Preguntas</h2>
        <div>{PREGUNTAS.map(([p, r]) => <details key={p}><summary>{p}</summary><p>{r}</p></details>)}</div>
        <p className="otra">¿Celebráis otra cosa? <Link to="/invitaciones">Mira las invitaciones para cualquier fiesta</Link></p>
      </section>
    </>
  );
}
