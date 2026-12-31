import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Firma, type Foto } from './GuiaRevista';
import './revista.css';

/**
 * Aspecto de revista para los artículos que aún no se han rehecho a mano
 * (31 dic 2026): portada amarilla con foto grande, texto grande a todo el ancho
 * e índice lateral. El estilo de lo de dentro está en revista.css.
 * Al rehacer uno de verdad se pasa a GuiaRevista, con su pieza propia.
 */
export function PortadaRevista({ foto, children }: { foto: Foto; children: ReactNode }) {
  return (
    <>
      <nav className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
        <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>XPEAK</a>
        <a href="/auth?mode=register" className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#1a1208' }}>Unirse</a>
      </nav>
      <a href="/blog" className="block px-4 sm:px-6 lg:px-8 pb-2 max-w-7xl mx-auto text-xs" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
      <header className="portada-revista grid lg:grid-cols-2" style={{ background: '#FFD84D', color: '#161412' }}>
        <div className="flex flex-col justify-center px-5 sm:px-10 py-10 lg:py-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">{children}</div>
        <figure className="relative order-first lg:order-none lg:min-h-[32rem]">
          <img src={foto.src} alt={foto.alt} className="block w-full h-72 sm:h-[30rem] lg:absolute lg:inset-0 lg:h-full object-cover" style={{ objectPosition: foto.pos }} />
          <figcaption className="absolute left-0 bottom-0 px-2 py-1 text-[10px]" style={{ background: 'rgba(0,0,0,.7)', color: '#fff' }}><Firma c={foto.credito} /></figcaption>
        </figure>
      </header>
    </>
  );
}

/** El texto a la izquierda y, en pantallas grandes, el índice sacado de los títulos. */
export function CuerpoRevista({ children }: { children: ReactNode }) {
  const texto = useRef<HTMLElement>(null);
  const [indice, setIndice] = useState<{ id: string; label: string }[]>([]);
  useEffect(() => {
    const hs = Array.from(texto.current?.querySelectorAll('h2') ?? []).filter(h => !/relacionados/i.test(h.textContent ?? ''));
    setIndice(hs.map((h, i) => { h.id ||= `parte-${i + 1}`; return { id: h.id, label: h.textContent ?? '' }; }));
  }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
      <main ref={texto} className="cuerpo-revista min-w-0 pt-10 pb-12">{children}</main>
      <aside className="hidden lg:block pt-12">
        {indice.length > 1 && <nav aria-label="Índice del artículo" className="sticky top-20 py-1 pl-5" style={{ borderLeft: '4px solid #8B6A00' }}>
          <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>En este artículo</p>
          <ul className="space-y-2.5">{indice.map(i => <li key={i.id}><a href={`#${i.id}`} onClick={e => { e.preventDefault(); document.getElementById(i.id)?.scrollIntoView({ behavior: 'smooth' }); }} className="text-sm font-bold hover:underline underline-offset-4" style={{ color: '#161412' }}>{i.label}</a></li>)}</ul>
        </nav>}
      </aside>
    </div>
  );
}
