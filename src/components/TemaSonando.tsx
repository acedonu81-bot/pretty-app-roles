import { ShoppingBag } from 'lucide-react';
import { enlacesTienda, type TemaTracklist } from '@/lib/setFicha';
import { logEvent } from '@/lib/track';

/** "Sonando ahora": el tema de la tracklist que está sonando, con dónde conseguirlo. */
const TemaSonando = ({ tema, oscuro = false }: { tema: TemaTracklist; oscuro?: boolean }) => (
  <div className="mt-3 rounded-xl px-3 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-2" aria-live="polite"
    style={{ border: `1px solid ${oscuro ? 'rgba(255,255,255,0.28)' : 'rgba(212,175,55,0.35)'}`, background: oscuro ? 'rgba(255,255,255,0.1)' : '#fff' }}>
    <div className="min-w-0 flex-1 basis-40">
      <p className="text-[0.6875rem] font-bold" style={{ color: oscuro ? '#FFF1C1' : '#8B6A00' }}>Sonando ahora</p>
      <p className="text-sm font-black truncate" style={{ color: oscuro ? '#fff' : '#111' }}>{tema.tema}</p>
      <p className="text-xs truncate" style={{ color: oscuro ? 'rgba(255,255,255,0.82)' : '#666' }}>{tema.artista}</p>
    </div>
    <div className="flex gap-2">
      {enlacesTienda(tema).map(({ tienda, url }) => (
        <a key={tienda} href={url} target="_blank" rel="noopener noreferrer"
          onClick={() => void logEvent('cta_click', location.pathname, `tienda ${tienda} ${tema.artista} - ${tema.tema}`.slice(0, 120))}
          aria-label={`Buscar ${tema.tema} de ${tema.artista} en ${tienda}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-full"
          style={oscuro ? { background: '#fff', color: '#7A5A0E' } : { border: '1.5px solid #D4AF37', color: '#7a5a12' }}>
          <ShoppingBag size={12} /> {tienda}
        </a>
      ))}
    </div>
  </div>
);

export default TemaSonando;
