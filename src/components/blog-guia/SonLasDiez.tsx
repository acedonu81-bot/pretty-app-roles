import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const LIOS: { pasa: string; suena: string; aquien: string[]; bien: number; siBien: string; siMal: string; oscuro?: boolean }[] = [
  { pasa: 'Se va la luz del escenario.', suena: 'se-va-la-luz', oscuro: true, aquien: ['Al técnico de la sala', 'Al DJ', 'Al camarero'], bien: 0, siBien: 'Sabe qué diferencial ha saltado y qué lo ha hecho saltar. Dos minutos. Por eso su número va apuntado, y no el de la oficina.', siMal: 'Te mira a oscuras. El cuadro eléctrico está detrás de una puerta con llave y él no la tiene.' },
  { pasa: 'Se rompe una botella en mitad de la pista.', suena: 'cristal-rompe', aquien: ['A seguridad', 'A quien limpia', 'Lo recoges tú'], bien: 1, siBien: 'Alguien se queda delante para que no pisen y otro barre. Si no hay nadie contratado para eso, a esa hora lo descubres.', siMal: 'Mientras se decide quién va, ya ha pasado por encima media pista. Hay quien baila descalza.' },
  { pasa: 'El fotógrafo escribe: «¿Dónde se aparca?».', suena: 'movil-vibra', aquien: ['Le llamas', 'Ya lo sabía', 'A la sala'], bien: 1, siBien: 'Lo sabía porque el jueves mandaste a todos la dirección, la hora, dónde se descarga y un teléfono. Un mensaje para todos.', siMal: 'Lo arreglas, pero sales de la sala diez minutos. Y detrás viene el del catering con la misma pregunta.' },
];

/** Son las diez de la noche y pasan cosas: a quién llamas en cada una. */
export default function SonLasDiez({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'son_las_diez');
  const [n, setN] = useState(-1);
  const [elige, setElige] = useState<number | null>(null);
  const [bien, setBien] = useState(0);
  const fin = n === LIOS.length;
  const l = n >= 0 && !fin ? LIOS[n] : null;
  const abre = (i: number) => { setElige(null); setN(i); if (i < LIOS.length) sonar(`/sounds/guias/${LIOS[i].suena}.mp3`); };
  const responde = (i: number) => { setElige(i); if (l && i === l.bien) setBien(b => b + 1); };
  return (
    <MarcoPieza zona={zona} color="#374151" foto="evsala-3" alt="Salón preparado para una cena, con mesas redondas, guirnaldas de luces y una pantalla" titulo="Son las diez y…" derecha apagada={!!l?.oscuro && elige !== l.bien}
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 text-2xl sm:text-4xl font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>22:{String(Math.max(0, n) * 14).padStart(2, '0')}</p>}
      creditos={<>Apagón de Qvantor, cristal de Pablobd y móvil vibrando, en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Banquet_Hall_Thorbj%C3%B8rnrud_Hotell.jpg" target="_blank" rel="noopener noreferrer">JLunder96</a>, CC BY 4.0.</>}>
      <div className="mt-4 min-h-[18rem]" aria-live="polite">
        {n < 0 && <p className="text-xl sm:text-2xl leading-snug">La sala está llena y todo va bien. Dale y a ver cuánto dura. En cada lío tienes que decidir a quién avisas.</p>}
        {l && <>
          <p className="text-2xl sm:text-4xl font-black leading-tight" style={{ color: '#FFD84D' }}>{l.pasa}</p>
          {elige === null
            ? <div className="flex flex-col gap-2 mt-4">{l.aquien.map((a, i) => <button key={a} type="button" onClick={() => responde(i)} className="text-left px-5 py-3 text-base sm:text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{a}</button>)}</div>
            : <><p className="text-lg sm:text-xl leading-snug mt-4"><b>{elige === l.bien ? 'Eso es.' : 'Uf.'}</b> {elige === l.bien ? l.siBien : l.siMal}</p><button type="button" onClick={() => abre(n + 1)} className="mt-5 px-7 py-3.5 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{n === LIOS.length - 1 ? 'Cerrar la noche' : 'Seguir la noche'}</button></>}
        </>}
        {fin && <><p className="text-4xl sm:text-6xl font-black" style={{ color: '#FFD84D' }}>{bien} de {LIOS.length}</p><p className="text-lg sm:text-xl leading-snug mt-2">La lista de abajo es para esto. No para acordarte de contratar a un DJ, que de eso te acuerdas solo.</p></>}
      </div>
      {(n < 0 || fin) && <div><button type="button" onClick={() => { setBien(0); abre(0); }} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{fin ? 'Otra noche' : 'Abrir la sala'}</button></div>}
    </MarcoPieza>
  );
}
