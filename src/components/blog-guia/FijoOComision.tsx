import { useState } from 'react';
import { CONVENIO, URL_CONVENIO } from '@/data/convenioDiscoteca';
import { useMezcla } from './useMezcla';

const FIJO = parseFloat(CONVENIO.rrpp.dia.replace(',', '.'));
const NOCHES = [
  { sabes: 'Segundo sábado de enero. Nadie tiene un duro.', gente: 14, pasa: 'Vinieron los de siempre. Los de siempre son catorce.' },
  { sabes: 'Viernes. Pincha alguien que la gente conoce.', gente: 71, pasa: 'Te escribió hasta gente que no tenías en el móvil.' },
  { sabes: 'Sábado normal. Lleva lloviendo desde las ocho.', gente: 23, lluvia: true, pasa: 'Cuarenta te dijeron que sí. Con lluvia, un sí vale la mitad.' },
  { sabes: 'Víspera de fiesta. Pero hay otras tres fiestas.', gente: 58, pasa: 'Los que confirmaste uno a uno vinieron. Los del mensaje a todos, no.' },
];
const eur = (n: number) => `${n.toFixed(2).replace('.', ',').replace(',00', '')} €`;

/** Cuatro noches. Eliges fijo o comisión sin saber cuánta gente vendrá, y al final comparas con haber hecho siempre lo mismo. */
export default function FijoOComision({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'fijo_o_comision');
  const [trato, setTrato] = useState(2);
  const [elegido, setElegido] = useState<('fijo' | 'comision')[]>([]);
  const [paso, setPaso] = useState(0);
  const visto = elegido.length > paso, fin = paso === NOCHES.length;
  const n = NOCHES[Math.min(paso, NOCHES.length - 1)];
  const cobra = (k: number, modo: 'fijo' | 'comision') => (modo === 'fijo' ? FIJO : NOCHES[k].gente * trato);
  const suma = (modo: (k: number) => 'fijo' | 'comision') => NOCHES.reduce((s, _, k) => s + cobra(k, modo(k)), 0);
  const elige = (m: 'fijo' | 'comision') => {
    setElegido(e => [...e, m]);
    const club = 0.15 + n.gente / 90, lluvia = n.lluvia ? 0.7 : 0;
    if (suena) { volumen('club', club); volumen('lluvia', lluvia); } else void poner([{ id: 'club', src: '/sounds/guias/club-fuera.mp3', volumen: club }, { id: 'lluvia', src: '/sounds/guias/lluvia.mp3', volumen: lluvia }]);
  };
  const siguiente = () => { setPaso(paso + 1); if (paso === NOCHES.length - 1) callar(); };
  const otra = () => { setElegido([]); setPaso(0); };
  const finales = [
    { que: 'Tú', total: suma(k => elegido[k] ?? 'fijo') },
    { que: 'Siempre fijo', total: suma(() => 'fijo') },
    { que: 'Siempre comisión', total: suma(() => 'comision') },
  ];
  const mejor = Math.max(...finales.map(f => f.total));
  const luz = fin ? 0.5 : visto ? 0.25 + n.gente / 80 : 0.18;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#581C87', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[40rem]">
        <div className="relative h-44 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#2E0F4A' }}>
          <img src="/images/blog/guias/promotor-sala.jpg" alt="Público de una discoteca visto desde la mesa del DJ" className="absolute inset-0 w-full h-full object-cover motion-safe:transition-[filter] duration-700" style={{ filter: `brightness(${luz.toFixed(2)})` }} />
          {!fin && <p className="absolute left-4 sm:left-10 bottom-4 sm:bottom-8 font-black leading-none"><span className="block text-7xl sm:text-9xl tabular-nums" style={{ color: '#FFD84D' }}>{visto ? n.gente : '¿?'}</span><span className="block text-lg sm:text-2xl mt-1">han dicho tu nombre en la puerta</span></p>}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">¿Fijo o por cabeza?</h2>
          {!fin ? <>
            <p className="text-base font-bold mt-3">Noche {paso + 1} de {NOCHES.length}</p>
            <p className="text-xl sm:text-3xl font-black leading-snug min-h-[4rem] sm:min-h-[6rem]" aria-live="polite">{visto ? n.pasa : n.sabes}</p>
            {visto ? <>
              <p className="text-lg mt-2">Has elegido {elegido[paso] === 'fijo' ? 'fijo' : 'comisión'}: <strong style={{ color: '#FFD84D' }}>{eur(cobra(paso, elegido[paso]))}</strong>. {elegido[paso] === 'fijo' ? 'A comisión' : 'Con el fijo'} habrían sido {eur(cobra(paso, elegido[paso] === 'fijo' ? 'comision' : 'fijo'))}.</p>
              <div><button type="button" onClick={siguiente} className="mt-5 px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{paso === NOCHES.length - 1 ? 'Hacer cuentas' : 'Siguiente noche'}</button></div>
            </> : <div className="grid grid-cols-2 gap-3 mt-3">
              <button type="button" onClick={() => elige('fijo')} className="px-3 py-4 text-lg sm:text-xl font-black leading-tight" style={{ background: '#fff', color: '#161412' }}>Fijo<span className="block text-base font-bold">{eur(FIJO)}</span></button>
              <button type="button" onClick={() => elige('comision')} className="px-3 py-4 text-lg sm:text-xl font-black leading-tight" style={{ background: '#FFD84D', color: '#161412' }}>Comisión<span className="block text-base font-bold">{eur(trato)} por persona</span></button>
            </div>}
          </> : <>
            <ol className="mt-5 space-y-4">{finales.map(f => (
              <li key={f.que}><span className="flex justify-between text-lg sm:text-2xl font-black"><span>{f.que}</span><span className="tabular-nums">{eur(f.total)}</span></span>
                <span className="block h-5 mt-1" style={{ width: `${(f.total / mejor) * 100}%`, background: f.que === 'Tú' ? '#FFD84D' : 'rgba(255,255,255,.4)' }} /></li>))}</ol>
            <p className="text-lg leading-snug mt-5">Cambia lo que te pagan por persona y mira a partir de cuánto te compensa arriesgar.</p>
            <div><button type="button" onClick={otra} className="mt-4 px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>Jugar otra vez</button></div>
          </>}
          <label className="block mt-5 text-base font-bold">Tu trato: {eur(trato)} por persona
            <input type="range" min={1} max={5} step={0.5} value={trato} onChange={e => setTrato(Number(e.target.value))} aria-valuetext={eur(trato)} className="block w-full h-9 accent-[#FFD84D]" /></label>
          <p className="text-xs leading-relaxed mt-4">El fijo es el mínimo por día, en bruto, del <a className="underline" href={URL_CONVENIO} target="_blank" rel="noopener noreferrer">convenio de discotecas de 2026</a>. Las noches, la gente y la comisión son un ejemplo: no hay cifras oficiales. Foto: <a className="underline" href="https://burst.shopify.com/photos/dj-crowd" target="_blank" rel="noopener noreferrer">Burst</a>. Sonidos de <a className="underline" href="https://freesound.org/s/178016/" target="_blank" rel="noopener noreferrer">LampEight</a> y <a className="underline" href="https://freesound.org/s/534929/" target="_blank" rel="noopener noreferrer">jordanrainer325</a> (CC0).</p>
        </div>
      </div>
    </section>
  );
}
