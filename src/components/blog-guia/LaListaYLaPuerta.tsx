import { useEffect, useState } from 'react';
import { DoorOpen, RotateCcw } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const GENTE = [
  { quien: 'Lucía', seguidores: '18.200', lista: 140, entran: 21, dice: 'Apunta a todo el que le da a «me gusta». Los nombres no beben.' },
  { quien: 'Hugo', seguidores: '900', lista: 45, entran: 38, dice: 'Llama a la gente por teléfono. A los 900 los conoce.' },
  { quien: 'Sara', seguidores: '5.400', lista: 80, entran: 44, dice: 'La que más gente ha traído. Más de la mitad de su lista ha venido.' },
];
const PAGO = 80;

/** Tres promotores, tres listas: eliges a quién llamas antes de ver quién entra por la puerta. */
export default function LaListaYLaPuerta({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'lista_puerta');
  const [elige, setElige] = useState(-1);
  const [t, setT] = useState(0);
  const abierta = elige >= 0, fin = t >= 1;
  useEffect(() => {
    if (!abierta || fin) return;
    const id = setInterval(() => setT(x => Math.min(1, x + .04)), 90);
    return () => clearInterval(id);
  }, [abierta, fin]);
  useEffect(() => { if (fin) callar(); }, [fin, callar]);
  const abre = (i: number) => { setT(0); setElige(i); sonar('/sounds/guias/club-fuera.mp3', { bucle: true }); };
  const otra = () => { callar(); setElige(-1); setT(0); };
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoPieza zona={zona} color="#134E4A" foto="prodis-puerta" alt="La puerta de un bar de copas abierta de noche, con luz azul dentro" pos="50% 62%" titulo="La lista y la puerta"
      sobre={<div className="absolute inset-0 pointer-events-none transition-opacity duration-700" style={{ opacity: abierta && !fin ? 1 : 0, background: 'radial-gradient(60% 50% at 50% 65%, rgba(94,234,212,.45), transparent)' }} />}
      creditos={<>Los tres son inventados, y el pago de {PAGO} € por noche es un ejemplo igual para todos. Música tras la puerta de {enlace('https://freesound.org/s/178016/', 'LampEight')} y {enlace('https://freesound.org/s/534929/', 'jordanrainer325')}, en Freesound. Foto: {enlace('https://www.pexels.com/photo/entrance-to-bar-at-night-12366583/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">{abierta ? 'Se abre la puerta y se cuenta quién entra.' : 'Te han mandado sus listas para el sábado. Solo puedes llamar a uno. ¿A quién?'}</p>
      <div className="mt-5 space-y-2">
        {GENTE.map((g, i) => {
          const dentro = Math.round(g.entran * t);
          const cuerpo = <>
            <span className="flex justify-between items-baseline gap-3"><span className="text-xl sm:text-2xl font-black">{g.quien}</span><span className="text-sm sm:text-base font-bold">{g.seguidores} seguidores</span></span>
            <span className="block relative h-8 mt-2" style={{ background: 'rgba(0,0,0,.18)' }}>
              <span className="absolute inset-y-0 left-0" style={{ width: `${g.lista / 1.4}%`, background: 'rgba(255,255,255,.55)' }} />
              <span className="absolute inset-y-0 left-0" style={{ width: `${dentro / 1.4}%`, background: '#F97316' }} />
            </span>
            <span className="flex justify-between gap-3 text-base font-bold mt-1"><span>{g.lista} en la lista</span>{abierta && <span>{dentro} dentro{fin ? `, a ${(PAGO / g.entran).toFixed(2).replace('.', ',')} € cada uno` : ''}</span>}</span>
          </>;
          const estilo = i === elige ? am : { background: 'rgba(255,255,255,.14)', color: '#fff' };
          return abierta ? <div key={g.quien} className="p-3 sm:p-4" style={estilo}>{cuerpo}</div>
            : <button key={g.quien} type="button" onClick={() => abre(i)} aria-label={`Llamar a ${g.quien}`} className="block w-full text-left p-3 sm:p-4 hover:brightness-125" style={estilo}>{cuerpo}</button>;
        })}
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{!abierta ? 'Elige sin ver la puerta' : !fin ? <span className="flex items-center gap-2"><DoorOpen aria-hidden /> Están entrando</span> : elige === 0 ? 'Has llamado a la lista más larga' : elige === 1 ? 'Has llamado al que cumple' : 'Has llamado a la que más trae'}</p>
        {fin && <p className="text-lg leading-snug font-bold mt-1">{GENTE[elige].dice} {elige === 0 ? 'Mira la barra naranja, nunca la blanca.' : elige === 1 ? 'Con él sabes a qué atenerte. Si le pides sesenta, te dirá que no.' : 'Aun así, avísala: los 36 que no vienen también ocupan la lista.'}</p>}
      </div>
      {fin && <button type="button" onClick={otra} className="self-start flex items-center gap-2 px-5 py-4 text-lg font-black" style={am}><RotateCcw aria-hidden /> Elegir otra vez</button>}
    </MarcoPieza>
  );
}
