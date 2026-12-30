import { useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { useSonidos } from './useSonidos';

const SITIOS = ['Salida', 'Aseos', 'Comedor', 'Sala de conciertos', 'Taquilla'];
const VISITAS = [
  { voz: 'pt-aseos', idioma: 'Portugués', dice: 'Onde fica o banheiro?', es: '¿Dónde está el baño?', va: 'Aseos', responde: 'Por aqui, por favor.' },
  { voz: 'en-salida', idioma: 'Inglés', dice: 'Where is the exit?', es: '¿Dónde está la salida?', va: 'Salida', responde: 'This way, please.' },
  { voz: 'de-comedor', idioma: 'Alemán', dice: 'Entschuldigen Sie bitte, wo ist der Speisesaal?', es: 'Disculpe, por favor, ¿dónde está el comedor?', va: 'Comedor', responde: 'Hier entlang, bitte.' },
  { voz: 'fr-sala', idioma: 'Francés', dice: 'Où est la salle de concert ?', es: '¿Dónde está la sala de conciertos?', va: 'Sala de conciertos', responde: "Par ici, s'il vous plaît." },
  { voz: 'it-comedor', idioma: 'Italiano', dice: "Mi scusi, dov'è la sala da pranzo?", es: 'Perdone, ¿dónde está el comedor?', va: 'Comedor', responde: 'Da questa parte, prego.' },
];

/** Cinco visitantes preguntan de viva voz en su idioma y hay que mandarlos al sitio bueno. */
export default function PreguntanEnElStand({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'preguntan_en_el_stand');
  const [n, setN] = useState(0);
  const [oido, setOido] = useState(false);
  const [elige, setElige] = useState<string | null>(null);
  const [bien, setBien] = useState(0);
  const fin = n === VISITAS.length;
  const v = VISITAS[Math.min(n, VISITAS.length - 1)];
  const oir = (i = n) => { setOido(true); sonar(`/sounds/guias/voz-${VISITAS[i].voz}.mp3`); };
  const mandar = (s: string) => { if (elige) return; setElige(s); if (s === v.va) setBien(b => b + 1); };
  const siguiente = () => { setElige(null); setN(n + 1); if (n + 1 < VISITAS.length) oir(n + 1); };

  return (
    <section ref={zona} aria-labelledby="pieza" className="grid lg:grid-cols-[1.1fr_1fr]" style={{ background: '#00594F', color: '#fff' }}>
      <div className="px-5 sm:px-10 py-10 lg:py-14 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Te preguntan a ti. ¿A dónde los mandas?</h2>
        {fin ? (
          <div className="mt-8" aria-live="polite">
            <p className="text-7xl font-black" style={{ color: '#FFD84D' }}>{bien} de {VISITAS.length}</p>
            <p className="text-xl mt-3 max-w-lg">{bien >= 4 ? 'Cinco idiomas y nadie se ha perdido. Pon en tu perfil los que entiendes de verdad, aunque no los hables perfectos.' : 'Con quince frases sencillas por idioma lo resuelves casi todo. Apréndete las tres de siempre: aseos, comedor y salida.'}</p>
            <button type="button" onClick={() => { setN(0); setBien(0); setOido(false); }} className="mt-6 px-6 py-3.5 font-black text-lg" style={{ background: '#fff', color: '#00594F' }}>Otra vez</button>
          </div>
        ) : (<>
          <p className="text-lg mt-3 mb-7">Son personas de verdad, cada una en su idioma. Visitante {n + 1} de {VISITAS.length}.</p>
          <button type="button" onClick={() => oir()} className="flex items-center gap-4 w-full max-w-lg px-6 py-5 text-left text-xl sm:text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>
            <Volume2 size={30} className="shrink-0" /> {oido ? 'Escuchar otra vez' : 'Que se acerque el primero'}
          </button>
          <div className="flex flex-wrap gap-2.5 mt-6" role="group" aria-label="Sitios a los que mandarlo">{SITIOS.map(s => {
            const buena = elige && s === v.va, mala = elige === s && s !== v.va;
            return <button key={s} type="button" disabled={!oido || !!elige} onClick={() => mandar(s)} className="px-5 py-3 text-lg font-bold rounded-full disabled:cursor-default"
              style={{ border: '2px solid #fff', background: buena ? '#fff' : mala ? '#B3261E' : 'transparent', color: buena ? '#00594F' : '#fff', opacity: !oido || (elige && !buena && !mala) ? 0.55 : 1 }}>{s}</button>;
          })}</div>
          <div className="min-h-[13rem] mt-7" aria-live="polite">{elige && (<>
            <p className="text-sm font-bold">{v.idioma}{elige !== v.va && `. No era ${elige.toLowerCase()}, era ${v.va.toLowerCase()}`}</p>
            <p className="text-2xl sm:text-3xl font-black leading-tight my-1">«{v.dice}»</p>
            <p className="text-lg">{v.es} Contesta señalando el camino: <strong>{v.responde}</strong></p>
            <button type="button" onClick={siguiente} className="mt-4 inline-flex items-center gap-2 text-xl font-black underline underline-offset-8" style={{ color: '#FFD84D' }}>{n + 1 < VISITAS.length ? 'Que pase el siguiente' : 'Ver qué tal'} <ArrowRight size={20} /></button>
          </>)}</div>
        </>)}
        <p className="text-xs mt-6" style={{ color: '#CDE8E3' }}>Voces de Wikimedia Commons: inglés y francés, <a className="underline" href="https://commons.wikimedia.org/wiki/File:French_Where_is_the_concert_hall.wav" target="_blank" rel="noopener noreferrer">Czechcamp</a> (CC0); alemán e italiano, <a className="underline" href="https://commons.wikimedia.org/wiki/File:De-Entschuldigen_Sie_bitte_wo_ist_der_Speisesaal.ogg" target="_blank" rel="noopener noreferrer">SabineWanner</a>, y portugués, <a className="underline" href="https://commons.wikimedia.org/wiki/File:Onde_fica_o_banheiro.ogg" target="_blank" rel="noopener noreferrer">Ikescs</a> (<a className="underline" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>). Volumen igualado.</p>
      </div>
      <figure className="relative lg:min-h-[34rem]"><img src="/images/blog/guias/azafata-2.jpg" alt="Salón de actos con banderas, flores y sillas preparadas antes de que entre la gente" loading="lazy" className="block w-full h-64 lg:absolute lg:inset-0 lg:h-full object-cover" /></figure>
    </section>
  );
}
