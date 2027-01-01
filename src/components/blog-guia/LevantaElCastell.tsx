import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Nombre de cada piso y dónde empieza en la foto, en % desde arriba. */
const PISOS: [string, number][] = [['Pinya', 84], ['Segons', 73], ['Terços', 52.5], ['Quarts', 36.5], ['Quints', 21], ['Dosos', 11], ['Acotxador', 8.5], ['Enxaneta', 2.5]];
const ARRIBA = PISOS.length - 1, LIMITE = 38;

/** Subir y bajar un castell de ocho pisos: si metes prisa cuando tiembla, se cae. */
export default function LevantaElCastell({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'levanta_castell');
  const [piso, setPiso] = useState(0);
  const [baja, setBaja] = useState(false);
  const [tiembla, setTiembla] = useState(0);
  const [lado, setLado] = useState(1);
  const [fin, setFin] = useState<'' | 'cae' | 'descargado'>('');
  const empezado = piso > 0 || baja;

  useEffect(() => {
    if (!empezado || fin) return;
    const id = setInterval(() => { setTiembla(x => Math.max(6, x - (5.2 - piso * .32))); setLado(l => -l); }, 110);
    return () => clearInterval(id);
  }, [empezado, fin, piso]);

  const reinicia = () => { callar(); setPiso(0); setBaja(false); setTiembla(0); setFin(''); };
  const mueve = () => {
    if (!empezado) sonar('/sounds/guias/gralla.mp3', { bucle: true, volumen: .8 });
    if (tiembla > LIMITE) { callar(); setFin('cae'); return; }
    if (baja) {
      if (piso === 1) { callar(); sonar('/sounds/guias/gente-vitorea.mp3'); setPiso(0); setTiembla(0); setFin('descargado'); return; }
      setPiso(piso - 1); setTiembla(62 + piso * 4); return;
    }
    if (piso + 1 === ARRIBA) setBaja(true);
    setPiso(piso + 1); setTiembla(60 + piso * 5);
  };
  const nervios = tiembla > LIMITE;
  const titular = fin === 'cae' ? 'Ha hecho leña' : fin ? 'Descargado' : !empezado ? 'La base está puesta' : baja && piso === ARRIBA ? 'Cargado. Ahora hay que bajar' : `${PISOS[piso][0]}, piso ${piso + 1} de ${PISOS.length}`;
  const detalle = fin === 'cae' ? 'Así llaman a caerse. Has pedido otro piso cuando todavía temblaba. Abajo lo paran los de la pinya.'
    : fin ? 'Ahora sí cuenta entero. Con la fiesta igual: no acaba en la última canción, acaba cuando el equipo está en la furgoneta.'
      : !empezado ? 'Pulsa para subir un piso. Espera a que se calme antes de pedir el siguiente.'
        : nervios ? 'Quieto. Está temblando.' : baja ? 'Calmado. Puede bajar otro.' : 'Calmado. Puede subir otro.';
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#991B1B', color: '#fff' }}>
      <div className="grid grid-cols-[46%_54%] lg:grid-cols-2 max-w-[100rem] mx-auto">
        <div className="relative overflow-hidden self-start max-lg:sticky max-lg:top-0 lg:h-[46rem] lg:justify-self-end" style={{ aspectRatio: '1200 / 2055' }}>
          <div className="absolute inset-0" style={{ transform: fin || !empezado ? undefined : `translateX(${lado * tiembla / 26}px)` }}>
            <img src="/images/blog/guias/djtar-castell.jpg" alt="Castell de ocho pisos con camisas rojas en la plaza de toros de Tarragona, con la enxaneta arriba del todo" className="absolute inset-0 w-full h-full" style={{ filter: 'brightness(.28) saturate(.4)' }} />
            <img src="/images/blog/guias/djtar-castell.jpg" alt="" className="absolute inset-0 w-full h-full transition-[clip-path] duration-300" style={{ clipPath: `inset(${fin === 'descargado' ? 0 : PISOS[fin === 'cae' ? 0 : piso][1]}% 0 0 0)` }} />
          </div>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-2xl sm:text-5xl font-black leading-tight">Levanta el castell</h2>
          <p className="text-base sm:text-xl leading-snug mt-3">Ocho pisos. Súbelo sin prisa y luego bájalo.</p>
          <p className="text-sm font-black mt-5">{nervios ? 'Tiembla' : 'En calma'}</p>
          <div className="relative h-5 mt-1" role="img" aria-label={nervios ? 'Está temblando' : 'Está en calma'} style={{ background: 'rgba(255,255,255,.25)' }}>
            <div className="h-full" style={{ width: `${Math.min(100, tiembla)}%`, background: nervios ? '#FCA5A5' : '#BBF7D0', transition: 'width .11s linear' }} />
            <span className="absolute inset-y-0 w-0.5" style={{ left: `${LIMITE}%`, background: '#fff' }} />
          </div>
          <button type="button" onClick={fin ? reinicia : mueve} className="flex items-center justify-center gap-2 w-full sm:w-80 mt-5 px-3 py-5 text-lg sm:text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{fin ? <><RotateCcw aria-hidden className="shrink-0" /> Otra vez</> : baja ? <><ArrowDown aria-hidden className="shrink-0" /> Baja uno</> : <><ArrowUp aria-hidden className="shrink-0" /> Sube uno</>}</button>
          <div aria-live="polite" className="min-h-[11rem] sm:min-h-[8rem] mt-5">
            <p className="text-xl sm:text-3xl font-black leading-tight" style={{ color: '#FFD84D' }}>{titular}</p>
            <p className="text-base sm:text-lg leading-snug font-bold mt-1">{detalle}</p>
          </div>
          <p className="text-xs leading-relaxed mt-4">Toque de gralla de {enlace('https://freesound.org/people/RafaelCaro/sounds/336566/', 'RafaelCaro')} (es el de «matinades», el de despertar al pueblo) y gente de {enlace('https://freesound.org/people/3to1video/sounds/845594/', '3to1video')}, en Freesound (CC0). Foto: {enlace('https://commons.wikimedia.org/wiki/File:Concurs_de_Castells_de_Tarragona_2024_-_20241006_134745.jpg', 'Pere López Brosa')} (CC BY-SA 4.0), Concurs de Castells de Tarragona de 2024, recortada.</p>
        </div>
      </div>
    </section>
  );
}
