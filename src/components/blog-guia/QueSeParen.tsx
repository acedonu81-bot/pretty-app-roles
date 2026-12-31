import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const PASAN: { quien: string; frases: { dice: string; para: boolean; pasa: string }[] }[] = [
  { quien: 'Un señor con la acreditación girada y cara de buscar el baño.', frases: [
    { dice: '¿Conoce nuestra empresa?', para: false, pasa: '«No, gracias». Ni ha frenado. A esa pregunta se contesta andando.' },
    { dice: '¿Le ayudo a encontrar algo?', para: true, pasa: 'Era el baño. Le indicas, vuelve a los cinco minutos y se queda a hablar.' },
    { dice: 'Tenemos bolígrafos.', para: false, pasa: 'Coge dos y se va. No sabe ni de quién son.' },
  ] },
  { quien: 'Dos chicas que se han quedado mirando la máquina del expositor.', frases: [
    { dice: '¿Queréis verla en marcha? Es un minuto.', para: true, pasa: 'Se paran las dos, y detrás se para un tercero a ver qué miran.' },
    { dice: 'Hola, ¿me dejáis un correo?', para: false, pasa: 'Se miran entre ellas y se van. Era pronto para pedir nada.' },
    { dice: 'Somos líderes en soluciones industriales.', para: false, pasa: 'Sonríen y siguen. Eso mismo lo han oído en los seis anteriores.' },
  ] },
  { quien: 'Uno con prisa, mirando el móvil, que va directo al stand de enfrente.', frases: [
    { dice: '¡Perdone, perdone! ¡Un momento!', para: false, pasa: 'Levanta la mano sin mirarte. Hoy ya le han parado nueve veces.' },
    { dice: 'Le dejas pasar.', para: true, pasa: 'Bien visto. A la vuelta va más despacio, y entonces sí te escucha.' },
    { dice: '¿Tiene cinco minutos?', para: false, pasa: 'No los tiene. Nadie los tiene un miércoles de feria.' },
  ] },
];

/** Tres visitantes pasan por delante del stand: eliges qué les dices y ves si se paran. */
export default function QueSeParen({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'que_se_paren');
  const [n, setN] = useState(-1);
  const [dicho, setDicho] = useState<number | null>(null);
  const [parados, setParados] = useState(0);
  const fin = n === PASAN.length;
  const ahora = n >= 0 && !fin ? PASAN[n] : null;
  const elige = (i: number) => { setDicho(i); if (ahora?.frases[i].para) setParados(p => p + 1); };
  const sigue = () => { setDicho(null); setN(n + 1); if (n + 1 === PASAN.length) callar(); };
  return (
    <MarcoPieza zona={zona} color="#1D4ED8" foto="imagen-3" alt="Pasillo de una feria de turismo en Madrid, con gente andando entre los expositores" titulo="Que se paren"
      creditos={<>Los visitantes son inventados, pero los has visto. Ambiente de una feria de verdad grabado por gchase en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:FITUR_2014.jpg" target="_blank" rel="noopener noreferrer">Junta Informa</a>, recortada, CC BY-SA 2.0.</>}>
      <div className="mt-4 min-h-[17rem] sm:min-h-[18rem]" aria-live="polite">
        {n < 0 && <p className="text-xl sm:text-2xl leading-snug">Llevas la acreditación puesta y tres personas vienen por el pasillo. Tienes una frase para cada una.</p>}
        {ahora && <>
          <p className="text-xl sm:text-3xl font-black leading-tight" style={{ color: '#FFD84D' }}>{ahora.quien}</p>
          {dicho === null
            ? <div className="flex flex-col gap-2 mt-4">{ahora.frases.map((f, i) => <button key={f.dice} type="button" onClick={() => elige(i)} className="text-left px-5 py-3 text-base sm:text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{f.dice}</button>)}</div>
            : <><p className="text-lg sm:text-2xl leading-snug mt-4">{ahora.frases[dicho].pasa}</p><button type="button" onClick={sigue} className="mt-5 px-7 py-3.5 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{n === 2 ? 'Cerrar el día' : 'Viene otro'}</button></>}
        </>}
        {fin && <><p className="text-4xl sm:text-6xl font-black" style={{ color: '#FFD84D' }}>{parados} de 3</p>
          <p className="text-lg sm:text-xl leading-snug mt-2">{parados === 3 ? 'Tienes mano. Ahora aguanta así ocho horas, de pie y sonriendo. Ese es el trabajo.' : 'Se aprende. La que lleva diez ferias sabe a quién hablar y, sobre todo, a quién no.'}</p></>}
      </div>
      {(n < 0 || fin) && <div><button type="button" onClick={() => { setParados(0); setDicho(null); setN(0); sonar('/sounds/guias/feria-gente.mp3', { bucle: true, volumen: 0.5 }); }} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{fin ? 'Otra vez' : 'Abrir el stand'}</button></div>}
    </MarcoPieza>
  );
}
