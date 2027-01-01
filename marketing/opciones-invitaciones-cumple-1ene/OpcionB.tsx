import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { PLANTILLA } from '@/invitaciones/plantillas';
import Portada from '@/invitaciones/Portada';
import type { IdPlantilla } from '@/invitaciones/reglas';
import { Cabecera, datosDe, hacer, Resto } from './comun';

const EDADES = [1, 5, 10, 18, 30, 40, 50, 60];
// Qué enseñar primero según los años.
const PARA = (e: number): IdPlantilla[] => e <= 3 ? ['papel', 'hinchable', 'piscina'] : e <= 11 ? ['papel', 'arcade', 'hinchable'] : e <= 17 ? ['hinchable', 'arcade', 'piscina']
  : e <= 29 ? ['cabina', 'espejos', 'piscina'] : e <= 44 ? ['espejos', 'cartel', 'embarque'] : e <= 59 ? ['bodegon', 'espejos', 'eclipse'] : ['gala', 'bodegon', 'eclipse'];
const NOMBRES = ['Irene', 'Hugo', 'Elena'];
const PEQUES = ['Olivia', 'Leo', 'Vega'];

export default function OpcionB() {
  const [edad, setEdad] = useState(30);
  const [nombre, setNombre] = useState('');
  const pon = (n: number) => setEdad(Math.max(1, Math.min(110, n)));
  const ninos = edad <= 11;
  return (
    <div className="iv cumple opb">
      <div className="globos">
        <Cabecera />
        <main className="ancho">
          <h1>Invitaciones de cumpleaños gratis para WhatsApp</h1>
          <div className="anos">
          <p className="entra" id="cuantos">¿Cuántos cumple?</p>
          <div className="marcador">
            <button type="button" onClick={() => pon(edad - 1)} aria-label="Un año menos" disabled={edad === 1}><Minus aria-hidden /></button>
            <div className={`cifras c${String(edad).length}`} role="status" aria-label={`${edad} años`}>
              {[...String(edad)].map((c, i) => <img key={`${i}-${c}`} src={`/images/invitaciones/piezas/g-${c}.webp`} alt="" style={{ animationDelay: `${i * 60}ms` }} />)}
            </div>
            <button type="button" onClick={() => pon(edad + 1)} aria-label="Un año más" disabled={edad === 110}><Plus aria-hidden /></button>
          </div>
          <div className="saltos" role="group" aria-labelledby="cuantos">{EDADES.map(e => <button type="button" key={e} aria-pressed={e === edad} onClick={() => pon(e)}>{e}</button>)}</div>
          </div>
          <div className="trio">{PARA(edad).map((id, i) => (
            <button type="button" key={id} onClick={() => hacer(id, nombre, String(edad))} aria-label={`Hacer la invitación con el diseño ${PLANTILLA[id].nombre}`}>
              <Portada plantilla={id} datos={datosDe(id, ninos ? 'ninos' : 'adultos', nombre || (ninos ? PEQUES : NOMBRES)[i], String(edad))} />
            </button>
          ))}</div>
          <div className="pon">
            <label>Su nombre<input value={nombre} maxLength={28} autoComplete="off" placeholder="Escríbelo y cambian las tres" onChange={e => setNombre(e.target.value)} /></label>
            <button type="button" className="ppal" onClick={() => hacer(PARA(edad)[0], nombre, String(edad))}>Hacer mi invitación</button>
          </div>
        </main>
      </div>
      <Resto nombre={nombre} edad={nombre ? String(edad) : ''} primero={ninos ? 'ninos' : 'adultos'} />
    </div>
  );
}
