import { useState } from 'react';
import { Camera, Church, Disc3, Lightbulb } from 'lucide-react';
import { logEvent } from '@/lib/track';

/** `tinte` multiplica la foto igual que hace una bombilla de ese color con una cara. */
const LUCES = [
  { id: 'bano', nombre: 'Bombilla del baño', Icon: Lightbulb, tinte: '#FFB65C', filtro: 'none', extra: '',
    pasa: 'Todo se vuelve naranja y el colorete desaparece. Por eso en casa te pones de más.', pide: 'Que te maquillen junto a una ventana, no en el baño.' },
  { id: 'iglesia', nombre: 'Iglesia', Icon: Church, tinte: '#8A5A33', filtro: 'contrast(.92)', extra: '',
    pasa: 'Poca luz y muy cálida. Los ojos sin marcar se pierden desde el tercer banco.', pide: 'Un poco más de pestaña y de ceja de lo que llevas cualquier día.' },
  { id: 'flash', nombre: 'Flash de frente', Icon: Camera, tinte: '#FFFFFF', filtro: 'brightness(1.28) contrast(1.18) saturate(.82)', extra: 'radial-gradient(circle at 50% 42%, rgba(255,255,255,.55), transparent 58%)',
    pasa: 'Aplana la cara. Algunos polvos y cremas con protección solar rebotan la luz y te dejan la frente blanca.', pide: 'Una foto con flash en la prueba, antes de irte. Es un minuto.' },
  { id: 'pista', nombre: 'Pista de baile', Icon: Disc3, tinte: '#3D5BFF', filtro: 'contrast(1.1)', extra: '',
    pasa: 'Con luz azul, el labial rojo se ve casi negro. No es el labial: es que ahí no hay rojo que rebotar.', pide: 'Si quieres rojo toda la noche, avisa al DJ de que ponga alguna luz cálida.' },
];

/** La misma foto con cuatro luces de una boda. Se arrastra para comparar con la de la ventana. */
export default function CuatroLuces({ articulo }: { articulo: string }) {
  const [i, setI] = useState(0);
  const [corte, setCorte] = useState(50);
  const [usado, setUsado] = useState(false);
  const l = LUCES[i];
  const medir = () => { if (!usado) { setUsado(true); void logEvent('cta_click', articulo, 'blog_cuatro_luces usa'); } };
  const cara = { objectPosition: '50% 22%' };
  return (
    <section aria-labelledby="pieza" style={{ background: '#FBD5D5', color: '#161412' }}>
      <div className="max-w-7xl mx-auto lg:px-8 py-9 lg:py-14">
        <div className="px-4 sm:px-6 lg:px-0 mb-5 lg:mb-8">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">La misma cara. Cuatro luces</h2>
          <p className="text-lg mt-2">Arrastra la línea. El maquillaje no cambia en ninguna.</p>
        </div>
        <div className="lg:grid grid-cols-[1.05fr_1fr] gap-14 items-center">
        <div className="relative h-[21rem] sm:h-[36rem] overflow-hidden select-none">
          <img src="/images/blog/guias/maquillaje-2.jpg" alt="Una mujer con los labios rojos mientras le pasan una brocha por la mejilla" className="absolute inset-0 w-full h-full object-cover" style={cara} />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${corte}%)`, isolation: 'isolate' }}>
            <img src="/images/blog/guias/maquillaje-2.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" style={{ ...cara, filter: l.filtro }} />
            <div className="absolute inset-0 motion-safe:transition-colors duration-500" style={{ background: l.tinte, mixBlendMode: 'multiply' }} />
            {l.extra && <div className="absolute inset-0" style={{ background: l.extra }} />}
          </div>
          <span className="absolute left-2 top-2 px-2 py-1 text-sm font-bold" style={{ background: '#fff' }}>Ventana</span>
          <span className="absolute right-2 top-2 px-2 py-1 text-sm font-bold" style={{ background: '#161412', color: '#fff' }}>{l.nombre}</span>
          <div className="absolute inset-y-0 w-1 -ml-0.5 pointer-events-none" style={{ left: `${corte}%`, background: '#fff' }}><span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-12 h-12 rounded-full text-xl font-black" style={{ background: '#fff', color: '#9D174D', boxShadow: '0 2px 10px rgba(0,0,0,.35)' }}>↔</span></div>
          <input type="range" min={0} max={100} value={corte} onChange={e => { setCorte(+e.target.value); medir(); }} aria-label="Comparar la luz de la ventana con la elegida" className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize" style={{ touchAction: 'pan-y' }} />
        </div>
        <div className="px-4 sm:px-6 lg:px-0 mt-5 lg:mt-0">
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Luz">{LUCES.map(({ id, nombre, Icon }, k) => (
            <button key={id} type="button" aria-pressed={i === k} onClick={() => { setI(k); medir(); }} className="flex items-center gap-2 px-3 py-3 text-left text-base sm:text-lg font-black leading-tight" style={i === k ? { background: '#9D174D', color: '#fff' } : { background: '#fff' }}><Icon size={20} className="shrink-0" />{nombre}</button>))}</div>
          <div className="min-h-[12rem] mt-5" aria-live="polite">
            <p className="text-xl sm:text-2xl font-black leading-snug">{l.pasa}</p>
            <p className="text-lg mt-3"><strong style={{ color: '#9D174D' }}>Pide esto:</strong> {l.pide}</p>
          </div>
          <p className="text-xs mt-4">Luces simuladas sobre una sola foto de <a className="underline" href="https://burst.shopify.com/photos/brushing-on-makeup" target="_blank" rel="noopener noreferrer">Burst</a>, licencia libre.</p>
        </div>
        </div>
      </div>
    </section>
  );
}
