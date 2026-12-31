import { useRef, useState, type PointerEvent } from 'react';
import { useSonidos } from './useSonidos';

const NOCHE = [
  { hora: '20:10', pasa: 'El DJ llega y pregunta dónde están los altavoces.', falta: 'El DJ trae: 2 altavoces, mesa, luces y un micro sin cable.' },
  { hora: '00:55', pasa: 'La pista está llena y él empieza a recoger a la una en punto.', falta: 'Toca de 21:00 a 1:00. Cada hora más cuesta 80 € y se decide allí.' },
  { hora: '01:20', pasa: 'Te pasa el total: 605 €. Tú tenías apuntados 500 €.', falta: 'Son 500 € más IVA: 605 €. Señal de 150 €, el resto ese día.' },
  { hora: 'Un mes antes', pasa: 'Otra pareja, el mismo contrato: su DJ se ha puesto malo y nadie contesta.', falta: 'Si el DJ no puede, avisa, devuelve la señal y propone a otro.' },
];

/** Firmas de verdad, con el dedo, un contrato de tres líneas. Luego llega la noche y vas viendo lo que no ponía. */
export default function FirmaSinLeer({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'firma_sin_leer');
  const [firmado, setFirmado] = useState(false);
  const [trazos, setTrazos] = useState<string[]>([]);
  const [paso, setPaso] = useState(-1);
  const [puestas, setPuestas] = useState(0);
  const lienzo = useRef<SVGSVGElement>(null);
  const pinta = useRef(false);

  const punto = (e: PointerEvent) => { const r = lienzo.current!.getBoundingClientRect(); return `${(((e.clientX - r.left) / r.width) * 300).toFixed(1)} ${(((e.clientY - r.top) / r.height) * 90).toFixed(1)}`; };
  const empieza = (e: PointerEvent) => { if (paso >= 0) return; e.currentTarget.setPointerCapture(e.pointerId); pinta.current = true; const p = punto(e); setTrazos(t => [...t, `M${p} L${p}`]); void sonar('/sounds/guias/lapiz.mp3', { bucle: true }); };
  const sigue = (e: PointerEvent) => { if (!pinta.current) return; const p = punto(e); setTrazos(t => [...t.slice(0, -1), `${t[t.length - 1]} L${p}`]); };
  const suelta = () => { if (!pinta.current) return; pinta.current = false; callar(); setFirmado(true); };
  const conTeclado = () => { setTrazos(['M30 60 C60 5 70 85 95 45 S130 30 140 60 S180 70 200 35 S240 60 270 40']); setFirmado(true); };
  const otra = () => { setFirmado(false); setTrazos([]); setPaso(-1); setPuestas(0); };
  const fin = puestas === NOCHE.length;
  const n = NOCHE[paso];
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#7C2D12', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:grid grid-cols-2 gap-14 items-center">
        <div>
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Firma aquí</h2>
          <div className="mt-3 lg:min-h-[17rem]" aria-live="polite">
            {paso < 0 && <p className="text-lg sm:text-2xl leading-snug">{firmado ? 'Hecho. Ya tienes DJ para tu fiesta. ¿Qué puede salir mal?' : 'Es corto, se lee en cinco segundos. Firma con el dedo dentro del recuadro.'}</p>}
            {n && !fin && <>
              <p className="text-lg font-black" style={{ color: '#FFD84D' }}>{n.hora}</p>
              <p className="text-xl sm:text-3xl font-black leading-snug">{n.pasa}</p>
              <p className="text-lg sm:text-xl mt-2">Miras el contrato. No pone nada.</p>
            </>}
            {fin && <p className="text-xl sm:text-3xl font-black leading-snug">Cuatro líneas más. La misma firma, y ahora sí te sirve de algo.</p>}
          </div>
          <div className="flex flex-wrap gap-3 mt-4 mb-6 lg:mb-0">
            {paso < 0 && !firmado && <button type="button" onClick={conTeclado} className="text-base font-bold underline underline-offset-4 py-2">Que firme por mí</button>}
            {paso < 0 && firmado && <button type="button" onClick={() => setPaso(0)} className="px-7 py-3.5 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Que llegue la noche</button>}
            {n && !fin && <button type="button" onClick={() => { setPuestas(paso + 1); if (paso < NOCHE.length - 1) setPaso(paso + 1); void sonar('/sounds/guias/lapiz.mp3'); setTimeout(callar, 700); }} className="px-7 py-3.5 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Añadir esa línea</button>}
            {fin && <button type="button" onClick={otra} className="px-7 py-3.5 text-lg font-black" style={{ border: '3px solid #fff' }}>Empezar de nuevo</button>}
          </div>
        </div>
        <div className="p-5 sm:p-8 lg:-rotate-1" style={{ background: '#FFFDF7', color: '#161412', boxShadow: '0 20px 50px -20px rgba(0,0,0,.6)' }}>
          <p className="text-xl font-black">Contrato de DJ</p>
          <p className="text-base sm:text-lg leading-relaxed mt-2">DJ para una fiesta. Sábado 12 de junio de 2027. Precio: 500 €.</p>
          <ul>{NOCHE.slice(0, puestas).map(x => <li key={x.hora} className="text-base sm:text-lg leading-snug mt-2"><span style={{ background: '#FFE680' }}>{x.falta}</span></li>)}</ul>
          <svg ref={lienzo} viewBox="0 0 300 90" role="img" aria-label="Recuadro para firmar" onPointerDown={empieza} onPointerMove={sigue} onPointerUp={suelta} onPointerCancel={suelta} className="block w-full mt-5 touch-none select-none cursor-crosshair" style={{ border: '2px dashed #9CA3AF', background: '#fff' }}>
            {!trazos.length && <text x="150" y="52" textAnchor="middle" fontSize="15" fill="#6B7280">Firma aquí</text>}
            {trazos.map((d, i) => <path key={i} d={d} fill="none" stroke="#1E3A8A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />)}
          </svg>
        </div>
      </div>
      <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 text-xs">Contrato y precios de ejemplo. Tu firma no se guarda ni sale de tu pantalla. Lápiz grabado por <a className="underline" href="https://freesound.org/s/802603/" target="_blank" rel="noopener noreferrer">JelloApocalypse</a> (CC0).</p>
    </section>
  );
}
