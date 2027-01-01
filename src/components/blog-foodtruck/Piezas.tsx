import { DOSCIENTOS_GRAMOS as G, TRUCK_ASTURIAS as T, cuenta200Gramos, cuentaAsturias } from '@/data/foodTruck';
import { eur } from '@/data/preciosAnimadores';

const GRUPOS = [50, 100, 150];
const EMPRESAS = [
  { nombre: `${G.nombre}, ${G.sitio}`, cuenta: cuenta200Gramos, color: '#DC2626', pie: 'con el fijo y el impuesto' },
  { nombre: T.nombre, cuenta: cuentaAsturias, color: '#2563EB', pie: 'desde, más IVA' },
];
const TOPE = Math.max(...EMPRESAS.map(x => x.cuenta(GRUPOS[GRUPOS.length - 1])));

/** La misma fiesta con 50, 100 y 150 invitados, con las dos tarifas por persona que se pueden abrir. */
export function CuentaInvitados() {
  return (
    <figure id="cuenta" className="my-14 scroll-mt-4">
      <figcaption className="mb-6">
        <span className="block text-2xl sm:text-4xl font-black" style={{ color: '#111' }}>La cuenta, según cuántos seáis</span>
        <span className="text-base" style={{ color: '#4b5563' }}>Comida y servicio, con la tarifa que publican dos empresas.</span>
      </figcaption>
      <ul className="space-y-8">
        {GRUPOS.map(n => (
          <li key={n}>
            <p className="text-lg font-black mb-2" style={{ color: '#161412' }}>{n} invitados</p>
            {EMPRESAS.map(x => (
              <div key={x.nombre} className="mb-3">
                <div className="flex items-baseline justify-between gap-3 mb-1">
                  <span className="text-sm sm:text-base" style={{ color: '#374151' }}>{x.nombre} <span className="hidden sm:inline">({x.pie})</span></span>
                  <span className="text-xl sm:text-3xl font-black whitespace-nowrap" style={{ color: x.color }}>{eur(x.cuenta(n))}</span>
                </div>
                <span className="block h-4 rounded-full" style={{ width: `${(x.cuenta(n) / TOPE) * 100}%`, background: x.color }} />
              </div>
            ))}
          </li>
        ))}
      </ul>
      <p className="text-xs mt-6 leading-relaxed" style={{ color: '#4b5563' }}>
        Fuente: <a href={G.url} target="_blank" rel="noopener noreferrer nofollow" className="underline">tarifa de {G.nombre}</a> (menú de {eur(G.menu).replace('.', ',').replace(',5 ', ',50 ')} por persona más {eur(G.fijo)} fijos, con IGIC, el impuesto de Canarias) y <a href={T.url} target="_blank" rel="noopener noreferrer nofollow" className="underline">{T.nombre}</a> (desde {eur(T.persona)} por persona, sin IVA). Leídas el 1 de enero de 2027.
      </p>
    </figure>
  );
}

const TRUCKS = [
  { nombre: 'Vulcano Grill', que: 'Hamburguesas gourmet', donde: 'Madrid', foto: 'vulcano', href: '/p/vulcano-grill', pos: '50% 50%' },
  { nombre: 'All i Menta', que: 'Cocina vegetal', donde: 'Alicante', foto: 'allimenta', href: '/p/all-i-menta', pos: '55% 50%' },
  { nombre: 'Wurstwagen Imbiss', que: 'Salchicha alemana', donde: 'Cantabria', foto: 'wurstwagen', href: '/p/wurstwagen-imbiss', pos: '50% 70%' },
  { nombre: 'Besmash Burgers', que: 'Hamburguesas smash', donde: 'Barcelona', foto: 'besmash', href: '/p/besmash-burgers', pos: '50% 80%' },
];

/** Food trucks reales con ficha en XPEAK; las fotos son las suyas. */
export function TrucksXpeak({ alPulsar }: { alPulsar: (que: string) => void }) {
  return (
    <section id="trucks" className="px-4 sm:px-6 lg:px-8 py-14 scroll-mt-4" style={{ background: '#FFD84D' }}>
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-2" style={{ color: '#161412' }}>Estos ruedan de verdad</h2>
        <p className="text-lg mb-8" style={{ color: '#161412' }}>Están en XPEAK. Toca uno y mira su ficha.</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-6">
          {TRUCKS.map(t => (
            <a key={t.href} href={t.href} onClick={() => alPulsar(`ficha ${t.foto}`)} className="group block">
              <span className="block overflow-hidden rounded-2xl">
                <img src={`/images/blog/foodtruck/${t.foto}.jpg`} alt={`${t.nombre}: ${t.que.toLowerCase()}`} loading="lazy"
                  className="w-full h-44 sm:h-80 object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: t.pos }} />
              </span>
              <span className="block text-lg sm:text-2xl font-black leading-tight mt-3 group-hover:underline underline-offset-4" style={{ color: '#161412' }}>{t.nombre}</span>
              <span className="block text-sm sm:text-base" style={{ color: '#161412' }}>{t.que} · {t.donde}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
