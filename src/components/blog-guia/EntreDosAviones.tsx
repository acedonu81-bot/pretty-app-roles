import { useEffect, useRef, useState } from 'react';
import { Heart, Play, Square } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Decibelios medidos en la grabación, segundo a segundo. Por encima de LIMITE no se entiende a nadie. */
const RUIDO = [-54, -48, -42, -35, -27, -23, -19, -19, -25, -29, -32, -36, -39, -40, -43, -45];
const DUR = RUIDO.length, LIMITE = -35;
const VOTO = ['Yo,', 'Marta,', 'te', 'quiero', 'a', 'ti,', 'Luis,', 'hasta', 'cuando', 'ronques'];
const PALABRA = 0.5;
const ruido = (t: number) => { const s = t % DUR, i = Math.floor(s), a = RUIDO[i], b = RUIDO[(i + 1) % DUR]; return a + (b - a) * (s - i); };

/** Ceremonia cerca del aeropuerto: hay que decir el voto en el hueco entre dos aviones. */
export default function EntreDosAviones({ articulo }: { articulo: string }) {
  const { zona, poner, callar, segundos, suena } = useMezcla(articulo, 'entre_aviones');
  const [t, setT] = useState(0);
  const [dichas, setDichas] = useState<boolean[]>([]);
  const empieza = useRef<number | null>(null);

  useEffect(() => {
    if (!suena) return;
    const id = setInterval(() => {
      const s = segundos(); setT(s);
      if (empieza.current === null) return;
      const n = Math.min(VOTO.length, Math.floor((s - empieza.current) / PALABRA) + 1);
      const de = empieza.current;
      setDichas(Array.from({ length: n }, (_, i) => ruido(de + i * PALABRA + PALABRA / 2) < LIMITE));
      if (s - de >= VOTO.length * PALABRA) empieza.current = null;
    }, 80);
    return () => clearInterval(id);
  }, [suena, segundos]);

  const arranca = () => { empieza.current = null; setDichas([]); setT(0); void poner([{ id: 'avion', src: '/sounds/guias/avion-pasa.mp3', volumen: 1 }]); };
  const para = () => { callar(); empieza.current = null; setDichas([]); setT(0); };
  const habla = () => { empieza.current = segundos(); setDichas([]); };
  const s = t % DUR, nivel = suena ? Math.max(0, Math.min(1, (ruido(t) + 55) / 37)) : 0, alto = suena && ruido(t) >= LIMITE;
  const acabado = dichas.length === VOTO.length, oidas = dichas.filter(Boolean).length, hablando = dichas.length > 0 && !acabado;
  const paso = (s - 1.5) / 11.5;
  const titular = acabado ? (oidas === VOTO.length ? 'Se ha oído entero' : `Se han oído ${oidas} palabras de ${VOTO.length}`) : hablando ? 'Hablando…' : !suena ? 'Todos sentados' : alto ? 'Ahora no' : 'Ahora sí';
  const detalle = acabado
    ? (oidas === VOTO.length ? 'Has esperado a que se fuera. Diez segundos de silencio en una ceremonia no molestan a nadie.' : 'El resto se lo ha llevado el avión. Ni el vídeo lo recupera. Espera a que pase y repite.')
    : suena ? 'El voto dura cinco segundos. Tiene que caber entero en el hueco.' : 'Dale y escucha cuánto tarda un avión en irse.';
  return (
    <MarcoPieza zona={zona} color="#7C2D12" foto="djmal-cielo" alt="Cielo naranja de atardecer con el sol a punto de esconderse" pos="70% 80%" titulo="Di «sí, quiero» entre dos aviones"
      sobre={suena && paso > 0 && paso < 1 ? <img src="/images/blog/guias/djmal-avion.webp" alt="" className="absolute w-[34%]" style={{ left: `${-34 + paso * 134}%`, top: `${14 + paso * 18}%`, transform: `scale(${1 - Math.abs(paso - .5) * .7})` }} /> : undefined}
      creditos={<>Avión de {enlace('https://freesound.org/people/tubbers/sounds/211870/', 'tubbers')}, en Freesound (CC0); el ruido está medido en esa grabación. Aquí pasa uno cada 16 segundos para no tenerte esperando. Foto: {enlace('https://www.pexels.com/photo/a-large-airplane-flying-over-a-sunset-19048342/', 'Pexels')}, con el avión recortado para que se mueva.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">En una finca de Churriana o de Alhaurín de la Torre pasan de verdad. Busca el hueco.</p>
      <div className="h-5 mt-5" role="img" aria-label={alto ? 'Ruido alto' : 'Ruido bajo'} style={{ background: 'rgba(255,255,255,.2)' }}>
        <div className="h-full" style={{ width: `${nivel * 100}%`, background: alto ? '#FCA5A5' : '#BBF7D0', transition: 'width .1s linear' }} />
      </div>
      <p className="flex flex-wrap gap-x-2 text-2xl sm:text-3xl font-black leading-tight min-h-[4.5rem] mt-4">
        {VOTO.map((p, i) => <span key={p} style={{ opacity: dichas[i] === undefined ? .35 : 1, ...(dichas[i] === false ? { filter: 'blur(7px)', color: '#FCA5A5' } : {}) }}>{p}</span>)}
      </p>
      <div className="flex flex-wrap gap-2 mt-4">
        {suena
          ? <><button type="button" onClick={habla} disabled={hablando} className="flex items-center gap-2 px-6 py-4 text-xl font-black disabled:opacity-60" style={{ background: '#FFD84D', color: '#161412' }}><Heart aria-hidden /> Sí, quiero</button>
            <button type="button" onClick={para} className="flex items-center gap-2 px-4 py-3 text-base font-black" style={{ border: '2px solid #fff' }}><Square aria-hidden /> Parar</button></>
          : <button type="button" onClick={arranca} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><Play aria-hidden /> Empezar la ceremonia</button>}
      </div>
      <div aria-live="polite" className="min-h-[7rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{titular}</p>
        <p className="text-lg leading-snug font-bold mt-1">{detalle}</p>
      </div>
    </MarcoPieza>
  );
}
