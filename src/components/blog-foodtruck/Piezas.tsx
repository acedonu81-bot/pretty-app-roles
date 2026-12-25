const BODAS = 'https://www.bodas.net/bodas/proveedores/food-truck-y-mesas-dulces';

/** Media y rango por provincia que publica Bodas.net, según opiniones de parejas. Consulta del 25 dic 2026. */
export const PROVINCIAS = [
  { nombre: 'Sevilla', media: 820, min: 298, max: 1848, href: `${BODAS}/sevilla`, color: '#EA580C' },
  { nombre: 'Barcelona', media: 799, min: 264, max: 1683, href: `${BODAS}/barcelona`, color: '#2563EB' },
  { nombre: 'Madrid', media: 789, min: 191, max: 1766, href: `${BODAS}/madrid`, color: '#DC2626' },
  { nombre: 'Valencia', media: 595, min: 185, max: 1275, href: `${BODAS}/valencia`, color: '#D97706' },
  { nombre: 'A Coruña', media: 574, min: 284, max: 900, href: `${BODAS}/a-coruna`, color: '#0891B2' },
];
const TOPE = 1900;
const euros = (n: number) => `${n.toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)} €`;

export function GraficoProvincias() {
  return (
    <figure id="ciudades" className="my-14 scroll-mt-4">
      <figcaption className="mb-6">
        <span className="block text-2xl sm:text-4xl font-black" style={{ color: '#111' }}>Lo que se paga en cada provincia</span>
        <span className="text-base" style={{ color: '#4b5563' }}>La barra va del más barato al más caro. El punto es la media.</span>
      </figcaption>
      <ul className="space-y-6">
        {PROVINCIAS.map(p => (
          <li key={p.nombre}>
            <div className="flex items-baseline justify-between gap-3 mb-2">
              <a href={p.href} target="_blank" rel="noopener noreferrer nofollow" className="text-lg font-black hover:underline underline-offset-4" style={{ color: '#161412' }}>{p.nombre}</a>
              <span className="text-2xl sm:text-3xl font-black whitespace-nowrap" style={{ color: p.color }}>{euros(p.media)}</span>
            </div>
            <div className="relative h-4 rounded-full" style={{ background: '#F1EEE6' }}>
              <span className="absolute h-4 rounded-full" style={{ left: `${(p.min / TOPE) * 100}%`, width: `${((p.max - p.min) / TOPE) * 100}%`, background: p.color, opacity: 0.35 }} />
              <span className="absolute top-1/2 w-6 h-6 rounded-full -translate-x-1/2 -translate-y-1/2" style={{ left: `${(p.media / TOPE) * 100}%`, background: p.color, border: '4px solid #fff', boxShadow: '0 2px 6px rgba(0,0,0,.3)' }} />
            </div>
            <p className="text-sm mt-1.5" style={{ color: '#4b5563' }}>De {euros(p.min)} a {euros(p.max)}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs mt-6 leading-relaxed" style={{ color: '#4b5563' }}>
        Fuente: <a href={BODAS} target="_blank" rel="noopener noreferrer nofollow" className="underline">Bodas.net</a>, datos de cada provincia según las opiniones de sus parejas, consultados el 25 de diciembre de 2026. Son precios de bodas y la web junta food trucks y mesas dulces, así que tómalos como referencia.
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
