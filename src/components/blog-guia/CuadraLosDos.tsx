import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { useMezcla } from './useMezcla';
import { ONDA_A, ONDA_B } from './ondasDj';

const BPM_A = 120, BPM_B = 114, DUR_A = 16, DUR_B = 16 / 0.95, VISTA = 5;

/** Dos temas a distinto tempo: con el pitch se igualan de oído y mirando las ondas (medidas de los audios). */
export default function CuadraLosDos({ articulo }: { articulo: string }) {
  const { zona, poner, callar, segundos, suena } = useMezcla(articulo, 'cuadra_los_dos');
  const [pitch, setPitch] = useState(0);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const ritmo = 1 + pitch / 100;
  const dif = BPM_B * ritmo - BPM_A;
  const bien = Math.abs(dif) < 0.25;

  const soltar = (r = ritmo) => void poner([{ id: 'a', src: '/sounds/guias/dj-a.mp3', volumen: 0.75 }, { id: 'b', src: '/sounds/guias/dj-b.mp3', volumen: 0.8, ritmo: r }]);

  useEffect(() => {
    const cv = lienzo.current, g = cv?.getContext('2d');
    if (!cv || !g) return;
    let marco = 0;
    const pintar = () => {
      const W = (cv.width = cv.clientWidth * 2), H = (cv.height = cv.clientHeight * 2), t = suena ? segundos() : 0;
      const tira = (onda: number[], dur: number, r: number, color: string, arriba: boolean) => {
        const paso = dur / onda.length, px = W / VISTA, desde = Math.floor((t - 1) * r / paso);
        g.fillStyle = color;
        for (let k = desde; (k * paso) / r < t - 1 + VISTA; k++) {
          const alto = (onda[((k % onda.length) + onda.length) % onda.length] / 100) * H * 0.42;
          g.fillRect(((k * paso) / r - t + 1) * px, arriba ? H / 2 - 5 - alto : H / 2 + 5, Math.max(2, (paso / r) * px - 3), alto);
        }
      };
      tira(ONDA_A, DUR_A, 1, '#FFD84D', true);
      tira(ONDA_B, DUR_B, ritmo, bien ? '#FFD84D' : '#7DD3FC', false);
      g.fillStyle = '#fff'; g.fillRect(W / VISTA - 2, 0, 4, H);
      if (suena) marco = requestAnimationFrame(pintar);
    };
    pintar();
    return () => cancelAnimationFrame(marco);
  }, [suena, ritmo, bien, segundos]);

  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#075985', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="lg:flex items-end justify-between gap-10">
          <div><h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Cuadra los dos temas</h2>
            <p className="text-lg mt-3 max-w-2xl">Suenan a la vez y uno va más lento. Mueve el pitch hasta que los golpes caigan juntos. Así mezclan los DJs, con la vista y con el oído.</p></div>
          <button type="button" onClick={() => (suena ? callar() : soltar())} className="mt-5 lg:mt-0 shrink-0 inline-flex items-center gap-3 px-7 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>
            {suena ? <><Square size={20} fill="currentColor" /> Parar</> : <><Play size={22} fill="currentColor" /> Suelta los dos</>}</button>
        </div>
        <canvas ref={lienzo} className="block w-full h-44 sm:h-64 mt-6" style={{ background: '#0C4A6E' }} role="img" aria-label="Ondas de los dos temas pasando por la aguja" />
        <div className="flex items-center gap-4 sm:gap-8 mt-6">
          <label className="flex-1 text-lg font-black">Pitch del segundo tema: {pitch > 0 ? '+' : ''}{pitch.toFixed(1).replace('.', ',')} %
            <input type="range" min={-8} max={8} step={0.1} value={pitch} onChange={e => setPitch(Number(e.target.value))}
              onPointerUp={() => suena && soltar()} onKeyUp={() => suena && soltar()} className="block w-full h-10 mt-1 cursor-grab" style={{ accentColor: '#FFD84D' }} /></label>
          <p className="shrink-0 text-right text-sm font-bold">Tema 1<span className="block text-2xl font-black">120 BPM</span></p>
        </div>
        <p className="text-xl sm:text-2xl font-black min-h-[5.5rem] sm:min-h-[4rem] mt-3" aria-live="polite" style={{ color: bien ? '#FFD84D' : '#fff' }}>
          {bien ? `Cuadrado. Iba a ${BPM_B} BPM y lo has subido un 5,3 %. Ya puedes pasar de uno a otro sin que nadie deje de bailar.`
            : pitch === 0 ? 'Escucha los bombos: empiezan juntos y a los pocos segundos ya se pisan.' : dif < -2.5 ? 'Todavía va muy lento, sube más.' : dif < 0 ? 'Casi. Se separan despacio: un pelín más.' : dif > 2.5 ? 'Te has pasado de largo, baja.' : 'Casi. Ahora se adelanta un poco.'}
        </p>
        <p className="text-xs mt-3">Los dos temas son de <a className="underline" href="https://freesound.org/people/bassimat/sounds/830002/" target="_blank" rel="noopener noreferrer">bassimat</a> (CC0); al segundo le hemos bajado el tempo. Cada vez que sueltas el pitch, vuelven a empezar a la vez.</p>
      </div>
    </section>
  );
}
