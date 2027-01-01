import { useEffect, useRef, useState } from 'react';
import { Hand, Play } from 'lucide-react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Posiciones en % de la foto. La mano está a la altura SUELO. */
const SUELO = 64, IMPULSO = 104, GRAVEDAD = 100;
const COLOR = ['none', 'hue-rotate(-55deg) saturate(2.6)', 'hue-rotate(150deg) saturate(2.2)'];
const ENTRA = [0, 5, 14];
interface Pelota { x: number; y: number; vx: number; vy: number }
const nueva = (i: number): Pelota => ({ x: 42 + i * 8, y: SUELO - 4, vx: 0, vy: -IMPULSO });

/** Tres pelotas en el aire: se lanzan otra vez tocándolas cuando bajan. */
export default function HazMalabares({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'haz_malabares');
  const [juega, setJuega] = useState(false);
  const [veces, setVeces] = useState(0);
  const [mejor, setMejor] = useState(0);
  const pelotas = useRef<Pelota[]>([]);
  const nodos = useRef<(HTMLButtonElement | null)[]>([]);
  const cuenta = useRef(0);

  useEffect(() => {
    if (!juega) return;
    let raf = 0, antes = performance.now();
    const mueve = (ya: number) => {
      const dt = Math.min(.04, (ya - antes) / 1000); antes = ya;
      const ps = pelotas.current;
      if (ps.length < 3 && cuenta.current >= ENTRA[ps.length]) ps.push(nueva(ps.length));
      ps.forEach((p, i) => {
        p.vy += GRAVEDAD * dt; p.y += p.vy * dt; p.x += p.vx * dt;
        const n = nodos.current[i];
        if (n) { n.style.left = `${p.x}%`; n.style.top = `${p.y}%`; n.style.visibility = 'visible'; }
      });
      if (ps.some(p => p.y > SUELO && p.vy > 0)) { setJuega(false); setMejor(m => Math.max(m, cuenta.current)); return; }
      raf = requestAnimationFrame(mueve);
    };
    raf = requestAnimationFrame(mueve);
    return () => cancelAnimationFrame(raf);
  }, [juega]);

  const empieza = () => { nodos.current.forEach(n => { if (n) n.style.visibility = 'hidden'; }); pelotas.current = [nueva(0)]; cuenta.current = 0; setVeces(0); setJuega(true); sonar('/sounds/guias/pelota-mano.mp3'); };
  const lanza = (i: number) => {
    const p = pelotas.current[i];
    if (!juega || !p || p.vy < 0) return;
    const destino = [28, 46, 64, 78][Math.floor(Math.random() * 4)];
    p.vy = -Math.sqrt(2 * GRAVEDAD * Math.max(20, p.y - 10)); p.vx = (destino - p.x) / ((2 * -p.vy) / GRAVEDAD);
    sonar('/sounds/guias/pelota-mano.mp3');
    cuenta.current++; setVeces(cuenta.current);
  };
  const masBaja = () => { const bajan = pelotas.current.map((p, i) => ({ p, i })).filter(o => o.p.vy > 0).sort((a, b) => b.p.y - a.p.y); if (bajan[0]) lanza(bajan[0].i); };
  const n = veces >= ENTRA[2] ? 3 : veces >= ENTRA[1] ? 2 : 1;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#5B21B6', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:items-center max-w-[100rem] mx-auto">
        <div className="relative overflow-hidden max-lg:portrait:sticky max-lg:portrait:top-0 max-lg:portrait:z-10" style={{ aspectRatio: '1500 / 1435' }}>
          <img src="/images/blog/guias/animac-mano.jpg" alt="Una mano abierta hacia arriba delante de un cielo rosado" className="absolute inset-0 w-full h-full object-cover" />
          {[0, 1, 2].map(i => (
            <button key={i} ref={e => { nodos.current[i] = e; }} type="button" tabIndex={-1} aria-hidden onPointerDown={e => { e.preventDefault(); lanza(i); }} className="absolute w-[24%] grid place-items-center" style={{ aspectRatio: '1', left: `${42 + i * 8}%`, top: `${SUELO - 4}%`, transform: 'translate(-50%,-50%)', visibility: 'hidden', touchAction: 'none', background: 'none' }}>
              <img src="/images/blog/guias/animac-pelota.webp" alt="" draggable={false} className="w-[66%]" style={{ filter: COLOR[i] }} />
            </button>
          ))}
          <p className="absolute left-4 top-3 text-5xl sm:text-7xl font-black tabular-nums" style={{ color: '#4C1D95' }} aria-hidden>{veces}</p>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Que no se caiga ninguna</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">Toca cada pelota cuando baje. Empiezas con una. Luego entra otra. Y otra.</p>
          <div className="mt-5">{juega
            ? <button type="button" onPointerDown={e => { e.preventDefault(); masBaja(); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); masBaja(); } }} className="flex items-center justify-center gap-2 w-full sm:w-80 px-6 py-5 text-xl font-black select-none" style={{ background: '#FFD84D', color: '#161412', touchAction: 'manipulation' }}><Hand aria-hidden /> Lanzar la más baja</button>
            : <button type="button" onClick={empieza} className="flex items-center justify-center gap-2 w-full sm:w-80 px-6 py-5 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><Play aria-hidden /> {veces ? 'Otra vez' : 'Empezar'}</button>}</div>
          <div aria-live="polite" className="min-h-[7.5rem] mt-5">
            <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{juega ? (n === 1 ? 'Una pelota' : `${n} pelotas`) : veces ? `${veces} ${veces === 1 ? 'lanzamiento' : 'lanzamientos'}${mejor > veces ? `. Tu mejor: ${mejor}` : ''}` : 'La mano está lista'}</p>
            <p className="text-lg leading-snug font-bold mt-1">{juega ? 'Mira arriba, no a la mano.' : veces ? (n === 3 ? 'Ahora hazlo hablando con veinte niños. Eso es lo que pagas.' : 'Con una sale sola. El oficio empieza cuando hay que mirar a tres sitios.') : 'Si usas el teclado, pulsa el botón amarillo cada vez que baje una.'}</p>
          </div>
          <p className="text-xs leading-relaxed mt-4">Sonido de {enlace('https://freesound.org/people/scottemoil/sounds/196393/', 'scottemoil')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/crop-sportswoman-juggling-tennis-balls-on-meadow-4436470/', 'Pexels')}, con las pelotas recortadas para que vuelen.</p>
        </div>
      </div>
    </section>
  );
}
