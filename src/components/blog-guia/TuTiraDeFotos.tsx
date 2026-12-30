import { useEffect, useRef, useState } from 'react';
import { Camera, Download } from 'lucide-react';
import { logEvent } from '@/lib/track';

const MUESTRAS = ['/images/blog/guias/tira-1.jpg', '/images/blog/guias/tira-2.jpg', '/images/blog/guias/tira-3.jpg'];
const MARCOS = [
  { id: 'boda', nombre: 'Boda', fondo: '#FFFDF7', tinta: '#8B6A00', texto: 'Lucía y Mario', pie: 'nos casamos' },
  { id: 'comunion', nombre: 'Comunión', fondo: '#BAE6FD', tinta: '#0C4A6E', texto: 'Comunión de Vera', pie: 'gracias por venir' },
  { id: 'empresa', nombre: 'Empresa', fondo: '#161412', tinta: '#FFD84D', texto: 'Cena de Navidad', pie: 'equipo de ventas' },
];
const W = 600, H = 1800, M = 40, ALTO = 480;

const cargar = (src: string) => new Promise<HTMLImageElement>((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });

/** Tira de fotomatón que se monta en el propio móvil: las fotos no se suben a ningún sitio. */
export default function TuTiraDeFotos({ articulo }: { articulo: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [fotos, setFotos] = useState(MUESTRAS);
  const [marco, setMarco] = useState(0);
  const [texto, setTexto] = useState(MARCOS[0].texto);
  const propias = useRef<string[]>([]);
  const m = MARCOS[marco];

  useEffect(() => {
    let vivo = true;
    // La letra tiene que estar cargada antes de medir el nombre, o se sale de la tira.
    void Promise.all([Promise.all(fotos.map(cargar)), document.fonts.load('900 68px Syne', texto || 'a').catch(() => [])]).then(([imgs]) => {
      const g = lienzo.current?.getContext('2d');
      if (!vivo || !g) return;
      g.fillStyle = m.fondo; g.fillRect(0, 0, W, H);
      imgs.forEach((im, i) => {
        const w = W - M * 2, y = M + i * (ALTO + 24), e = Math.max(w / im.width, ALTO / im.height), sw = w / e, sh = ALTO / e;
        g.drawImage(im, (im.width - sw) / 2, (im.height - sh) * 0.35, sw, sh, M, y, w, ALTO);
      });
      g.fillStyle = m.tinta; g.textAlign = 'center';
      let t = 68;
      do { g.font = `900 ${t}px Syne, system-ui, sans-serif`; t -= 4; } while (g.measureText(texto).width > W - M * 2 && t > 14);
      g.fillText(texto, W / 2, H - 135);
      g.font = '500 34px system-ui, sans-serif'; g.fillText(m.pie, W / 2, H - 75);
    }).catch(() => { /* una foto que el navegador no sabe abrir: se queda la tira anterior */ });
    return () => { vivo = false; };
  }, [fotos, m, texto]);
  useEffect(() => () => propias.current.forEach(u => URL.revokeObjectURL(u)), []);

  const elegir = (lista: FileList | null) => {
    if (!lista?.length) return;
    void logEvent('cta_click', articulo, 'blog_tira_de_fotos usa');
    const nuevas = Array.from(lista).slice(0, 3).map(f => URL.createObjectURL(f));
    propias.current.push(...nuevas);
    setFotos(f => (nuevas.length === 3 ? nuevas : [...nuevas, ...f].slice(0, 3)));
  };
  const bajar = () => lienzo.current?.toBlob(b => {
    if (!b) return;
    const u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = 'tira-de-fotos.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  });

  return (
    <section aria-labelledby="pieza" style={{ background: '#BE185D', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 grid md:grid-cols-[1fr_20rem] gap-10 lg:gap-20 items-center">
        <div>
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Hazte la tira. Es lo que vendes.</h2>
          <p className="text-lg mt-4 mb-6 max-w-xl">Pon tus fotos, elige la fiesta y escribe un nombre. Verás en diez segundos por qué la gente guarda esto en la nevera.</p>
          <label className="inline-flex items-center gap-3 px-7 py-4 text-xl font-black cursor-pointer focus-within:outline focus-within:outline-4" style={{ background: '#FFD84D', color: '#161412' }}>
            <Camera size={24} /> Poner mis fotos
            <input type="file" accept="image/*" multiple className="sr-only" onChange={e => elegir(e.target.files)} />
          </label>
          <div className="flex flex-wrap gap-x-7 gap-y-3 mt-8 mb-6" role="group" aria-label="Tipo de fiesta">{MARCOS.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={marco === i} onClick={() => { setMarco(i); if (MARCOS.some(y => y.texto === texto)) setTexto(x.texto); }} className="pb-1.5 text-xl font-black" style={{ borderBottom: `5px solid ${marco === i ? '#FFD84D' : 'transparent'}` }}>{x.nombre}</button>))}</div>
          <label className="block text-base font-bold max-w-md">Lo que pone abajo
            <input value={texto} maxLength={26} onChange={e => setTexto(e.target.value)} className="block w-full mt-2 px-4 py-3 text-lg" style={{ background: '#fff', color: '#161412' }} /></label>
          <button type="button" onClick={bajar} className="mt-6 inline-flex items-center gap-2 text-lg font-bold underline underline-offset-8"><Download size={20} /> Guardar la tira</button>
          <p className="text-sm mt-6 max-w-md">Tus fotos no salen de tu móvil: la tira se monta aquí mismo y no nos llega nada. Las de muestra son de <a className="underline" href="https://burst.shopify.com/photos/dancing-friends-with-champagne" target="_blank" rel="noopener noreferrer">Burst</a>.</p>
        </div>
        <canvas ref={lienzo} width={W} height={H} role="img" aria-label={`Tira con tres fotos y el texto ${texto}`} className="block w-56 sm:w-72 mx-auto motion-safe:rotate-2 shadow-2xl" />
      </div>
    </section>
  );
}
