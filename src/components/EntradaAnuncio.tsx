import { useEffect } from 'react';
import { fotoOptimizada } from '@/lib/imagen';
import { logEvent } from '@/lib/track';
import { Ficha3dFoto } from '@/components/Ficha3d';
import BotonSesion from '@/components/BotonSesion';
import { ficha3dAnuncio, JONNY_ID, MARCOS_ID, ALVANY_ID } from '@/lib/ficha3d';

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
// Elegidos por Daniel (20 dic 2026): en esta pantalla salen en 3D aunque no sean Premium.
const EN_3D = [JONNY_ID, MARCOS_ID, ALVANY_ID];
const FUERA = ['93d516b7-fbe6-4e16-a05a-63a048d239c3', '1752cf52-ee2e-4174-acd3-df844e033d71']; // DJ Vizard y SAAD

const precio = (p?: number | null) => (p ? `${p} €/h` : 'A consultar');
const tocaDj = (d: Dj) => { void logEvent('cta_click', location.pathname, `anuncio toca dj=${d.slug || d.id}`); };

// El play va fuera del enlace a la ficha (un botón no puede ir dentro de un enlace) y encima de la foto.
const Play = ({ d, forma }: { d: Dj; forma: string }) => d.sesion ? (
  <div className={`absolute inset-x-0 top-0 pointer-events-none ${forma}`}>
    <div className="pointer-events-auto" onClickCapture={() => { void logEvent('cta_click', location.pathname, `anuncio play dj=${d.slug || d.id}`); }}>
      <BotonSesion url={d.sesion} djUserId={d.id} autor={d.display_name} foto={d.photo_url ? fotoOptimizada(d.photo_url, 100) : null} />
    </div>
  </div>
) : null;

const origenAnuncio = () => {
  const q = new URLSearchParams(window.location.search);
  // Lo escribe quien arme el enlace: solo letras, cifras y _.- (ni datos personales ni separadores).
  return ['utm_campaign', 'utm_content', 'placement']
    .map(k => q.get(k)?.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 24)).filter(Boolean).join('|') || 'sin-datos';
};

interface Dj { id: string; display_name: string; photo_url: string | null; slug: string; precioHora?: number | null; f3dOff?: boolean | null; sesion?: string | null }

export default function EntradaAnuncio({ ciudad, djs, titulo, onElegir }: { ciudad: string; djs: Dj[]; titulo?: string; onElegir: (evento: string) => void }) {
  // Segundos hasta que los botones están en pantalla: si tarda, se van antes de verlos.
  useEffect(() => {
    void logEvent('cta_click', location.pathname, `anuncio visto carga=${Math.round(performance.now() / 100) / 10} de=${origenAnuncio()}`);
  }, []);
  const conFoto = djs.filter(d => d.photo_url);
  const tresD = EN_3D.flatMap(id => conFoto.filter(d => d.id === id));
  const resto = conFoto.filter(d => !EN_3D.includes(d.id) && !FUERA.includes(d.id)).slice(0, 6);
  return (
    // overflow-x clip: la ficha 3D sobresale y ensanchaba la página en el móvil.
    <div className="pt-2 -mx-4 px-4 [overflow-x:clip]">
      {/* Sin anuncio, el H1 sigue siendo el de la página (SEO) y «¿Qué celebras?» pasa a subtítulo. */}
      {titulo && <h1 className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color: '#8B6A00' }}>{titulo}</h1>}
      {titulo ? <p className="text-3xl font-black tracking-tight leading-tight">¿Qué celebras?</p>
        : <h1 className="text-3xl font-black tracking-tight leading-tight">¿Qué celebras?</h1>}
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
        <h2 className="text-base font-black mt-6 mb-5">Para tu fiesta, música de todo tipo</h2>
        <div className="grid grid-cols-3 gap-2 max-w-md">
          {tresD.map(d => {
            const r = ficha3dAnuncio(d.id, d.photo_url, d.f3dOff);
            const foto = <img src={fotoOptimizada(d.photo_url!, 400)} alt={d.display_name} className="w-full h-full object-cover" style={{ objectPosition: '50% 15%' }} />;
            return (
              <div key={d.id} className="relative min-w-0">
              <a href={`/p/${d.slug || d.id}`} className={`block ${r ? 'f3d-carta' : ''}`} onClick={() => tocaDj(d)}>
                <div className="relative aspect-[3/4]">
                  {r ? <Ficha3dFoto r={r} nombre={d.display_name} radio={16}>{foto}</Ficha3dFoto>
                    : <div className="absolute inset-0 overflow-hidden rounded-2xl">{foto}</div>}
                </div>
                <span className="block text-xs font-bold mt-1.5 truncate capitalize">{d.display_name}</span>
                <span className="block text-xs font-black">{precio(d.precioHora)}</span>
              </a>
              <Play d={d} forma="aspect-[3/4]" />
              </div>
            );
          })}
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 mt-4">
          {resto.map(d => (
            <div key={d.id} className="relative shrink-0 w-24">
            <a href={`/p/${d.slug || d.id}`} className="block" onClick={() => tocaDj(d)}>
              <img src={fotoOptimizada(d.photo_url!, 300)} alt={d.display_name} className="w-24 h-24 rounded-2xl object-cover" style={{ objectPosition: '50% 15%' }} />
              <span className="block text-xs font-bold mt-1.5 truncate">{d.display_name}</span>
              <span className="block text-xs font-black">{precio(d.precioHora)}</span>
            </a>
            <Play d={d} forma="h-24" />
            </div>
          ))}
        </div>
      </>)}
    </div>
  );
}
