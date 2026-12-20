import { useEffect } from 'react';
import { fotoOptimizada } from '@/lib/imagen';
import { logEvent } from '@/lib/track';

// Primera pantalla para quien llega desde un anuncio (opción B de Daniel, 20 dic 2026):
// quien venía de Facebook se iba en 2 segundos al encontrarse un formulario entero.
// Aquí solo se le pide un toque; el formulario sale después, ya con el evento puesto.
const OPCIONES = [
  { texto: 'Cumpleaños', evento: 'Cumpleaños' },
  { texto: 'Fiesta en casa', evento: 'Fiesta privada' },
  { texto: 'Boda', evento: 'Boda' },
  { texto: 'Cena de empresa', evento: 'Cena de empresa' },
];

// Qué anuncio trae a la persona, con los parámetros que ponga la campaña (nunca el fbclid).
const origenAnuncio = () => {
  const q = new URLSearchParams(window.location.search);
  // Lo escribe quien arme el enlace: solo letras, cifras y _.- (ni datos personales ni separadores).
  return ['utm_campaign', 'utm_content', 'placement']
    .map(k => q.get(k)?.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 24)).filter(Boolean).join('|') || 'sin-datos';
};

interface Dj { id: string; display_name: string; photo_url: string | null; slug: string; precioHora?: number | null }

export default function EntradaAnuncio({ ciudad, djs, onElegir }: { ciudad: string; djs: Dj[]; onElegir: (evento: string) => void }) {
  // Segundos hasta que los botones están en pantalla: si tarda, se van antes de verlos.
  useEffect(() => {
    void logEvent('cta_click', location.pathname, `anuncio visto carga=${Math.round(performance.now() / 100) / 10} de=${origenAnuncio()}`);
  }, []);
  return (
    <div className="pt-2">
      <h1 className="text-3xl font-black tracking-tight leading-tight">¿Qué celebras?</h1>
      <p className="text-sm mt-1.5 mb-4" style={{ color: '#4b5563' }}>Toca una y pide DJ en {ciudad}. Es gratis.</p>
      <div className="grid grid-cols-2 gap-3 max-w-md">
        {OPCIONES.map(o => (
          <button key={o.evento} type="button" className="h-20 rounded-2xl font-black text-base active:scale-95 transition-transform"
            style={{ background: '#fff', border: '2px solid #D4AF37', color: '#111' }}
            onClick={() => { void logEvent('cta_click', location.pathname, `anuncio celebra=${o.evento}`); onElegir(o.evento); }}>
            {o.texto}
          </button>
        ))}
      </div>
      {djs.length > 0 && (<>
        <h2 className="text-base font-black mt-6 mb-3">Algunos DJs de {ciudad}</h2>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {djs.filter(d => d.photo_url).slice(0, 8).map(d => (
            <a key={d.id} href={`/p/${d.slug || d.id}`} className="shrink-0 w-28"
              onClick={() => { void logEvent('cta_click', location.pathname, `anuncio toca dj=${d.slug || d.id}`); }}>
              <img src={fotoOptimizada(d.photo_url!, 300)} alt={d.display_name} className="w-28 h-28 rounded-2xl object-cover" style={{ objectPosition: '50% 15%' }} />
              <span className="block text-xs font-bold mt-1.5 truncate">{d.display_name}</span>
              <span className="block text-xs font-black">{d.precioHora ? `${d.precioHora} €/h` : 'A consultar'}</span>
            </a>
          ))}
        </div>
      </>)}
    </div>
  );
}
