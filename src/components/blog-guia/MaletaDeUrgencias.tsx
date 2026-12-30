import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useSonidos } from './useSonidos';

type Cosa = 'hilo' | 'imperdibles' | 'talco' | 'calzador' | 'esparadrapo';
const COSAS: { id: Cosa; nombre: string }[] = [
  { id: 'hilo', nombre: 'Hilo y aguja' }, { id: 'imperdibles', nombre: 'Imperdibles' }, { id: 'talco', nombre: 'Polvos de talco' },
  { id: 'calzador', nombre: 'Calzador' }, { id: 'esparadrapo', nombre: 'Esparadrapo de papel' },
];
const LIOS: { que: string; sirve: Cosa; bien: string; mal: string; suena?: string }[] = [
  { que: 'La cremallera del vestido ha reventado. Con ella dentro.', sirve: 'hilo', suena: 'cremallera',
    bien: 'Se cose con ella dentro, de arriba abajo y con hilo doble. Nadie lo notará hasta que haya que descoserla.', mal: 'Ahí hay mucha tensión y en el primer abrazo se abre. Hay que coserla.' },
  { que: 'Al padrino se le ha descosido el bajo del pantalón.', sirve: 'esparadrapo', suena: 'tela-rota',
    bien: 'Doblas el bajo, lo pegas por dentro y aguanta hasta el baile. Coserlo, mañana.', mal: 'Puede valer, pero hay que quitarle el pantalón o se le ve al andar. Lo rápido es pegarlo por dentro.' },
  { que: 'Le ha caído una gota de aceite en la falda.', sirve: 'talco',
    bien: 'Talco encima, sin frotar, y a esperar. Se va comiendo la grasa. Luego se sacude con cuidado.', mal: 'Eso no quita el aceite. Y si frotas, la mancha crece.' },
  { que: 'A una dama de honor se le ha soltado el tirante.', sirve: 'imperdibles',
    bien: 'Uno pequeño, por dentro y en horizontal, para que no se abra ni pinche.', mal: 'Con el calor de la fiesta no aguanta, o tardas demasiado para algo tan pequeño. Un imperdible y lista.' },
  { que: 'Zapatos nuevos. El novio no consigue meter el pie.', sirve: 'calzador',
    bien: 'Dentro en dos segundos y sin chafar el talón. Para otra vez, que los use en casa la semana de antes.', mal: 'Con eso no entra. Y si aprieta, se carga el talón del zapato.' },
];

/** Cinco urgencias y doce minutos: qué sacas de la maleta. Cada fallo cuesta dos. */
export default function MaletaDeUrgencias({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'maleta');
  const [n, setN] = useState(0);
  const [saca, setSaca] = useState<Cosa | null>(null);
  const [quedan, setQuedan] = useState(12);
  const fin = n >= LIOS.length;
  const lio = LIOS[Math.min(n, LIOS.length - 1)];
  const bien = saca === lio.sirve;
  const elegir = (c: Cosa) => {
    if (bien || c === saca) return;
    setSaca(c);
    setQuedan(q => Math.max(0, q - (c === lio.sirve ? 1 : 2)));
    if (c === lio.sirve && lio.suena === 'cremallera') sonar('/sounds/guias/cremallera.mp3', { volumen: 0.8 });
  };
  const pasar = () => {
    const sig = LIOS[n + 1];
    setN(n + 1); setSaca(null);
    if (sig?.suena) sonar(`/sounds/guias/${sig.suena}.mp3`, { volumen: 0.8 });
  };
  const repetir = () => { setN(0); setSaca(null); setQuedan(12); };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#5B2145', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14">
        <h2 id="pieza" className="text-2xl sm:text-5xl font-black leading-tight">Quedan doce minutos. ¿Qué sacas?</h2>
        <div className="flex items-end justify-between gap-5 mt-3 sm:mt-5 min-h-[7.75rem] sm:min-h-[7rem]">
          <div>
            <p className="text-xl sm:text-3xl font-black leading-snug max-w-3xl" style={{ color: '#FFD84D' }}>{fin ? (quedan > 5 ? 'Suena la música y todos están vestidos.' : quedan > 0 ? 'Llegáis, pero con la lengua fuera.' : 'La música ya ha empezado sin vosotros.') : lio.que}</p>
            {!fin && lio.suena && <button type="button" onClick={() => sonar(`/sounds/guias/${lio.suena}.mp3`, { volumen: 0.8 })} className="inline-flex items-center gap-2 mt-2 py-1.5 underline underline-offset-4"><Volume2 size={18} aria-hidden /> Oír el estropicio</button>}
          </div>
          <p className="shrink-0 text-center leading-none" aria-label={`Quedan ${quedan} minutos`}><span className="block text-6xl sm:text-8xl font-black tabular-nums">{quedan}</span><span className="text-sm sm:text-base">minutos</span></p>
        </div>
        <ul className="flex flex-wrap lg:flex-nowrap justify-center gap-1.5 mt-5">{COSAS.map(c => {
          const on = saca === c.id && !fin;
          return (
            <li key={c.id} className="w-[calc(33.33%-4px)] lg:w-1/5">
              <button type="button" disabled={fin} aria-pressed={on} onClick={() => elegir(c.id)} className="group relative block w-full h-24 sm:h-56 overflow-hidden text-left">
                <img src={`/images/blog/guias/maleta-${c.id}.jpg`} alt="" className="w-full h-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 px-2.5 pt-8 pb-2 text-sm sm:text-xl font-black leading-tight" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,.85))' }}>{c.nombre}</span>
                {on && <span aria-hidden className="absolute inset-0" style={{ boxShadow: `inset 0 0 0 5px ${bien ? '#86EFAC' : '#FCA5A5'}` }} />}
              </button>
            </li>);
        })}</ul>
        <div className="mt-4 min-h-[9.5rem] sm:min-h-[7rem] sm:flex items-center justify-between gap-8" aria-live="polite">
          <p className="text-lg sm:text-2xl leading-snug max-w-3xl">{fin ? 'Todo esto cabe en un neceser. Llévalo siempre, aunque solo te hayan contratado para elegir la ropa.'
            : !saca ? 'Toca lo que sacarías. Si aciertas se va un minuto. Si no, dos.' : <><strong>{bien ? 'Eso es. ' : 'Dos minutos perdidos. '}</strong>{bien ? lio.bien : lio.mal}</>}</p>
          {(bien || fin) && <button type="button" onClick={fin ? repetir : pasar} className="shrink-0 mt-4 sm:mt-0 px-7 py-3.5 text-lg font-black rounded-full" style={{ background: '#FFD84D', color: '#161412' }}>{fin ? 'Otra boda' : n === LIOS.length - 1 ? 'A la ceremonia' : 'Te llaman otra vez'}</button>}
        </div>
        <p className="text-xs mt-5 max-w-4xl">Fotos de Wikimedia Commons: imperdibles, <a className="underline" href="https://commons.wikimedia.org/wiki/File:2023_Agrafki.jpg" target="_blank" rel="noopener noreferrer">Jacek Halicki</a> (CC BY-SA 4.0); hilo, <a className="underline" href="https://commons.wikimedia.org/wiki/File:2020._%D0%94%D0%BE%D0%BD%D0%B5%D1%86%D0%BA_IMG_20201118_155624.jpg" target="_blank" rel="noopener noreferrer">Andrey Butko</a> (CC BY-SA 3.0); talco, <a className="underline" href="https://commons.wikimedia.org/wiki/File:Florimont_poudre_de_toilette_pic2.JPG" target="_blank" rel="noopener noreferrer">Alf van Beem</a> (CC0); calzador, <a className="underline" href="https://commons.wikimedia.org/wiki/File:Chausse_pied_m%C3%A9tal.jpg" target="_blank" rel="noopener noreferrer">Clément Bucco-Lechat</a> (CC BY-SA 3.0); esparadrapo, <a className="underline" href="https://commons.wikimedia.org/wiki/File:Adhesive_surgical_paper_tape.jpg" target="_blank" rel="noopener noreferrer">Salil Kumar Mukherjee</a> (CC BY-SA 4.0), recortadas. Sonidos de Freesound: <a className="underline" href="https://freesound.org/s/844976/" target="_blank" rel="noopener noreferrer">takareads</a> y <a className="underline" href="https://freesound.org/s/719005/" target="_blank" rel="noopener noreferrer">ChristopherJngs</a> (CC0).</p>
      </div>
    </section>
  );
}
