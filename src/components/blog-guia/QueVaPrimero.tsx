import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type Id = 'musica' | 'sitio' | 'aviso' | 'dinero' | 'comida' | 'fecha' | 'dietas';
/** Cada papel de la foto: qué pone, qué tiene que estar hecho antes y dónde está (centro, en %). */
const PAPELES: { id: Id; pone: string; antes: Id[]; falta: string; hecho: string; x: number; y: number }[] = [
  { id: 'musica', pone: 'Música o mago', antes: ['sitio'], falta: 'Aún no sabes dónde es. ¿Hay enchufes? ¿Dejan poner música?', hecho: 'Con el sitio cerrado ya puedes decirle al DJ si hay sonido o tiene que traerlo.', x: 49.6, y: 17 },
  { id: 'sitio', pone: 'El sitio', antes: ['dinero', 'fecha'], falta: 'Te van a preguntar el día, cuántos sois y cuánto os queréis gastar.', hecho: 'Es lo que antes se llena en diciembre. Reservado, lo demás cae solo.', x: 82.4, y: 17 },
  { id: 'aviso', pone: 'Avisar a todos', antes: ['sitio', 'fecha'], falta: 'Si avisas sin sitio, te preguntarán dónde es cuarenta veces.', hecho: 'Día, hora, sitio y a qué hora acaba. Lo último es lo que más gente agradece.', x: 17.3, y: 51.2 },
  { id: 'dinero', pone: 'Cuánto se gasta', antes: ['fecha'], falta: 'Sin saber cuántos sois no hay cuenta que hacer.', hecho: 'Una cifra por persona y por escrito. Así nadie se enamora de un sitio imposible.', x: 49.6, y: 51.2 },
  { id: 'comida', pone: 'El menú', antes: ['dietas', 'sitio'], falta: 'Falta saber quién viene y quién no puede comer qué.', hecho: 'Cerrado con nombres. El vegano no se entera en la mesa de que hay ensalada.', x: 82.4, y: 51.6 },
  { id: 'fecha', pone: 'Día y cuántos', antes: [], falta: '', hecho: 'Lo primero. Un jueves suele ser más barato y el viernes nadie madruga contento.', x: 18.2, y: 82 },
  { id: 'dietas', pone: 'Quién viene y alergias', antes: ['aviso'], falta: 'Todavía no se lo has dicho a nadie.', hecho: 'Pregunta las dos cosas a la vez y pon fecha límite. El que no contesta, no va.', x: 50, y: 81.6 },
];

/** Siete papeles pegados en la pizarra: hay que hacerlos en un orden que no obligue a volver atrás. */
export default function QueVaPrimero({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'que_va_primero');
  const [hechos, setHechos] = useState<Id[]>([]);
  const [atras, setAtras] = useState(0);
  const [ultimo, setUltimo] = useState<{ bien: boolean; texto: string; pone: string } | null>(null);
  const fin = hechos.length === PAPELES.length;
  const toca = (p: typeof PAPELES[number]) => {
    if (hechos.includes(p.id)) return;
    const bien = p.antes.every(a => hechos.includes(a));
    setUltimo({ bien, texto: bien ? p.hecho : p.falta, pone: p.pone });
    if (bien) { setHechos([...hechos, p.id]); sonar('/sounds/guias/lapiz.mp3'); } else setAtras(atras + 1);
  };
  const reinicia = () => { setHechos([]); setAtras(0); setUltimo(null); };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#9D174D', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:items-center max-w-[100rem] mx-auto">
        <div className="relative overflow-hidden" style={{ aspectRatio: '931 / 882' }}>
          <img src="/images/blog/guias/empresa-notas.jpg" alt="Pizarra blanca con nueve papeles de colores pegados en tres filas" className="absolute inset-0 w-full h-full" />
          {PAPELES.map(p => {
            const n = hechos.indexOf(p.id);
            return <button key={p.id} type="button" onClick={() => toca(p)} disabled={n >= 0} aria-label={n >= 0 ? `${p.pone}, hecho en el puesto ${n + 1}` : p.pone} className="absolute grid place-items-center text-center font-black leading-[1.05] p-1" style={{ left: `${p.x}%`, top: `${p.y}%`, width: '22.5%', height: '23.5%', transform: 'translate(-50%,-50%)', color: '#161412', fontSize: 'clamp(.85rem, 1.7vw, 1.6rem)' }}>
              <span style={{ opacity: n >= 0 ? .45 : 1, textDecoration: n >= 0 ? 'line-through' : undefined }}>{p.pone}</span>
              {n >= 0 && <span className="absolute -top-1 -right-1 w-8 h-8 sm:w-10 sm:h-10 grid place-items-center rounded-full text-lg sm:text-xl" style={{ background: '#166534', color: '#fff' }}>{n + 1}</span>}
            </button>;
          })}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">¿Qué va primero?</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">Siete cosas por hacer y una fiesta de empresa. Toca los papeles en orden.</p>
          <div aria-live="polite" className="min-h-[9rem] mt-5">
            <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{fin ? (atras ? `Hecho, con ${atras} ${atras === 1 ? 'vuelta atrás' : 'vueltas atrás'}` : 'Hecho a la primera') : ultimo ? (ultimo.bien ? `${ultimo.pone}: hecho` : `${ultimo.pone}: todavía no`) : 'La pizarra es tuya'}</p>
            <p className="text-lg leading-snug font-bold mt-1">{fin ? (atras ? 'En la pizarra volver atrás es gratis. Con el sitio reservado y la gente avisada, cuesta dos semanas y varios correos.' : 'Te toca organizarla a ti. Lo siento.') : ultimo ? ultimo.texto : 'Hay uno por el que se empieza siempre.'}</p>
          </div>
          {hechos.length + atras > 0 && <button type="button" onClick={reinicia} className="flex items-center gap-2 mt-2 px-5 py-3 text-lg font-black" style={fin ? { background: '#FFD84D', color: '#161412' } : { border: '2px solid #fff' }}><RotateCcw aria-hidden /> Empezar de nuevo</button>}
          <p className="text-xs leading-relaxed mt-5">Foto: {enlace('https://www.pexels.com/photo/photo-of-a-person-pointing-sticky-notes-on-the-whiteboard-8866800/', 'Pexels')}, recortada.</p>
        </div>
      </div>
    </section>
  );
}
