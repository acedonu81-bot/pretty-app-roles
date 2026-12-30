import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * La boda, hora a hora (30 dic 2026): se arrastra la hora y cambian el vídeo, la
 * música y el color de fondo. Cada momento cuenta la tendencia que le toca.
 * - Vídeos: Mixkit 5217, 5216, 5213 y 341. Los cuatro con «Free License»: ojo, en
 *   Mixkit hay otros «Restricted» que no se pueden usar en una web comercial.
 * - Sonidos: Freesound, todos CC0 (city11, caboodle.tools, mycompasstv, szegvari).
 */
const MOMENTOS = [
  { id: 'ceremonia', hora: 18, nombre: 'Ceremonia', fondo: '#FFF1DC', tinta: '#161412', acento: '#9A3412',
    titulo: 'En círculo, no en filas', texto: 'Los invitados rodean a la pareja y participan. Con gente por todos lados hace falta un buen micro: pregúntalo antes.', ver: 'Novios durante la ceremonia, con los invitados de pie al fondo' },
  { id: 'coctel', hora: 20, nombre: 'Cóctel', fondo: '#D7ECFA', tinta: '#161412', acento: '#1D4ED8',
    titulo: 'Barras donde eliges tú', texto: 'Matcha, postres en copa, comida que se monta delante de ti. La cola también cuenta: pide dos puntos si sois muchos.', ver: 'Cóctel rojo sobre una mesa de boda en un jardín junto al agua' },
  { id: 'plata', hora: 22, nombre: 'Cena', fondo: '#E4E1F3', tinta: '#161412', acento: '#5B21B6',
    titulo: 'La plata le gana al dorado', texto: 'Mantelería, papelería y decoración en tonos fríos. Si vas a alquilar vajilla, pregunta qué acabado tienen ya.', ver: 'Techo de una boda decorado con flores blancas y bolas plateadas' },
  { id: 'fiesta', hora: 24.5, nombre: 'Fiesta', fondo: '#2A0A3D', tinta: '#fff', acento: '#FFD84D',
    titulo: 'La pista, como en un club', texto: 'Luces, DJ y la pista llena. Pregunta al DJ si trae luces y al sitio hasta qué hora deja música.', ver: 'Invitados bailando con las manos en alto bajo un techo de bombillas' },
] as const;
const INICIO = 18, FIN = 26;
const reloj = (h: number) => `${String(Math.floor(h) % 24).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;

export default function RelojBoda({ articulo }: { articulo: string }) {
  const [hora, setHora] = useState<number>(INICIO);
  const [sonido, setSonido] = useState(false);
  const videos = useRef<Record<string, HTMLVideoElement | null>>({});
  const audios = useRef<Record<string, HTMLAudioElement>>({});
  const medido = useRef(false);
  const activo = [...MOMENTOS].reverse().find(m => hora >= m.hora) ?? MOMENTOS[0];

  useEffect(() => {
    const a = audios.current;
    return () => Object.values(a).forEach(x => x.pause());
  }, []);

  useEffect(() => {
    MOMENTOS.forEach(m => {
      const v = videos.current[m.id];
      if (!v) return;
      if (m.id === activo.id && medido.current) void v.play().catch(() => { /* queda la imagen */ }); else v.pause();
    });
    Object.entries(audios.current).forEach(([id, a]) => { if (id !== activo.id || !sonido) a.pause(); });
    if (!sonido) return;
    const a = (audios.current[activo.id] ??= Object.assign(new Audio(`/sounds/boda/${activo.id}.mp3`), { loop: true }));
    void a.play().catch(() => { /* sin sonido se ve igual */ });
  }, [activo.id, sonido, hora]);

  const tocar = (que: string) => {
    if (medido.current) return;
    medido.current = true;
    void logEvent('cta_click', articulo, `blog_tendencias ${que}`);
  };
  const mover = (h: number) => { tocar('reloj'); setHora(h); };
  const alternarSonido = () => {
    tocar('sonido');
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    setSonido(!sonido);
  };

  return (
    <section id="reloj" className="grid lg:grid-cols-2 scroll-mt-4 transition-colors duration-700" style={{ background: activo.fondo, color: activo.tinta }}>
      <div className="relative w-full h-[17rem] sm:h-[30rem] lg:h-[40rem] overflow-hidden" style={{ background: '#161412' }}>
        {MOMENTOS.map(m => (
          <video key={m.id} ref={el => { videos.current[m.id] = el; }} muted playsInline loop preload="none"
            poster={`/videos/boda/${m.id}.jpg`} src={`/videos/boda/${m.id}.mp4`} aria-label={m.ver} aria-hidden={m.id !== activo.id}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700" style={{ opacity: m.id === activo.id ? 1 : 0 }} />
        ))}
        <p className="absolute left-4 bottom-3 sm:left-6 sm:bottom-5 text-5xl sm:text-7xl font-black tabular-nums" style={{ color: '#fff', textShadow: '0 2px 18px rgba(0,0,0,.65)' }} aria-hidden="true">{reloj(hora)}</p>
        <button type="button" aria-pressed={sonido} onClick={alternarSonido}
          className="absolute right-3 bottom-3 sm:right-5 sm:bottom-5 inline-flex items-center gap-2 px-4 py-3 rounded-full font-black text-sm shadow-lg active:scale-95" style={{ background: '#FFD84D', color: '#161412' }}>
          {sonido ? <Volume2 size={18} /> : <VolumeX size={18} />} {sonido ? 'Quitar música' : 'Con música'}
        </button>
      </div>
      <div className="flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-8 lg:py-10">
        <h2 className="text-lg font-black mb-5">Mueve la hora y recorre una boda de 2027</h2>
        <input type="range" min={INICIO} max={FIN} step={0.5} value={hora} onChange={e => mover(Number(e.target.value))}
          aria-label="Hora de la boda" aria-valuetext={`${reloj(hora)}, ${activo.nombre}`} className="w-full h-8 cursor-pointer" style={{ accentColor: activo.acento }} />
        <div className="flex justify-between gap-1 mb-7">
          {MOMENTOS.map(m => (
            <button key={m.id} type="button" aria-pressed={m.id === activo.id} onClick={() => mover(m.hora)}
              className="py-2 text-sm sm:text-base font-black" style={{ borderBottom: `4px solid ${m.id === activo.id ? activo.acento : 'transparent'}` }}>{m.nombre}</button>
          ))}
        </div>
        <div className="min-h-[13rem] sm:min-h-[11rem]" aria-live="polite">
          <p className="text-3xl sm:text-4xl font-black leading-tight mb-3" style={{ color: activo.acento }}>{activo.titulo}</p>
          <p className="text-lg sm:text-xl leading-snug">{activo.texto}</p>
        </div>
        <p className="text-[11px] mt-4 leading-relaxed">
          Vídeos: <a className="underline" target="_blank" rel="noopener" href="https://mixkit.co/free-stock-video/wedding/">Mixkit</a>. Música y ambiente: city11, caboodle.tools, mycompasstv y szegvari, en <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/">Freesound</a> (CC0).
        </p>
      </div>
    </section>
  );
}
