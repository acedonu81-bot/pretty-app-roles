import { useEffect, useRef, useState } from 'react';
import { Music, PartyPopper, Sparkles, Square } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * La fiesta de la comunión (30 dic 2026): la primera versión imitaba láseres y
 * humo y parecía un festival. Ahora todo lo que se mueve es vídeo real.
 * - Confeti: Ivan S, Pexels 8100964. Pompas: Mixkit 33441.
 * - Música: shaunhillyard, Freesound, CC0. Risas: FunWithSound, CC0.
 *   Disparo de confeti: Breviceps, CC0.
 */
type Escena = 'confeti' | 'pompas';
const VIDEOS: Escena[] = ['confeti', 'pompas'];

export default function MesaFiesta({ articulo }: { articulo: string }) {
  const [escena, setEscena] = useState<Escena>('confeti');
  const [musica, setMusica] = useState(false);
  const [jugado, setJugado] = useState(false);
  const videos = useRef<Partial<Record<Escena, HTMLVideoElement>>>({});
  const sonidos = useRef<Record<string, HTMLAudioElement>>({});
  const medido = useRef(false);

  useEffect(() => {
    const s = sonidos.current;
    ['musica', 'confeti', 'risas'].forEach(n => { const a = new Audio(`/sounds/discomovil/${n}.mp3`); a.preload = 'auto'; s[n] = a; });
    s.musica.loop = true;
    return () => Object.values(s).forEach(a => a.pause());
  }, []);

  const sonar = (n: string) => {
    const a = sonidos.current[n];
    if (!a) return;
    a.currentTime = 0;
    void a.play().catch(() => { /* sin sonido el vídeo se ve igual */ });
  };

  const preparar = (que: string) => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articulo, `blog_discomovil ${que}`); }
  };

  const ver = (id: Escena) => {
    preparar(id);
    setEscena(id);
    setJugado(true);
    VIDEOS.forEach(v => videos.current[v]?.pause());
    const v = videos.current[id];
    if (v) { v.currentTime = 0; void v.play().catch(() => { /* queda la imagen */ }); }
    if (id === 'confeti') { sonar('confeti'); sonar('risas'); }
  };

  const tocarMusica = () => {
    preparar('musica');
    if (musica) sonidos.current.musica?.pause(); else sonar('musica');
    setMusica(!musica);
  };

  const mensaje = !jugado ? 'Están todos esperando. Lanza el confeti.'
    : escena === 'confeti' ? 'El momento de la foto. Pregunta si el confeti va en el precio y quién lo barre.'
    : 'Las pompas entretienen a los pequeños mientras los mayores terminan de comer.';

  return (
    <section id="mesa" className="grid lg:grid-cols-2 scroll-mt-4" style={{ background: '#FDE7EF', color: '#161412' }}>
      <div className="relative w-full h-[24rem] sm:h-[34rem] lg:h-[40rem]" style={{ background: '#F6D5E0' }}>
        {VIDEOS.map(id => (
          <video key={id} ref={el => { if (el) videos.current[id] = el; }} muted playsInline loop preload="metadata" poster={`/videos/discomovil/${id}.jpg`} src={`/videos/discomovil/${id}.mp4`}
            aria-label={id === 'confeti' ? 'Niños lanzando confeti en una fiesta' : 'Pompas de jabón en un parque'}
            className={`absolute inset-0 w-full h-full object-cover ${escena === id ? '' : 'invisible'}`} />
        ))}
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2 px-2">
          <button type="button" onClick={() => ver('confeti')} className="inline-flex items-center gap-2 px-4 py-3 sm:px-6 rounded-full font-black text-sm sm:text-base whitespace-nowrap shadow-lg active:scale-95" style={{ background: '#BE185D', color: '#fff' }}><PartyPopper size={20} /> Confeti</button>
          <button type="button" onClick={() => ver('pompas')} className="inline-flex items-center gap-2 px-4 py-3 sm:px-6 rounded-full font-black text-sm sm:text-base whitespace-nowrap shadow-lg active:scale-95" style={{ background: '#1D4ED8', color: '#fff' }}><Sparkles size={20} /> Pompas</button>
          <button type="button" aria-pressed={musica} onClick={tocarMusica} className="inline-flex items-center gap-2 px-4 py-3 sm:px-6 rounded-full font-black text-sm sm:text-base whitespace-nowrap shadow-lg active:scale-95" style={{ background: '#FFD84D', color: '#161412' }}>{musica ? <Square size={16} fill="currentColor" /> : <Music size={20} />} {musica ? 'Parar' : 'Música'}</button>
        </div>
      </div>
      <div className="flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-10">
        <h2 className="text-3xl sm:text-4xl font-black mb-3">Haz tú la fiesta</h2>
        <p className="text-xl font-bold mb-6 min-h-[5.5rem]" style={{ color: '#9D174D' }} aria-live="polite">{mensaje}</p>
        <p className="text-[11px] mt-6 leading-relaxed" style={{ color: '#6B2145' }}>
          Con sonido. Vídeos: <a className="underline" target="_blank" rel="noopener" href="https://www.pexels.com/video/kids-playing-with-confetti-8100964/">Ivan S</a> (Pexels) y <a className="underline" target="_blank" rel="noopener" href="https://mixkit.co/free-stock-video/cheerful-girl-blowing-soap-bubbles-in-a-park-33441/">Mixkit</a>. Sonidos CC0 de Freesound: <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/830500/">shaunhillyard</a>, <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/458398/">Breviceps</a> y <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/416703/">FunWithSound</a>.
        </p>
      </div>
    </section>
  );
}
