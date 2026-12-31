import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const GENTE = [
  { id: 'ventas', quien: 'El de ventas, que va por la tercera copa', calor: 2, dice: 'El de ventas le ha contado al jefe la verdad sobre el cliente de Burgos.' },
  { id: 'nueva', quien: 'La que entró el lunes', calor: -1, dice: 'La nueva no ha dicho nada en toda la cena. Sigue sin saber cómo se llama nadie.' },
  { id: 'aumento', quien: 'El que quiere un aumento', calor: -2, dice: 'El del aumento ha sacado el tema antes del primer plato.' },
  { id: 'cuentas', quien: 'La de contabilidad', calor: 1, dice: 'La de contabilidad cuenta muy bien las historias. Se ha acercado media mesa.' },
  { id: 'veterano', quien: 'El que lleva treinta años', calor: 1, dice: 'El veterano ha sacado la foto de la cena de 1996. El jefe tenía pelo.' },
];

/** Sientas a dos personas al lado del jefe y sale cómo va la cena y qué le hace falta. */
export default function AlLadoDelJefe({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'al_lado_del_jefe');
  const [sentados, setSentados] = useState<string[]>([]);
  const [servida, setServida] = useState(false);
  const elegidos = GENTE.filter(g => sentados.includes(g.id));
  const calor = elegidos.reduce((s, g) => s + g.calor, 0);
  const sienta = (id: string) => { setServida(false); callar(); setSentados(s => (s.includes(id) ? s.filter(x => x !== id) : [...s.slice(-1), id])); };
  const sirve = () => { setServida(true); sonar('/sounds/guias/navidad-campanas.mp3', { volumen: 0.7 }); sonar('/sounds/guias/cena-gente.mp3', { solo: false, volumen: 0.45 }); };
  const falta = calor <= -1 ? 'Esa mesa necesita que alguien de fuera se acerque. Un mago de cerca, en los postres.' : calor >= 3 ? 'Ahí no hace falta nada. Un DJ para después, y el agua a mano.' : 'Va bien. Música bajita en la cena y que suba cuando retiren los platos.';
  return (
    <MarcoPieza zona={zona} color="#14532D" foto="cenanav-3" alt="Mesa puesta para la cena de Navidad, con mantel de cuadros, copas rojas y un árbol al lado" titulo="¿A quién sientas al lado del jefe?"
      creditos={<>Cualquier parecido con tu oficina es cosa tuya. Campanas de Ihaksi y cena de craigsmith, en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:373_El_Corte_Ingl%C3%A9s,_av._Diagonal_617_(Barcelona),_decoraci%C3%B3_nadalenca.jpg" target="_blank" rel="noopener noreferrer">Enric</a>, CC BY 4.0.</>}>
      <p className="text-lg sm:text-xl mt-3">Hay dos sillas. Elige.</p>
      <div className="flex flex-col gap-2 mt-3">{GENTE.map(g => { const si = sentados.includes(g.id); return (
        <button key={g.id} type="button" aria-pressed={si} onClick={() => sienta(g.id)} className="text-left px-4 py-2.5 text-base sm:text-lg font-black" style={si ? { background: '#fff', color: '#161412' } : { border: '2px solid rgba(255,255,255,.6)' }}>{g.quien}</button>); })}</div>
      <div className="mt-4 min-h-[11rem]" aria-live="polite">
        {servida && elegidos.length === 2
          ? <><p className="text-lg sm:text-xl leading-snug">{elegidos[0].dice} {elegidos[1].dice}</p><p className="text-lg sm:text-xl font-black leading-snug mt-3" style={{ color: '#FFD84D' }}>{falta}</p></>
          : <button type="button" onClick={sirve} disabled={elegidos.length < 2} className="px-7 py-3.5 text-lg font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}>{elegidos.length < 2 ? `Falta${elegidos.length === 0 ? 'n dos' : ' uno'}` : 'Servir la cena'}</button>}
      </div>
    </MarcoPieza>
  );
}
