import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Wind } from 'lucide-react';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Aceitunas por golpe a tiempo y lo que cansa (o descansa) cada golpe. */
const RITMOS = [
  { id: 'lenta', nombre: 'Lenta', bpm: 70, cae: 3, aguante: 7 },
  { id: 'regueton', nombre: 'Reguetón', bpm: 105, cae: 5, aguante: -4 },
  { id: 'house', nombre: 'House', bpm: 124, cae: 7, aguante: -9 },
];
const TIEMPO = 45, MARGEN = 0.13;

/** Vareas un olivo al ritmo de la sesión: lo rápido tira más y cansa antes. */
export default function VareaAlRitmo({ articulo }: { articulo: string }) {
  const { zona, poner, callar, segundos, golpe, suena } = useMezcla(articulo, 'varea_ritmo');
  const [cual, setCual] = useState(1);
  const [juega, setJuega] = useState(false);
  const [queda, setQueda] = useState(TIEMPO);
  const [total, setTotal] = useState(0);
  const [aguante, setAguante] = useState(100);
  const [aviso, setAviso] = useState('');
  const [cambios, setCambios] = useState(0);
  const fin = useRef(0);
  const ultimo = useRef(-1);
  const arbol = useRef<HTMLDivElement>(null);
  const anillo = useRef<HTMLSpanElement>(null);
  const r = RITMOS[cual];

  useEffect(() => {
    if (!juega) return;
    let raf = 0;
    const id = setInterval(() => {
      const q = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000)); setQueda(q);
      if (!q) { setJuega(false); callar(); }
    }, 200);
    const late = () => { const f = (segundos() * r.bpm / 60) % 1; if (anillo.current) anillo.current.style.transform = `scale(${1 + (1 - f) ** 3 * .35})`; raf = requestAnimationFrame(late); };
    raf = requestAnimationFrame(late);
    return () => { clearInterval(id); cancelAnimationFrame(raf); };
  }, [juega, r, segundos, callar]);
  useEffect(() => { if (!suena) setJuega(false); }, [suena]);

  const suenaRitmo = (i: number) => { ultimo.current = -1; void poner([{ id: 'base', src: `/sounds/guias/varea-${RITMOS[i].id}.mp3`, volumen: .8 }]); };
  const empieza = () => { setTotal(0); setAguante(100); setCambios(0); setAviso(''); setQueda(TIEMPO); fin.current = Date.now() + TIEMPO * 1000; setJuega(true); suenaRitmo(cual); };
  const elige = (i: number) => { if (i === cual) return; setCual(i); if (juega) { setCambios(c => c + 1); setAviso(''); suenaRitmo(i); } };
  const caen = (n: number) => {
    const caja = arbol.current;
    if (!caja || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let k = 0; k < n; k++) {
      const o = document.createElement('img'); o.src = '/images/blog/guias/djjae-aceituna.webp'; o.alt = '';
      const x = 62 + Math.random() * 20, y = 34 + Math.random() * 14, gira = Math.random() * 500 - 250;
      o.style.cssText = `position:absolute;width:3.2%;left:${x}%;top:${y}%;pointer-events:none`;
      caja.appendChild(o);
      o.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${caja.clientHeight * (.9 - y / 100)}px) rotate(${gira}deg)`, offset: .9 }, { transform: `translateY(${caja.clientHeight * (.9 - y / 100)}px) rotate(${gira}deg)`, opacity: 0 }], { duration: 650 + Math.random() * 250, easing: 'cubic-bezier(.5,0,.9,.6)' }).onfinish = () => o.remove();
    }
  };
  const varea = () => {
    if (!juega) return;
    const pulsos = segundos() * r.bpm / 60, cerca = Math.round(pulsos), dif = (pulsos - cerca) * 60 / r.bpm;
    void golpe('/sounds/guias/vara-olivo.mp3', .7);
    if (cerca === ultimo.current) return;
    ultimo.current = cerca;
    if (Math.abs(dif) > MARGEN) { setAviso(dif < 0 ? 'Te has adelantado' : 'Llegas tarde'); setAguante(a => Math.max(0, a - 2)); return; }
    if (aguante <= 0 && r.aguante < 0) { setAviso('No te quedan brazos'); return; }
    const n = aguante < 30 && r.aguante < 0 ? Math.ceil(r.cae / 2) : r.cae;
    setAviso('A tiempo'); setTotal(t => t + n); setAguante(a => Math.max(0, Math.min(100, a + r.aguante))); caen(n);
  };
  const acabado = !juega && queda === 0;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#3F5212', color: '#fff' }}>
      <div className="grid lg:grid-cols-[3fr_2fr] lg:items-center max-w-[110rem] mx-auto">
        <div ref={arbol} className="relative overflow-hidden max-lg:portrait:sticky max-lg:portrait:top-0 max-lg:portrait:z-10" style={{ aspectRatio: '3 / 2' }}>
          <img src="/images/blog/guias/djjae-olivar.jpg" alt="Olivar de Jaén en plena cosecha, con lienzos en el suelo y la sierra al fondo" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="px-4 sm:px-8 lg:px-12 py-6">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Varea al ritmo</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">Golpea con la música durante 45 segundos. Cambia de ritmo cuando quieras.</p>
          <div className="grid grid-cols-3 gap-2 mt-4">
            {RITMOS.map((x, i) => <button key={x.id} type="button" aria-pressed={i === cual} onClick={() => elige(i)} className="py-2.5 text-base sm:text-lg font-black leading-tight" style={i === cual ? { background: '#fff', color: '#3F5212' } : { border: '2px solid #fff' }}>{x.nombre}<span className="block text-sm font-bold">{x.bpm} BPM</span></button>)}
          </div>
          <div className="mt-4">
            <p className="text-sm font-black">Brazos</p>
            <div className="h-4 mt-1" style={{ background: 'rgba(255,255,255,.25)' }} role="img" aria-label={`Fuerza que queda: ${aguante} por ciento`}><div className="h-full transition-[width]" style={{ width: `${aguante}%`, background: aguante < 30 ? '#FCA5A5' : '#FFD84D' }} /></div>
          </div>
          <div className="mt-4">{juega
            ? <button type="button" onPointerDown={e => { e.preventDefault(); varea(); }} onKeyDown={e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); varea(); } }} className="relative flex items-center justify-center gap-3 w-full px-6 py-6 text-2xl font-black select-none" style={{ background: '#FFD84D', color: '#161412', touchAction: 'manipulation' }}><span ref={anillo} className="inline-block w-6 h-6 rounded-full" style={{ background: '#3F5212' }} /> Varear</button>
            : <button type="button" onClick={empieza} className="flex items-center justify-center gap-3 w-full px-6 py-6 text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{acabado ? <><RotateCcw aria-hidden /> Otro olivo</> : <><Wind aria-hidden /> Coger la vara</>}</button>}</div>
          <div className="flex items-baseline justify-between mt-4"><p className="text-3xl sm:text-4xl font-black tabular-nums" style={{ color: '#FFD84D' }}>{total} aceitunas</p>{juega && <p className="text-xl font-black tabular-nums">{queda} s</p>}</div>
          <p aria-live="polite" className="text-lg leading-snug font-bold mt-1 min-h-[5rem]">{juega ? aviso || 'Dale justo en el golpe.' : acabado ? (cambios === 0 ? `Todo el rato al mismo ritmo. ${r.aguante < 0 ? 'Los brazos se acaban y dejan de caer. En la pista pasa igual.' : 'No te has cansado, pero tampoco ha caído mucho. Una pista así se duerme.'}` : `Has cambiado ${cambios} ${cambios === 1 ? 'vez' : 'veces'} de ritmo. Apretar y soltar: eso es una sesión de seis horas.`) : 'El house tira más aceitunas y cansa el doble. La lenta te devuelve los brazos.'}</p>
          <p className="text-xs leading-relaxed mt-4">Bases de {enlace('https://freesound.org/people/holizna/sounds/629158/', 'holizna')}, {enlace('https://freesound.org/people/c0mp0s3r/sounds/177422/', 'c0mp0s3r')} y {enlace('https://freesound.org/people/MHentges/sounds/541912/', 'MHentges')}, y vara contra un árbol de {enlace('https://freesound.org/people/Imp_sounds/sounds/840568/', 'Imp_sounds')}, en Freesound (CC0). Olivar: {enlace('https://commons.wikimedia.org/wiki/File:Cosecha_de_aceituna_2018-2019_24J_07.jpg', 'Veinticuatro de Jahén')} (CC BY-SA 4.0). Aceituna: {enlace('https://www.pexels.com/photo/close-up-of-ripe-black-olives-on-tree-branch-34803734/', 'Pexels')}.</p>
        </div>
      </div>
    </section>
  );
}
