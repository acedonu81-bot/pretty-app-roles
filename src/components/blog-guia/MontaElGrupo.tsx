import { useState } from 'react';
import { Church, Drum, Guitar, Martini, Music2, Piano, Play, Square, AudioWaveform } from 'lucide-react';
import { useMezcla } from './useMezcla';

const MUSICOS = [
  { id: 'guitarra', nombre: 'Guitarra', Icon: Guitar }, { id: 'teclado', nombre: 'Teclado', Icon: Piano },
  { id: 'bajo', nombre: 'Bajo', Icon: AudioWaveform }, { id: 'bateria', nombre: 'Batería', Icon: Drum },
];
const SITIOS = [
  { id: 'ceremonia', nombre: 'Ceremonia', Icon: Church, charla: 0, di: ['Sin nadie tocando solo se oyen los tacones.', 'Uno basta para la entrada. Todo el mundo llora igual.', 'El dúo es lo que más se pide aquí: acompaña y no tapa los votos.', 'Con tres empieza a parecer un concierto. Bajad a dos en las lecturas.', 'Con la batería no se oye el «sí, quiero». Guardadla para luego.'] },
  { id: 'coctel', nombre: 'Cóctel', Icon: Martini, charla: 0.9, di: ['Solo se oye a la gente hablar. Falta algo.', 'Queda corto en cuanto se juntan cien personas hablando.', 'Bien: se oye y se puede charlar con la copa en la mano.', 'El trío es perfecto para el cóctel. Tiene suelo y no obliga a gritar.', 'Demasiado. La gente se irá al fondo para poder hablar.'] },
  { id: 'fiesta', nombre: 'Fiesta', Icon: Music2, charla: 0.35, di: ['Aquí no hay quien baile.', 'Uno solo no levanta una pista.', 'Bonito, pero nadie va a dejar la silla.', 'Falta el golpe. Con batería cambia todo.', 'Ahora sí. Esto es lo que os van a pagar como banda completa.'] },
];

/** Cuatro instrumentos de un mismo tema y tres momentos de la boda, con charla real de invitados detrás. */
export default function MontaElGrupo({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'monta_el_grupo');
  const [dentro, setDentro] = useState<string[]>(['guitarra', 'teclado']);
  const [sitio, setSitio] = useState(1);
  const s = SITIOS[sitio];
  const pistas = (d = dentro, charla = s.charla) => [...MUSICOS.map(m => ({ id: m.id, src: `/sounds/guias/banda-${m.id}.mp3`, volumen: d.includes(m.id) ? 0.75 : 0 })), { id: 'charla', src: '/sounds/guias/boda-charla.mp3', volumen: charla }];
  const alternar = (id: string) => {
    const d = dentro.includes(id) ? dentro.filter(x => x !== id) : [...dentro, id];
    setDentro(d);
    if (suena) volumen(id, d.includes(id) ? 0.75 : 0); else void poner(pistas(d));
  };
  const ir = (i: number) => { setSitio(i); if (suena) volumen('charla', SITIOS[i].charla); else void poner(pistas(dentro, SITIOS[i].charla)); };

  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#B91C1C', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight max-w-3xl">¿Cuántos vais? Depende del momento</h2>
        <p className="text-lg mt-3 mb-6 max-w-2xl">Elige el momento de la boda y toca los instrumentos para meterlos o sacarlos.</p>
        <div className="grid grid-cols-3" role="group" aria-label="Momento de la boda">{SITIOS.map(({ id, nombre, Icon }, i) => (
          <button key={id} type="button" aria-pressed={sitio === i} onClick={() => ir(i)} className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 py-4 text-base sm:text-xl font-black" style={sitio === i ? { background: '#fff', color: '#B91C1C' } : { background: '#991B1B' }}><Icon size={22} />{nombre}</button>))}</div>
        <div className="grid grid-cols-4 gap-px" role="group" aria-label="Instrumentos" style={{ background: '#fff' }}>{MUSICOS.map(({ id, nombre, Icon }) => {
          const on = dentro.includes(id);
          return <button key={id} type="button" aria-pressed={on} onClick={() => alternar(id)} className="flex flex-col items-center justify-end gap-3 h-40 sm:h-64 pb-4 sm:pb-6 text-sm sm:text-2xl font-black" style={{ background: on ? '#FFD84D' : '#7F1D1D', color: on ? '#161412' : '#FCA5A5' }}>
            <Icon className={`w-12 h-12 sm:w-24 sm:h-24 ${on && suena ? 'motion-safe:animate-pulse' : ''}`} strokeWidth={1.4} />{nombre}</button>;
        })}</div>
        <div className="sm:flex items-center justify-between gap-8 mt-6">
          <p className="text-xl sm:text-3xl font-black leading-snug min-h-[6rem] sm:min-h-[5rem] max-w-3xl" aria-live="polite">{s.di[dentro.length]}</p>
          <button type="button" onClick={() => (suena ? callar() : void poner(pistas()))} className="shrink-0 inline-flex items-center gap-3 px-7 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? <><Square size={20} fill="currentColor" /> Parar</> : <><Play size={22} fill="currentColor" /> Que toquen</>}</button>
        </div>
        <p className="text-xs mt-6">Tema de <a className="underline" href="https://freesound.org/people/dearydanmusic/sounds/679506/" target="_blank" rel="noopener noreferrer">dearydanmusic</a>, separado por instrumentos por nosotros. Invitados de una boda real grabados por <a className="underline" href="https://freesound.org/people/ecfike/sounds/133819/" target="_blank" rel="noopener noreferrer">ecfike</a>. Los dos, CC0.</p>
      </div>
    </section>
  );
}
