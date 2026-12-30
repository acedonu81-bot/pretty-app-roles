import { useEffect, useRef, useState } from 'react';
import { Mic } from 'lucide-react';
import { useSonidos } from './useSonidos';
import VideoFondo from './VideoFondo';

const CHISTES = [
  { sube: 'En mi empresa siempre dicen que somos una gran familia.', remata: 'Y es verdad: nos juntamos una vez al año, por Navidad, y alguien acaba llorando.' },
  { sube: 'El jefe ha dicho que la cena de hoy la paga él.', remata: 'Nunca había visto a tanta gente dejar la dieta a la vez.' },
  { sube: 'Los novios se conocieron por una aplicación del móvil.', remata: 'La misma con la que el suegro sigue intentando abrir el PDF de la invitación.' },
];
type Estado = 'espera' | 'habla' | 'pausa' | 'fin';

/** El chiste se dice palabra a palabra; quien juega decide cuándo suelta el remate.
 *  Las risas son de público real. Los tramos de tiempo son nuestros, y se dice. */
export default function LaPausa({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'la_pausa');
  const [n, setN] = useState(0);
  const [estado, setEstado] = useState<Estado>('espera');
  const [palabras, setPalabras] = useState(0);
  const [ms, setMs] = useState(0);
  const desde = useRef(0);
  const c = CHISTES[n];
  const frase = c.sube.split(' ');

  useEffect(() => {
    if (estado !== 'habla') return;
    const t = window.setInterval(() => setPalabras(p => p + 1), 270);
    return () => window.clearInterval(t);
  }, [estado]);
  useEffect(() => {
    if (estado === 'habla' && palabras >= frase.length) { desde.current = performance.now(); setEstado('pausa'); }
  }, [estado, palabras, frase.length]);

  const empezar = (i: number) => { setN(i); setPalabras(1); setMs(0); setEstado('habla'); sonar('/sounds/guias/sala-murmullo.mp3', { volumen: 0.5 }); };
  const rematar = () => {
    const pausa = estado === 'habla' ? -1 : Math.round(performance.now() - desde.current);
    setMs(pausa); setEstado('fin');
    sonar(pausa >= 600 && pausa <= 2200 ? '/sounds/guias/risa-grande.mp3' : pausa > 2200 ? '/sounds/guias/sala-murmullo.mp3' : '/sounds/guias/risa-floja.mp3');
  };
  const s = (ms / 1000).toFixed(1).replace('.', ',');
  const juicio = ms < 0 ? 'Lo has pisado. Aún no habían oído el final de la frase.' : ms < 600 ? `${s} segundos. Muy pronto: todavía están entendiendo la primera parte.`
    : ms <= 2200 ? `${s} segundos. Ahí está. Les ha dado tiempo a imaginarse algo, y tú has dicho otra cosa.` : `${s} segundos. Se ha enfriado: ya hay quien ha pedido más pan.`;

  return (
    <section ref={zona} aria-labelledby="pieza" className="relative overflow-hidden" style={{ background: '#1E3A8A', color: '#fff' }}>
      <VideoFondo src="/videos/guias/micro-sala.mp4" poster="/images/blog/guias/v-micro-sala.jpg" className="absolute inset-0 w-full h-full object-cover" />
      <div className="relative" style={{ background: 'linear-gradient(90deg, rgba(20,40,110,.94) 35%, rgba(20,40,110,.45))' }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-10 lg:py-16">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight max-w-2xl">El chiste ya está escrito. Pon tú la pausa.</h2>
          <p className="text-lg mt-3 max-w-xl">Lee la frase, espera lo que creas y suelta el remate. La sala contesta.</p>
          <div className="min-h-[20rem] sm:min-h-[17rem] max-w-3xl py-8 text-2xl sm:text-4xl font-black leading-snug" aria-live="polite">
            {estado === 'espera' ? <p style={{ color: '#BFD0FF' }}>Cena de Navidad, ciento veinte personas, segundo plato en la mesa. Te presentan.</p> : (<>
              <p>{estado === 'habla' ? frase.slice(0, palabras).join(' ') : c.sube}</p>
              {estado === 'fin' && <p className="mt-3" style={{ color: '#FFD84D' }}>{c.remata}</p>}
              {estado === 'fin' && <p className="mt-5 text-lg sm:text-xl font-bold">{juicio}</p>}
            </>)}
          </div>
          {estado === 'habla' || estado === 'pausa'
            ? <button type="button" onClick={rematar} className="px-8 py-5 text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Suelta el remate</button>
            : <div className="flex flex-wrap items-center gap-5">
                <button type="button" onClick={() => empezar(estado === 'fin' ? (n + 1) % CHISTES.length : n)} className="inline-flex items-center gap-3 px-8 py-5 text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><Mic size={26} /> {estado === 'fin' ? 'Otro chiste' : 'Coge el micro'}</button>
                {estado === 'fin' && <button type="button" onClick={() => empezar(n)} className="text-lg font-bold underline underline-offset-8">Repetir este con otra pausa</button>}
              </div>}
          <p className="text-xs mt-8 max-w-2xl" style={{ color: '#DBE4FF' }}>Risas de público real de <a className="underline" href="https://freesound.org/people/Kinoton/sounds/383207/" target="_blank" rel="noopener noreferrer">Kinoton</a> y ambiente de teatro de <a className="underline" href="https://freesound.org/people/Mariayolanda511/sounds/850562/" target="_blank" rel="noopener noreferrer">Mariayolanda511</a>, CC0. Vídeo de <a className="underline" href="https://mixkit.co/free-stock-video/party/" target="_blank" rel="noopener noreferrer">Mixkit</a>. Los tiempos son un juego: cada sala pide el suyo.</p>
        </div>
      </div>
    </section>
  );
}
