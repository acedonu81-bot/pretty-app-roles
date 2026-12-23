import { useCallback, useEffect, useRef, useState } from 'react';
import { logEvent } from '@/lib/track';

/**
 * Cámara que dispara en el artículo de fotógrafos (idea de Daniel, 10 dic 2026).
 * Cada disparo suelta una foto real hecha por un fotógrafo de XPEAK.
 * - Imagen del fotógrafo: Joseph Chan (Unsplash, CC0).
 * - Sonido: obturador réflex, Wikimedia Commons (CC0).
 */
const RETRATO = '/images/blog/fotografos/fotografo.jpg';
const MILENA = 'Milena Ferrín';
const BABUCHA = 'Babucha Photography';

const FOTOS = [
  { n: '01', autor: MILENA, alt: 'Novios riéndose juntos' },
  { n: '02', autor: BABUCHA, alt: 'Novia a carcajadas con gafas de corazón' },
  { n: '03', autor: MILENA, alt: 'Beso en una escalinata' },
  { n: '04', autor: BABUCHA, alt: 'Novia caminando con el velo al viento' },
  { n: '05', autor: MILENA, alt: 'Pareja junto a una verja en un jardín' },
  { n: '06', autor: BABUCHA, alt: 'El novio vistiéndose, en blanco y negro' },
  { n: '07', autor: MILENA, alt: 'Novios en una terraza con montañas' },
  { n: '08', autor: BABUCHA, alt: 'Detalle del peinado de la novia' },
  { n: '09', autor: MILENA, alt: 'Novios de la mano entre cipreses' },
  { n: '10', autor: BABUCHA, alt: 'El novio sonriendo antes de la boda' },
  { n: '11', autor: MILENA, alt: 'Pareja en la escalera de un palacete' },
  { n: '12', autor: BABUCHA, alt: 'Ramo de novia en primer plano' },
].map(f => ({ ...f, src: `/images/blog/fotografos/${f.n}.jpg` }));

// Dónde cae cada copia sobre la imagen, sin tapar el objetivo.
const HUECOS = [
  { left: 3, top: 5, giro: -9 }, { left: 74, top: 4, giro: 8 }, { left: 2, top: 46, giro: 6 }, { left: 75, top: 44, giro: -7 },
  { left: 16, top: 18, giro: -3 }, { left: 61, top: 22, giro: 4 }, { left: 15, top: 50, giro: -8 }, { left: 62, top: 50, giro: 7 },
];

export default function Camara({ articlePath }: { articlePath: string }) {
  const [disparos, setDisparos] = useState(0);
  const [grande, setGrande] = useState<number | null>(null);
  const audio = useRef<{ ctx: AudioContext; clic: Promise<AudioBuffer> } | null>(null);
  const bytes = useRef<Promise<ArrayBuffer> | null>(null);
  const espera = useRef<number>();
  const rafaga = useRef<number>();
  const enRafaga = useRef(false);
  const medido = useRef(false);

  const descargar = () => (bytes.current ??= fetch('/sounds/camara/obturador.mp3').then(r => r.arrayBuffer()));
  useEffect(() => { descargar().catch(() => { bytes.current = null; }); }, []);

  const preparar = useCallback(() => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    if (!audio.current) {
      const ctx = new AudioContext();
      const clic = descargar().then(b => new Promise<AudioBuffer>((ok, mal) => { void ctx.decodeAudioData(b.slice(0), ok, mal); }));
      audio.current = { ctx, clic };
      FOTOS.forEach(f => { new Image().src = f.src; });
    }
    if (audio.current.ctx.state === 'suspended') void audio.current.ctx.resume();
    return audio.current;
  }, []);

  const disparar = useCallback(() => {
    const { ctx, clic } = preparar();
    void clic.then(buffer => {
      const s = ctx.createBufferSource();
      s.buffer = buffer;
      s.connect(ctx.destination);
      s.start();
    }).catch(() => {});
    setDisparos(n => n + 1);
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articlePath, 'blog_fotografos camara'); }
  }, [preparar, articlePath]);

  const parar = useCallback(() => {
    window.clearTimeout(espera.current);
    window.clearInterval(rafaga.current);
  }, []);
  useEffect(() => () => { parar(); void audio.current?.ctx.close(); audio.current = null; }, [parar]);

  const apretar = () => {
    parar();
    enRafaga.current = false;
    preparar();
    espera.current = window.setTimeout(() => {
      enRafaga.current = true;
      disparar();
      rafaga.current = window.setInterval(disparar, 160);
    }, 320);
  };
  const soltar = () => {
    parar();
    if (!enRafaga.current) disparar();
  };
  const rafagaCorta = () => {
    parar();
    let n = 0;
    disparar();
    rafaga.current = window.setInterval(() => { disparar(); if (++n >= 7) parar(); }, 160);
  };

  const foto = (i: number) => FOTOS[i % FOTOS.length];
  const copias = Array.from({ length: Math.min(disparos, HUECOS.length) }, (_, k) => disparos - 1 - k).reverse();
  const hechas = Math.min(disparos, FOTOS.length);

  return (
    <section id="camara" className="sm:px-4 py-10 text-center select-none" style={{ background: 'radial-gradient(ellipse at 50% 20%,#14B8A6,#0F766E 75%)' }}>
      <style>{`
        @keyframes revelar { from { opacity: 1 } to { opacity: 0 } }
        @keyframes salir { from { left: 51%; top: 52%; transform: translate(-50%,-50%) scale(.1) rotate(0deg) } }
        @keyframes revelado { from { filter: brightness(2.6) saturate(0) } to { filter: none } }
        @keyframes diafragma { 0% { transform: translate(-50%,-50%) scale(1); opacity: 1 } 100% { transform: translate(-50%,-50%) scale(.2); opacity: 0 } }
        #camara .gatillo { -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation }
      `}</style>
      <h2 className="text-3xl sm:text-4xl font-black mb-2 px-3" style={{ color: '#fff' }}>Dispara tú</h2>
      <p className="text-base sm:text-lg font-bold mb-5 px-3" style={{ color: '#FFD84D' }}>Toca la cámara. Si la dejas pulsada, ráfaga.</p>

      <figure className="max-w-5xl mx-auto">
        <div className="relative overflow-hidden sm:rounded-2xl" style={{ boxShadow: '0 24px 60px rgba(0,35,30,.5)' }}>
          <button type="button" className="gatillo block w-full cursor-pointer" aria-label="Hacer una foto"
            onPointerDown={e => { if (e.button === 0) apretar(); }}
            onPointerUp={e => { if (e.button === 0) soltar(); }}
            onPointerLeave={parar} onPointerCancel={parar}
            onContextMenu={e => e.preventDefault()}
            onClick={e => { if (e.detail === 0) disparar(); }}>
            <img src={RETRATO} alt="Un fotógrafo apuntándote con su cámara" width={1600} height={1067} draggable={false} className="block w-full h-auto pointer-events-none" />
          </button>

          {disparos > 0 && <>
            <span key={`d${disparos}`} className="absolute rounded-full pointer-events-none" style={{ left: '50.9%', top: '52%', width: '15%', aspectRatio: '1', background: '#fff', animation: 'diafragma .22s ease-out forwards' }} />
            <span key={`f${disparos}`} className="absolute inset-0 pointer-events-none" style={{ background: '#fff', animation: 'revelar .28s ease-out forwards' }} />
          </>}
          {disparos === 0 && (
            <span className="absolute left-1/2 -translate-x-1/2 bottom-3 px-4 py-2 rounded-full text-sm font-black pointer-events-none whitespace-nowrap animate-pulse" style={{ background: '#FFD84D', color: '#161412' }}>
              📸 Toca para disparar
            </span>
          )}

          {copias.map(i => {
            const h = HUECOS[i % HUECOS.length];
            return (
              <button key={i} type="button" onClick={() => setGrande(i % FOTOS.length)} aria-label={`Ver en grande: ${foto(i).alt}`}
                className="absolute w-[22%] p-1 pb-0.5 sm:p-2 sm:pb-1 rounded-sm"
                style={{ left: `${h.left}%`, top: `${h.top}%`, zIndex: 1 + i, transform: `rotate(${h.giro}deg)`, background: '#fff', boxShadow: '0 8px 22px rgba(0,0,0,.35)', animation: 'salir .55s cubic-bezier(.2,.9,.3,1.15)' }}>
                <img src={foto(i).src} alt={foto(i).alt} draggable={false} className="block w-full aspect-[4/5] object-cover" style={{ animation: 'revelado .9s ease-out' }} />
                <span className="block text-[8px] sm:text-[11px] font-bold py-0.5 truncate" style={{ color: '#161412' }}>{foto(i).autor}</span>
              </button>
            );
          })}
        </div>
        <figcaption className="text-[11px] mt-2 px-3" style={{ color: '#CCFBF1' }}>
          Imagen: <a href="https://commons.wikimedia.org/wiki/File:Photographer_focusing_camera_(Unsplash).jpg" target="_blank" rel="noopener" className="underline">Joseph Chan</a> (CC0) · Las fotos que salen son de {MILENA} y {BABUCHA}, en XPEAK.
        </figcaption>
      </figure>

      <div className="flex justify-center gap-3 mt-4 px-3">
        <button type="button" onClick={disparar} className="px-6 py-3 rounded-full text-base font-black transition-transform hover:scale-105" style={{ background: '#FFD84D', color: '#161412' }}>📸 Una foto</button>
        <button type="button" onClick={rafagaCorta} className="px-6 py-3 rounded-full text-base font-black transition-transform hover:scale-105" style={{ background: '#fff', color: '#161412' }}>⚡ Ráfaga</button>
      </div>

      {hechas > 0 && (
        <div className="max-w-5xl mx-auto mt-6 px-3">
          <p className="text-sm font-black mb-2" style={{ color: '#fff' }}>Tu carrete · {disparos} {disparos === 1 ? 'disparo' : 'disparos'} (toca una para verla grande)</p>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {FOTOS.slice(0, hechas).map((f, i) => (
              <button key={f.n} type="button" onClick={() => setGrande(i)} aria-label={`Ver en grande: ${f.alt}`} className="rounded-md overflow-hidden transition-transform hover:scale-105">
                <img src={f.src} alt={f.alt} className="block w-full aspect-square object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
      {disparos >= 6 && (
        <p className="mt-5 text-lg font-black px-3" style={{ color: '#fff' }}>
          Imagina las de tu boda. <a href="/contratar-fotografo" className="underline" style={{ color: '#FFD84D' }}>Ver fotógrafos →</a>
        </p>
      )}

      {grande !== null && (
        <div role="dialog" aria-modal="true" aria-label={FOTOS[grande].alt} onClick={() => setGrande(null)}
          className="fixed inset-0 flex flex-col items-center justify-center p-4 cursor-zoom-out" style={{ zIndex: 100000, background: 'rgba(255,253,247,.97)' }}>
          <img src={FOTOS[grande].src} alt={FOTOS[grande].alt} className="max-w-full max-h-[80vh] rounded-lg" style={{ boxShadow: '0 20px 60px rgba(0,0,0,.25)' }} />
          <p className="mt-3 text-sm font-bold" style={{ color: '#161412' }}>Foto de {FOTOS[grande].autor}</p>
          <button type="button" autoFocus onClick={() => setGrande(null)} className="mt-3 px-6 py-2.5 rounded-full text-sm font-black" style={{ background: '#161412', color: '#fff' }}>Cerrar</button>
        </div>
      )}
    </section>
  );
}
