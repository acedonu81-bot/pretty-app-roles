import { useEffect, useState } from 'react';
import { Footprints, Frown, PartyPopper, Utensils } from 'lucide-react';
import { CUCHUFLETA, conIva, eur } from '@/data/preciosAnimadores';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

type Rato = 'solos' | 'comen' | 'aburridos' | 'juegan';
/** Una comida de ejemplo, de dos a ocho, en medias horas. */
const TARDE: { momento: string; rato: Rato }[] = [
  { momento: 'Aperitivo', rato: 'solos' }, { momento: 'Aperitivo', rato: 'solos' },
  { momento: 'Comida', rato: 'comen' }, { momento: 'Comida', rato: 'comen' },
  { momento: 'Los mayores siguen comiendo', rato: 'aburridos' },
  { momento: 'La tarta', rato: 'comen' },
  { momento: 'Café', rato: 'aburridos' }, { momento: 'Café', rato: 'aburridos' },
  ...Array.from({ length: 4 }, () => ({ momento: 'Copas', rato: 'aburridos' as const })),
];
const N = TARDE.length;
const RATOS = {
  juegan: { Icon: PartyPopper, color: '#FFD84D', dice: 'Jugando', oye: 0.22 },
  comen: { Icon: Utensils, color: '#FFFFFF', dice: 'Comiendo', oye: 0.08 },
  solos: { Icon: Footprints, color: '#A7F3D0', dice: 'A su aire', oye: 0.3 },
  aburridos: { Icon: Frown, color: '#FDA4AF', dice: '«Me aburro»', oye: 1 },
} as const;
const hora = (i: number) => `${14 + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`;
const dura = (n: number) => n === 1 ? 'media hora' : `${n === 2 || n === 3 ? 'una hora' : `${['', '', 'dos', 'tres', 'cuatro', 'cinco'][Math.floor(n / 2)]} horas`}${n % 2 ? ' y media' : ''}`;
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Eliges a qué hora llegan los animadores y cuánto se quedan, y oyes la tarde entera desde la mesa de los mayores. */
export default function LaTardeDeLaComunion({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar } = useMezcla(articulo, 'tarde_comunion');
  const [llegan, setLlegan] = useState(0);
  const [horas, setHoras] = useState(2);
  const [va, setVa] = useState(-1);
  const anda = va >= 0 && va < N;
  const fin = va === N;
  const seVan = Math.min(N, llegan + horas * 2);
  const estan = (i: number) => i >= llegan && i < seVan;
  const ratoDe = (i: number): Rato => estan(i) && TARDE[i].rato !== 'comen' ? 'juegan' : TARDE[i].rato;
  const ahora = Math.min(Math.max(va, 0), N - 1);
  const rato = ratoDe(ahora);
  const oye = RATOS[rato].oye;

  useEffect(() => {
    if (!anda) return;
    const t = window.setTimeout(() => setVa(v => v + 1), 800);
    return () => clearTimeout(t);
  }, [anda, va]);
  useEffect(() => { if (anda) volumen('ninos', oye); }, [anda, oye, volumen]);
  useEffect(() => { if (fin) callar(); }, [fin, callar]);

  const cambia = (f: () => void) => { callar(); setVa(-1); f(); };
  const empieza = () => {
    setVa(0);
    void poner([{ id: 'mayores', src: '/sounds/guias/comedor-lleno.mp3', volumen: 0.45 }, { id: 'ninos', src: '/sounds/guias/cumple-ninos.mp3', volumen: RATOS[ratoDe(0)].oye }]);
  };
  const cuenta = (f: (i: number) => boolean) => TARDE.filter((_, i) => f(i)).length;
  const aburridos = cuenta(i => ratoDe(i) === 'aburridos');
  const aperitivo = cuenta(i => estan(i) && TARDE[i].rato === 'solos');
  const comiendo = cuenta(i => estan(i) && TARDE[i].rato === 'comen');
  const precio = CUCHUFLETA.horas[horas][1];
  const pega = aperitivo > 0 ? 'Han llegado con el aperitivo, cuando los niños ya corrían solos.'
    : comiendo > 1 ? `De lo que pagas, ${dura(comiendo)} se va mirando cómo comen.` : '';
  const dice = aburridos === 0 ? 'Nadie ha dicho «me aburro» en toda la tarde.'
    : `Los niños se han aburrido ${dura(aburridos)}. ${aburridos <= 2 ? 'Con eso puede un padre y una pelota.' : seVan < N - 1 ? 'Casi todo con las copas, cuando los animadores ya se habían ido.' : ''}`;
  const boton = (si: boolean) => si ? { background: '#fff', color: '#161412' } : { border: '2px solid rgba(255,255,255,.55)' };
  const capa = (r: Rato, id: number, alt: string, pos: string) => (
    <img src={`/images/blog/guias/comanim-${id}.jpg`} alt={rato === r ? alt : ''} aria-hidden={rato !== r} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300" style={{ objectPosition: pos, opacity: rato === r && va >= 0 ? 1 : 0 }} />);

  return (
    <MarcoPieza zona={zona} color="#1E40AF" foto="comanim-1" alt="Un niño con tirantes, tumbado de aburrimiento sobre la mesa de una celebración" pos="55% 50%" titulo="¿A qué hora los traes?"
      sobre={<>
        {capa('comen', 3, 'Un niño come en una mesa con mantel blanco', '50% 45%')}
        {capa('juegan', 5, 'Dos niños metidos en sacos, a punto de salir a la carrera', '50% 30%')}
        {capa('solos', 5, 'Dos niños en el jardín', '50% 30%')}
        <p className="absolute left-0 bottom-0 px-4 py-2 font-black" style={{ background: RATOS[rato].color, color: '#161412' }}><span className="text-2xl sm:text-4xl tabular-nums">{hora(fin ? N : ahora)}</span></p>
      </>}
      creditos={<>Horario de ejemplo: pon el vuestro. Precio de {enlace(CUCHUFLETA.url, 'la tarifa de Cuchufleta')}, en Madrid, con dos animadores y hasta {CUCHUFLETA.tope[1]} niños. Comedor de La Pepica, en Valencia, grabado por {enlace('https://freesound.org/people/fadyhaddad/sounds/540807/', 'fadyhaddad')}, y niños, por Engangskameraten en Freesound (CC0). Fotos: {enlace('https://www.pexels.com/photo/a-kid-sitting-at-a-dining-table-pouting-6184778/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Se come a las tres. Elige cuándo llegan los animadores y escucha la tarde desde la mesa de los mayores.</p>
      <label className="flex justify-between text-base font-bold mt-4" htmlFor="tarde-llegan"><span>Llegan a las</span><span className="tabular-nums">{hora(llegan)}</span></label>
      <input id="tarde-llegan" type="range" min={0} max={8} value={llegan} aria-valuetext={hora(llegan)} onChange={e => cambia(() => setLlegan(Number(e.target.value)))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div role="group" aria-label="Cuánto se quedan" className="flex gap-1.5 mt-1">{[2, 3, 4].map(n => <button key={n} type="button" aria-pressed={horas === n} onClick={() => cambia(() => setHoras(n))} className="px-4 py-2 text-base font-black" style={boton(horas === n)}>{n} horas</button>)}</div>
      <div className="mt-5" aria-hidden="true">
        <div className="grid grid-cols-12 text-xs font-bold mb-1"><span className="py-0.5 px-1 whitespace-nowrap overflow-hidden" style={{ gridColumn: `${llegan + 1} / ${seVan + 1}`, background: '#FFD84D', color: '#161412' }}>Animadores</span></div>
        <div className="grid grid-cols-12 gap-0.5">{TARDE.map((_, i) => {
          const { Icon, color } = RATOS[ratoDe(i)], ya = va >= i;
          return <span key={i} className="h-10 flex items-center justify-center transition-colors duration-300" style={{ background: ya ? color : 'rgba(255,255,255,.16)', color: '#161412', outline: anda && va === i ? '3px solid #fff' : undefined }}>{ya && <Icon className="w-4 h-4 sm:w-5 sm:h-5" />}</span>;
        })}</div>
        <div className="grid grid-cols-6 text-xs tabular-nums mt-1">{[14, 15, 16, 17, 18, 19].map(h => <span key={h}>{h} h</span>)}</div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" onClick={anda ? () => cambia(() => undefined) : empieza} className="px-7 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{anda ? 'Parar' : fin ? 'Otra vez' : 'Que empiece la comida'}</button>
        <p className="text-base font-bold">{eur(precio)} + IVA <span className="font-normal">({eur(conIva(precio))})</span></p>
      </div>
      <div className="min-h-[6.5rem] mt-3" aria-live={anda ? 'off' : 'polite'}>
        {anda && <p className="font-black leading-tight" style={{ color: RATOS[rato].color }}><span className="text-3xl tabular-nums">{hora(ahora)} </span><span className="text-xl">{TARDE[ahora].momento}</span><span className="block text-2xl mt-1">{RATOS[rato].dice}</span></p>}
        {fin && <p className="text-lg leading-snug font-bold">{pega} {dice}</p>}
      </div>
    </MarcoPieza>
  );
}
