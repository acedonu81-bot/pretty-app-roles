import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useSonidos } from './useSonidos';

const MOMENTOS = [
  { pasa: 'Has presentado el vídeo y el vídeo no arranca. Te miran cuatrocientas personas.', salidas: [
    { di: 'Miras al técnico y esperas', ruido: 2, luego: 'Cinco segundos callado en un escenario parecen un minuto.' },
    { di: '«Perdonad, tenemos un problema técnico»', ruido: 1, luego: 'Hace un momento solo lo sabías tú. Ahora lo sabe la sala entera.' },
    { di: '«Mientras llega, que levante la mano quien haya venido de fuera»', ruido: -1, luego: 'Media sala ha levantado la mano y nadie piensa ya en la pantalla.' },
  ] },
  { pasa: 'El técnico te hace una seña: medio minuto más.', salidas: [
    { di: '«La chica de la tercera fila, ¿desde dónde vienes?»', ruido: -1, luego: 'De Soria. Ya tienes una persona, una historia y a todos mirando a la tercera fila.' },
    { di: 'Cuentas un chiste', ruido: 1, luego: 'Si sale bien, perfecto. Si no, ahora tienes dos problemas.' },
    { di: 'Lees el programa de la tarde', ruido: 1, luego: 'Sirve para llenar, pero veinte personas han sacado el móvil.' },
  ] },
  { pasa: 'Pulgar arriba. El vídeo ya está listo.', salidas: [
    { di: '«¡Por fin! Perdonad otra vez»', ruido: 1, luego: 'Les acabas de recordar el fallo justo antes de lo importante.' },
    { di: 'Te callas y dejas que empiece', ruido: 1, luego: 'La primera frase del vídeo se pierde porque aún están hablando.' },
    { di: '«Ella ha hecho 230 kilómetros para esto. Vamos a verlo»', ruido: -1, luego: 'Has cerrado el hueco con lo que ellos te han dado. Parece que estaba preparado.' },
  ] },
];

/** El vídeo falla y hay que sostener la sala: el murmullo real sube o baja con lo que dices. */
export default function LlenaElHueco({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'llena_el_hueco');
  const [n, setN] = useState(-1);
  const [ruido, setRuido] = useState(4);
  const [elige, setElige] = useState<number | null>(null);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const m = MOMENTOS[Math.max(0, Math.min(n, 2))];
  const fin = n === MOMENTOS.length;

  const empezar = () => { setN(0); setRuido(4); setElige(null); setAudio(sonar('/sounds/guias/sala-espera.mp3', { bucle: true, volumen: 0.4 })); };
  const decir = (i: number) => {
    if (elige !== null) return;
    const r = Math.max(1, Math.min(10, ruido + m.salidas[i].ruido * 2 - (m.salidas[i].ruido < 0 ? 0 : 1)));
    setElige(i); setRuido(r);
    if (audio) audio.volume = r / 10;
  };
  const seguir = () => { setElige(null); setN(n + 1); if (n + 1 === MOMENTOS.length) callar(); };

  return (
    <section ref={zona} aria-labelledby="pieza" className="relative overflow-hidden" style={{ background: '#831843', color: '#fff' }}>
      <img src="/images/blog/guias/presentador-1.jpg" alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      <div className="relative" style={{ background: 'linear-gradient(90deg, rgba(110,16,55,.95) 45%, rgba(110,16,55,.55))' }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-10 lg:py-14">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight max-w-3xl">Se ha parado el vídeo. ¿Qué dices?</h2>
          <div className="max-w-3xl min-h-[27rem] sm:min-h-[24rem]" aria-live="polite">
            {n < 0 && <><p className="text-xl mt-4 mb-8 max-w-xl">Vas a oír la sala. Cada cosa que digas la calma o la enciende.</p>
              <button type="button" onClick={empezar} className="px-8 py-5 text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Sal al escenario</button></>}
            {n >= 0 && !fin && <>
              <p className="text-xl sm:text-2xl font-bold mt-5 mb-5">{m.pasa}</p>
              {elige === null ? <div>{m.salidas.map((s, i) => (
                <button key={s.di} type="button" onClick={() => decir(i)} className="flex items-center justify-between gap-4 w-full py-4 text-left text-lg sm:text-xl font-black hover:pl-3 transition-[padding]" style={{ borderTop: '1px solid rgba(255,255,255,.5)' }}>{s.di}<ArrowRight size={22} className="shrink-0" /></button>))}</div>
                : <><p className="text-2xl sm:text-3xl font-black leading-snug" style={{ color: '#FFD84D' }}>{m.salidas[elige].di}</p>
                  <p className="text-lg sm:text-xl mt-3 mb-6">{m.salidas[elige].luego}</p>
                  <button type="button" onClick={seguir} className="px-7 py-4 text-xl font-black" style={{ background: '#fff', color: '#831843' }}>Sigue</button></>}
            </>}
            {fin && <><p className="text-2xl sm:text-4xl font-black leading-snug mt-6">{ruido <= 2 ? 'Silencio total. Nadie se acordará de que falló algo.' : ruido <= 5 ? 'Lo has salvado. Con un poco de ruido, pero salvado.' : 'La sala se te ha ido. Le pasa a todo el mundo la primera vez.'}</p>
              <p className="text-lg mt-4 mb-7 max-w-xl">El truco es siempre el mismo: pregunta algo a la gente y usa lo que te contesten.</p>
              <button type="button" onClick={empezar} className="px-7 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Repetir</button></>}
          </div>
          {n >= 0 && <div className="max-w-md mt-4">
            <p className="text-sm font-bold mb-2">Ruido en la sala</p>
            <div className="flex items-end gap-1 h-10" role="img" aria-label={`Ruido ${ruido} de 10`}>{Array.from({ length: 10 }, (_, i) => <span key={i} className="flex-1" style={{ height: `${28 + i * 8}%`, background: i < ruido ? '#FFD84D' : 'rgba(255,255,255,.3)' }} />)}</div>
          </div>}
          <p className="text-xs mt-6">Sala real antes de un concierto, grabada por <a className="underline" href="https://freesound.org/people/tosha73/sounds/504648/" target="_blank" rel="noopener noreferrer">tosha73</a> (CC0). Foto: Burst.</p>
        </div>
      </div>
    </section>
  );
}
