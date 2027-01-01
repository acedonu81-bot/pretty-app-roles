import { useState } from 'react';
import { CloudLightning, UserRound, UserRoundX } from 'lucide-react';
import { euros } from '@/data/tarifasDj';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const CODIGO = 'https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763';
const QUIEN = [{ id: 'tu', t: 'Cancelo yo', Icon: UserRound }, { id: 'el', t: 'Cancela el proveedor', Icon: UserRoundX }, { id: 'nadie', t: 'Una riada', Icon: CloudLightning }] as const;
const PAPEL = [{ id: 'nada', t: 'Solo «señal»' }, { id: 'arras', t: 'Arras del 1454' }, { id: 'plazos', t: 'Plazos con fechas' }] as const;
type Q = typeof QUIEN[number]['id']; type L = typeof PAPEL[number]['id'];
/** parte de la señal que vuelve a tu bolsillo; null = no se sabe sin discutirlo */
const CASOS: Record<L, Record<Q, { vuelve: number | null; por: string }>> = {
  nada: {
    tu: { vuelve: null, por: 'El papel no dice qué pasa si te echas atrás. El proveedor puede quedársela y hasta pedirte los daños. Tú puedes decir que es demasiado. Toca discutir.' },
    el: { vuelve: null, por: 'Puedes pedirle que cumpla o que te devuelva lo pagado, más los daños. Pero cuánto son esos daños lo tienes que demostrar tú.' },
    nadie: { vuelve: null, por: 'Nadie responde de lo que no se podía evitar. Lo lógico es recuperar lo que no se ha gastado, pero nadie lo dejó escrito.' },
  },
  arras: {
    tu: { vuelve: 0, por: 'Son el precio de arrepentirse. Te vas cuando quieras, sin dar explicaciones, y la pierdes entera.' },
    el: { vuelve: 2, por: 'Si se arrepiente quien la cobró, te la devuelve doblada.' },
    nadie: { vuelve: null, por: 'Las arras hablan de arrepentirse, no de una riada. Añade una línea para eso: cambio de fecha o devolución.' },
  },
  plazos: {
    tu: { vuelve: 0.5, por: 'Aquí pone: antes de 90 días vuelve entera; de 90 a 30, la mitad; después, nada. Cancelas a 60 días.' },
    el: { vuelve: 1, por: 'Vuelve entera y, si lo escribes, se compromete a buscarte a otro del mismo nivel.' },
    nadie: { vuelve: 1, por: 'Aquí pone: cambio de fecha sin coste y, si no hay fecha buena para los dos, se devuelve.' },
  },
};

/** Una señal, alguien que cancela y tres maneras de haberlo escrito. */
export default function QuienSeQuedaLaSenal({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'quien_senal');
  const [s, setS] = useState(300);
  const [q, setQ] = useState<Q>('tu');
  const [l, setL] = useState<L>('nada');
  const c = CASOS[l][q], dinero = c.vuelve === null ? null : c.vuelve * s;
  const suena = (nl: L, nq: Q) => { const v = CASOS[nl][nq].vuelve; sonar(v ? '/sounds/guias/monedas.mp3' : '/sounds/guias/billetes-papel.mp3'); };
  const boton = (si: boolean) => (si ? { background: '#FFD84D', color: '#161412', border: '2px solid #FFD84D' } : { border: '2px solid #fff' });
  return (
    <MarcoPieza zona={zona} color="#1E3A8A" foto="contra-2" alt="Una mano con un bolígrafo cuenta billetes de euro sobre unos papeles" pos="55% 62%" titulo="¿Quién se queda la señal?"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{dinero === null ? 'A discutir' : `Recuperas ${euros(Math.round(dinero))} €`}</p>}
      creditos={<>Arras: {enlace(`${CODIGO}#art1454`, 'artículo 1454 del Código Civil')}, pensado para compraventas; para usarlo en un servicio, dilo en el contrato. Incumplir: {enlace(`${CODIGO}#art1124`, 'artículo 1124')}. Lo inevitable: {enlace(`${CODIGO}#art1105`, 'artículo 1105')}. Los plazos son un ejemplo. Sonidos de {enlace('https://freesound.org/people/florianreichelt/sounds/447458/', 'florianreichelt')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/close-up-of-hand-holding-euro-banknotes-and-contract-34862518/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Pagas para reservar la fecha y algo se tuerce. La misma señal acaba en un bolsillo u otro según lo que firmaste.</p>
      <label className="flex justify-between text-base font-bold mt-5" htmlFor="qs-s"><span>Has dado</span><span className="tabular-nums">{euros(s)} €</span></label>
      <input id="qs-s" type="range" min={100} max={2000} step={50} value={s} aria-valuetext={`${s} euros`} onChange={e => setS(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <p className="text-base font-bold mt-3 mb-2" id="qs-q">Qué pasa</p>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="qs-q">{QUIEN.map(x => <button key={x.id} type="button" aria-pressed={x.id === q} onClick={() => { setQ(x.id); suena(l, x.id); }} className="flex items-center gap-2 px-3 py-2.5 text-base font-black" style={boton(x.id === q)}><x.Icon aria-hidden size={20} /> {x.t}</button>)}</div>
      <p className="text-base font-bold mt-4 mb-2" id="qs-l">Qué pone el papel</p>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="qs-l">{PAPEL.map(x => <button key={x.id} type="button" aria-pressed={x.id === l} onClick={() => { setL(x.id); suena(x.id, q); }} className="px-3 py-2.5 text-base font-black" style={boton(x.id === l)}>{x.t}</button>)}</div>
      <div aria-live="polite" className="min-h-[10rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{dinero === null ? 'Depende de quién aguante más' : dinero === 0 ? `Pierdes ${euros(s)} €` : dinero > s ? `Recuperas ${euros(dinero)} €, el doble` : dinero === s ? `Recuperas los ${euros(s)} €` : `Recuperas ${euros(Math.round(dinero))} € y pierdes ${euros(Math.round(s - dinero))} €`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{c.por}</p>
      </div>
    </MarcoPieza>
  );
}
