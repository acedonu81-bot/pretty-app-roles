import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { PLANTILLA } from '@/invitaciones/plantillas';
import Portada from '@/invitaciones/Portada';
import type { IdPlantilla } from '@/invitaciones/reglas';
import { Cabecera, CamposNombre, datosDe, hacer, Resto } from './comun';

interface Fila { nombre: string; viene: boolean; mas: number }
const LLEGAN: Fila[] = [{ nombre: 'Marta', viene: true, mas: 1 }, { nombre: 'Javi', viene: true, mas: 0 }, { nombre: 'Sofía', viene: false, mas: 0 }, { nombre: 'Los primos', viene: true, mas: 3 }];
const MUESTRA: IdPlantilla[] = ['espejos', 'hinchable', 'papel', 'bodegon', 'arcade'];

export default function OpcionC() {
  const [id, setId] = useState<IdPlantilla>('espejos');
  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');
  const [hay, setHay] = useState(0);
  const [mia, setMia] = useState<boolean | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  // Las respuestas de ejemplo entran una vez, cuando la lista está a la vista.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setHay(LLEGAN.length); return; }
    let t: number | undefined;
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      t = window.setInterval(() => setHay(n => { if (n + 1 >= LLEGAN.length) clearInterval(t); return Math.min(n + 1, LLEGAN.length); }), 1100);
    }, { threshold: 0.4 });
    if (ref.current) o.observe(ref.current);
    return () => { o.disconnect(); clearInterval(t); };
  }, []);
  const filas = [...(mia === null ? [] : [{ nombre: 'Tú', viene: mia, mas: 0 }]), ...LLEGAN.slice(0, hay).reverse()];
  const vienen = filas.filter(f => f.viene).reduce((n, f) => n + 1 + f.mas, 0);
  const grupo = id === 'papel' || id === 'arcade' ? 'ninos' : 'adultos';
  const d = datosDe(id, grupo, nombre, edad);
  return (
    <div className="iv cumple opc">
      <div className="salon">
        <Cabecera />
        <main className="ancho">
          <div className="txt">
            <h1>Invitaciones de cumpleaños gratis para WhatsApp</h1>
            <p className="entra">Mándala al grupo y mira quién viene, sin contar respuestas una a una.</p>
            <CamposNombre nombre={nombre} edad={edad} ponNombre={setNombre} ponEdad={setEdad} />
            <button type="button" className="ppal" onClick={() => hacer(id, nombre, edad)}>Hacer mi invitación</button>
            <ul className="tiras">{MUESTRA.map(x => <li key={x}><button type="button" aria-pressed={x === id} aria-label={`Ver el diseño ${PLANTILLA[x].nombre}`} onClick={() => setId(x)}><Portada plantilla={x} datos={datosDe(x, x === 'papel' || x === 'arcade' ? 'ninos' : 'adultos', nombre, edad)} /></button></li>)}</ul>
          </div>
          <div className="par">
            <figure><figcaption>Lo que reciben</figcaption>
              <div className="movil">
                <Portada key={id} plantilla={id} datos={d} viva />
                <div className="vienes"><b>¿Vienes?</b>
                  <div><button type="button" aria-pressed={mia === true} onClick={() => setMia(true)}>Sí, voy</button><button type="button" aria-pressed={mia === false} onClick={() => setMia(false)}>No puedo</button></div>
                </div>
              </div>
            </figure>
            <figure ref={ref}><figcaption>Lo que ves tú</figcaption>
              <div className="lista">
                <p className="van"><b>{vienen}</b><span>{vienen === 1 ? 'viene' : 'vienen'}</span></p>
                <ul aria-live="polite">{filas.map(f => <li key={f.nombre} className={f.nombre === 'Tú' ? 'yo' : ''}><span className={f.viene ? 'si' : 'no'}>{f.viene ? <Check aria-hidden /> : <X aria-hidden />}</span><b>{f.nombre}{f.mas ? ` y ${f.mas} más` : ''}</b><i>{f.viene ? 'Viene' : 'No puede'}</i></li>)}</ul>
                <p className="prueba">{mia === null ? 'Es un ejemplo. Contesta en el otro móvil y te verás aquí.' : 'Así te llega cada respuesta.'}</p>
              </div>
            </figure>
          </div>
        </main>
      </div>
      <Resto nombre={nombre} edad={edad} />
    </div>
  );
}
