import { useState } from 'react';
import { Camera } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const PIEL = ['#FCD9BD', '#E8B48C', '#F6CFA8', '#C98F62', '#FBE3CF'];

/** La foto de grupo: disparas hasta que salgan todos con los ojos abiertos y ves la cuenta de CSIRO. */
export default function LosOjosCerrados({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'ojos_cerrados');
  const [n, setN] = useState(12);
  const [sol, setSol] = useState(true);
  const [fotos, setFotos] = useState(0);
  const [cerrados, setCerrados] = useState<number[]>([]);
  const buena = fotos > 0 && !cerrados.length;
  const regla = Math.ceil(n / (sol ? 3 : 2));
  const limpia = () => { setFotos(0); setCerrados([]); };
  const dispara = () => {
    const riesgo = sol ? 0.07 : 0.095;
    setCerrados(Array.from({ length: n }, (_, i) => i).filter(() => Math.random() < riesgo));
    setFotos(f => (buena ? 1 : f + 1));
    sonar('/sounds/guias/obturador-35mm.mp3');
  };
  return (
    <MarcoPieza zona={zona} color="#3F6212" foto="fotcom-2" alt="Una familia posa abrazada delante de un fotógrafo" pos="60% 30%" titulo="Que nadie cierre los ojos"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{fotos === 1 ? '1 foto' : `${fotos} fotos`}</p>}
      creditos={<>La cuenta es de Piers Barnes y Nic Svenson, del centro de ciencia australiano CSIRO, y les dio {enlace('https://www.labonline.com.au/content/life-scientist/news/ig-nobel-australians-on-the-blinking-world-stage-677153943', 'un premio Ig Nobel')}. Vale {enlace('https://reviewed.com/cameras/news/australian-scientists-develop-formula-for-blink-free-photos', 'para menos de 20 personas')}. Aquí parpadean al azar. Obturador de {enlace('https://freesound.org/people/artem_uanety/sounds/745483/', 'artem_uanety')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/people-smiling-at-the-camera-5638414/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Abuelos, tíos y primos, todos en fila. Dispara hasta que salgan con los ojos abiertos.</p>
      <label className="flex justify-between text-base font-bold mt-5" htmlFor="oj-n"><span>En la foto</span><span className="tabular-nums">{n} personas</span></label>
      <input id="oj-n" type="range" min={3} max={19} value={n} aria-valuetext={`${n} personas`} onChange={e => { setN(Number(e.target.value)); limpia(); }} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="flex gap-2 mt-2" role="group" aria-label="Luz">{[true, false].map(l => (
        <button key={String(l)} type="button" aria-pressed={sol === l} onClick={() => { setSol(l); limpia(); }} className="px-4 py-2 text-base font-black" style={{ background: sol === l ? '#fff' : 'transparent', color: sol === l ? '#161412' : '#fff', border: '2px solid #fff' }}>{l ? 'En el jardín' : 'Dentro de la iglesia'}</button>))}</div>
      <div className="flex flex-wrap justify-center gap-1.5 mt-5 p-4 min-h-[8.5rem] content-center" style={{ background: sol ? '#D9F99D' : '#A3B18A' }} role="img" aria-label={fotos ? (cerrados.length ? `${cerrados.length} con los ojos cerrados` : 'Todos con los ojos abiertos') : `${n} caras`}>
        {Array.from({ length: n }, (_, i) => {
          const c = cerrados.includes(i);
          return (
            <svg key={i} viewBox="0 0 40 40" className="w-10 h-10 sm:w-12 sm:h-12" aria-hidden>
              <circle cx="20" cy="20" r="18" fill={PIEL[i % 5]} stroke={c ? '#BE123C' : 'none'} strokeWidth="3" />
              {c ? <path d="M9 18q4 4 8 0M23 18q4 4 8 0" fill="none" stroke="#161412" strokeWidth="2.4" strokeLinecap="round" /> : <><circle cx="13" cy="17" r="2.8" fill="#161412" /><circle cx="27" cy="17" r="2.8" fill="#161412" /></>}
              <path d="M12 26q8 7 16 0" fill="none" stroke="#161412" strokeWidth="2.2" strokeLinecap="round" />
            </svg>);
        })}
      </div>
      <button type="button" onClick={dispara} className="self-start flex items-center gap-2 px-6 py-3 text-lg font-black mt-5" style={{ background: '#FFD84D', color: '#161412' }}><Camera aria-hidden /> {fotos ? (buena ? 'Empezar otra' : 'Otra, por si acaso') : 'Mirad aquí'}</button>
      <div aria-live="polite" className="min-h-[8rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{!fotos ? `La cuenta dice ${regla} fotos` : buena ? 'Esta va al salón de la abuela' : cerrados.length === 1 ? 'Uno ha parpadeado' : `${cerrados.length} han parpadeado`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{!fotos ? (sol ? 'Con buena luz o flash, divide las personas entre tres.' : 'Con poca luz el obturador tarda más y pilla más parpadeos. Divide entre dos.') : buena ? fotos > regla ? `Has necesitado ${fotos} y la cuenta decía ${regla}. Los parpadeos no saben de cuentas.` : `Has necesitado ${fotos} y la cuenta decía ${regla}. Has tenido suerte: el fotógrafo no se fía de ella y dispara las ${regla}.` : fotos > regla ? 'Ya van más de las que decía la cuenta. Pasa: por eso no paran hasta verla en la pantalla.' : 'Que no se mueva nadie.'}</p>
      </div>
    </MarcoPieza>
  );
}
