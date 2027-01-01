import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const PAISES = ['Alemanes', 'Ingleses', 'Españoles'];
/** Mejor puesto de cada canción en las listas de Alemania, Reino Unido y España (Wikipedia en inglés, 1 ene 2027). */
const TEMAS: { tema: string; de: string; puestos: [number, number | null, number | null]; nota: string }[] = [
  { tema: 'Atemlos durch die Nacht', de: 'Helene Fischer', puestos: [1, null, null], nota: 'La mesa alemana se sube a las sillas. Las otras dos preguntan qué es esto.' },
  { tema: 'Sweet Caroline', de: 'Neil Diamond', puestos: [37, 8, null], nota: 'Los ingleses la cantan en los partidos. Los demás aprenden el «oh, oh, oh» a la segunda.' },
  { tema: 'Bailando', de: 'Enrique Iglesias', puestos: [31, 75, 1], nota: 'La familia de aquí, entera. En Reino Unido duró una semana en la lista.' },
  { tema: 'Waka Waka', de: 'Shakira', puestos: [1, 21, 1], nota: 'Casi. A los ingleses les suena del Mundial y se acercan a mirar.' },
  { tema: 'Livin’ la Vida Loca', de: 'Ricky Martin', puestos: [6, 1, 2], nota: 'Las tres mesas en pie, y cada una cree que es su canción.' },
  { tema: 'Mambo No. 5', de: 'Lou Bega', puestos: [1, 1, 1], nota: 'Número uno en los tres países. Para la primera media hora, no hay otra igual.' },
  { tema: 'Aserejé', de: 'Las Ketchup', puestos: [1, 1, 1], nota: 'También número uno en los tres. Y el baile se lo saben, aunque digan que no.' },
  { tema: 'I Gotta Feeling', de: 'The Black Eyed Peas', puestos: [3, 1, 2], nota: 'Nadie la pide y todos la bailan. Guárdala para cuando la pista flojee.' },
];
const nivel = (p: number | null) => (p === null ? 0 : p <= 10 ? 2 : p <= 40 ? 1 : 0);
const COMO = ['Sentados', 'Alguno se levanta', 'Todos en pie'];

/** Una boda con tres mesas de tres países: qué canción levanta a cada una. */
export default function QuienSeLevanta({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'quien_se_levanta');
  const [cual, setCual] = useState<number | null>(null);
  const t = cual === null ? null : TEMAS[cual];
  const pie = t ? t.puestos.filter(p => nivel(p) === 2).length : 0;
  const elige = (i: number) => { setCual(i); sonar('/sounds/guias/aplauso-corto.mp3', { volumen: [.15, .35, .65, 1][TEMAS[i].puestos.filter(p => nivel(p) === 2).length] }); };
  return (
    <MarcoPieza zona={zona} color="#155E75" foto="djpmi-ball" alt="Gente del pueblo baila con los brazos en alto en una plaza de Mallorca, entre palmeras y guirnaldas" pos="45% 60%" titulo="¿Quién se levanta?"
      sobre={<div className="absolute inset-x-0 bottom-0 grid grid-cols-3 gap-1 p-2 sm:p-4">
        {PAISES.map((p, i) => {
          const n = t ? nivel(t.puestos[i]) : 0, puesto = t?.puestos[i];
          return <div key={p} className="self-end px-2 py-2 text-center transition-all duration-300" style={{ background: !t ? 'rgba(255,255,255,.92)' : n === 2 ? '#FFD84D' : n === 1 ? '#CFFAFE' : 'rgba(255,255,255,.85)', color: '#161412', paddingBottom: t ? 8 + n * 22 : 8 }}>
            <p className="text-sm sm:text-lg font-black leading-tight">{p}</p>
            <p className="text-2xl sm:text-4xl font-black leading-none mt-1">{!t ? '?' : puesto ? `${puesto}.º` : 'No'}</p>
          </div>;
        })}
      </div>}
      creditos={<>El número es el puesto más alto que alcanzó cada canción en la lista oficial de su país, según {enlace('https://en.wikipedia.org/wiki/Mambo_No._5', 'Wikipedia')}. «No» es que no hemos encontrado que entrara. Aplausos de {enlace('https://freesound.org/people/Sclolex/sounds/261617/', 'Sclolex')}, en Freesound (CC0). Foto: {enlace('https://commons.wikimedia.org/wiki/File:Ballada_popular_1.jpg', 'Antoni Salvà')} (CC BY-SA 4.0), fiestas de s’Estanyol.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Una mesa alemana, una inglesa y una de aquí. Busca la que levanta a las tres.</p>
      <div className="grid grid-cols-2 gap-2 mt-5">
        {TEMAS.map((x, i) => <button key={x.tema} type="button" aria-pressed={i === cual} onClick={() => elige(i)} className="text-left px-3 py-2.5 leading-tight" style={i === cual ? { background: '#FFD84D', color: '#161412' } : { background: '#fff', color: '#161412' }}><span className="block text-base sm:text-lg font-black">{x.tema}</span><span className="block text-sm">{x.de}</span></button>)}
      </div>
      <div aria-live="polite" className="min-h-[7.5rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{!t ? 'Nadie baila todavía' : pie === 3 ? 'Las tres mesas' : pie === 0 ? 'Ninguna mesa entera' : `${pie} de 3 mesas`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{t ? t.nota : 'Toca una canción y mira qué puesto tuvo en cada país.'}</p>
        {t && <p className="sr-only">{PAISES.map((p, i) => `${p}: ${COMO[nivel(t.puestos[i])]}`).join('. ')}</p>}
      </div>
    </MarcoPieza>
  );
}
