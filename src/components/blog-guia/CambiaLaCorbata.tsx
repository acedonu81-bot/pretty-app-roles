import { useState } from 'react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const CORBATAS = [
  { id: 'rosa', nombre: 'Rosa palo', color: '#F4C6D0' },
  { id: 'celeste', nombre: 'Celeste', color: '#A9CCE8' },
  { id: 'verde', nombre: 'Verde botella', color: '#1F6B4A' },
  { id: 'marino', nombre: 'Azul marino', color: '#22396F' },
  { id: 'burdeos', nombre: 'Burdeos', color: '#8C1F35' },
  { id: 'mostaza', nombre: 'Mostaza', color: '#DDB13E' },
  { id: 'gris', nombre: 'Gris perla', color: '#DADDE0' },
] as const;
type Id = typeof CORBATAS[number]['id'];
const BODAS: { id: string; nombre: string; va: Partial<Record<Id, string>>; no: Partial<Record<Id, string>> }[] = [
  { id: 'dia', nombre: 'De día, en una finca',
    va: { rosa: 'Clara y con sol. En las fotos al aire libre queda fresca sin llamar.', celeste: 'De lo más fácil a mediodía. Sube la cara y no pelea con las flores.', verde: 'Entre olivos y encinas funciona sola. Con un pañuelo blanco, nada más.', mostaza: 'Atrevida, y de día se la puede permitir. Que sea lo único que llame.' },
    no: { gris: 'Es la de ceremonia formal. En una finca a mediodía parece que vienes de otro sitio.' } },
  { id: 'noche', nombre: 'De noche, en un hotel',
    va: { burdeos: 'Con luz de lámpara se vuelve más honda. La que menos falla de noche.', marino: 'Seria y limpia. Si dudas, esta.', gris: 'La de toda la vida en una ceremonia formal. Camisa blanca y ya está.', verde: 'Casi negra de lejos y verde de cerca. Eso es lo que la hace buena.' },
    no: { celeste: 'De noche se apaga y parece de oficina.', mostaza: 'Con el flash sale ella antes que tú.' } },
  { id: 'playa', nombre: 'En la playa',
    va: { celeste: 'Mar, cielo y corbata. Con traje claro todavía mejor.', rosa: 'Aguanta bien la luz dura de la arena.', verde: 'Da un poco de fondo cuando todo lo demás es blanco y azul.' },
    no: { gris: 'Brilla con el sol y se ve formal de más.', burdeos: 'Pesa mucho con tanta luz.', marino: 'Correcta, pero con 30 grados parece una reunión.' } },
];

/** Una corbata de verdad que cambia de color, según la boda. */
export default function CambiaLaCorbata({ articulo }: { articulo: string }) {
  const { zona, medir } = useSonidos(articulo, 'cambia_corbata');
  const [boda, setBoda] = useState(0);
  const [cual, setCual] = useState<number | null>(null);
  const c = cual === null ? null : CORBATAS[cual], b = BODAS[boda];
  const va = c && b.va[c.id], no = c && b.no[c.id];
  const mascara = { maskImage: 'url(/images/blog/guias/estil-corbata.webp)', WebkitMaskImage: 'url(/images/blog/guias/estil-corbata.webp)', maskSize: '100% 100%', WebkitMaskSize: '100% 100%' };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#134E4A', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:items-center max-w-[100rem] mx-auto">
        <div className="relative overflow-hidden isolate max-lg:portrait:sticky max-lg:portrait:top-0 max-lg:portrait:z-10 aspect-[6/5] lg:aspect-[1400/1384]">
          <div className="absolute inset-x-0 top-0" style={{ aspectRatio: '1400 / 1384' }}>
          <img src="/images/blog/guias/estil-traje.jpg" alt={`Un hombre con traje oscuro y camisa blanca se coloca la chaqueta. Lleva una corbata ${c ? c.nombre.toLowerCase() : 'granate de cuadros'}`} className="absolute inset-0 w-full h-full" />
          {c && <>
            <img src="/images/blog/guias/estil-corbata.webp" alt="" className="absolute inset-0 w-full h-full" />
            <div className="absolute inset-0 transition-colors duration-300" style={{ ...mascara, background: c.color, mixBlendMode: 'multiply' }} />
          </>}
          </div>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">¿Qué corbata le pones?</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">El mismo traje, tres bodas. Elige dónde es y ve probando.</p>
          <div className="grid grid-cols-3 gap-2 mt-5">
            {BODAS.map((x, i) => <button key={x.id} type="button" aria-pressed={i === boda} onClick={() => { medir(); setBoda(i); }} className="px-2 py-3 text-sm sm:text-base font-black leading-tight" style={i === boda ? { background: '#fff', color: '#134E4A' } : { border: '2px solid #fff' }}>{x.nombre}</button>)}
          </div>
          <div className="grid grid-cols-7 gap-2 mt-4">
            {CORBATAS.map((x, i) => <button key={x.id} type="button" aria-label={x.nombre} aria-pressed={i === cual} onClick={() => { medir(); setCual(i); }} className="h-16 sm:h-20" style={{ background: x.color, outline: i === cual ? '4px solid #FFD84D' : undefined, outlineOffset: 2 }} />)}
          </div>
          <div aria-live="polite" className="min-h-[8.5rem] mt-5">
            <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{!c ? 'La que lleva es granate' : `${c.nombre}: ${va ? 'sí' : no ? 'mejor otra' : 'puede valer'}`}</p>
            <p className="text-lg leading-snug font-bold mt-1">{!c ? 'No está mal. Mira lo que cambia el traje con otro color.' : va || no || 'Ni suma ni molesta. Pídele a alguien una foto de lejos y decide con la foto.'}</p>
          </div>
          <p className="text-xs leading-relaxed mt-4">Los consejos son nuestros, no una norma: si en la invitación pone etiqueta, manda la invitación. Foto: {enlace('https://www.pexels.com/photo/man-wearing-suit-and-tie-20139600/', 'Pexels')}, con la corbata coloreada.</p>
        </div>
      </div>
    </section>
  );
}
