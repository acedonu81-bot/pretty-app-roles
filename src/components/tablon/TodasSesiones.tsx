import { useState } from 'react';
import { ListMusic, Play } from 'lucide-react';
import { usePodioSets } from '@/hooks/usePodioSets';
import { useSesionesRanking } from '@/hooks/useSesionesRanking';
import { tituloPorDefecto } from '@/lib/setFicha';
import { fotoOptimizada } from '@/lib/imagen';
import ReproductorFlotante from './ReproductorFlotante';

/** El resto de sesiones por detrás del podio: empieza en la 4 y no repite las 3 de la izquierda. */
export default function TodasSesiones({ viewerId, onRegistro }: { viewerId?: string; onRegistro: () => void }) {
  const podio = usePodioSets();
  const todas = useSesionesRanking();
  const [abierta, setAbierta] = useState<string | null>(null);
  const enPodio = new Set(podio.map(p => p.set_url));
  const lista = todas.filter(s => !enPodio.has(s.set_url));
  if (!lista.length) return null;
  const primero = podio.length + 1;
  const i = lista.findIndex(s => s.set_url === abierta);
  const sonando = lista[i];

  return (
    <section className="rounded-[20px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)] text-left">
      <h2 className="flex items-center gap-1.5 text-[14px] font-extrabold" style={{ color: '#111' }}>
        <ListMusic size={15} style={{ color: '#2563EB' }} /> Todas las sesiones
      </h2>
      <p className="text-[11px] mb-2" style={{ color: '#888' }}>De más a menos escuchada</p>
      <ol className="max-h-[480px] overflow-y-auto -mx-1.5">
        {lista.map((s, n) => {
          const nombre = s.nombre?.trim() || 'DJ';
          const titulo = s.titulo || tituloPorDefecto(s.set_url, n + 1);
          const img = s.portada || s.foto;
          return (
            <li key={s.set_url}>
              <button type="button" aria-label={`Escuchar ${titulo} de ${nombre}`} aria-pressed={abierta === s.set_url}
                onClick={() => setAbierta(abierta === s.set_url ? null : s.set_url)}
                className="w-full flex items-center gap-2 rounded-xl px-1.5 py-1.5 text-left hover:bg-black/[0.04] aria-pressed:bg-black/[0.06]">
                <span className="w-5 flex-none text-center text-xs font-extrabold" style={{ color: '#8B6A00' }}>{primero + n}</span>
                {img
                  ? <img src={fotoOptimizada(img, 80)} alt="" loading="lazy" className="w-10 h-10 flex-none rounded-lg object-cover" />
                  : <span className="w-10 h-10 flex-none rounded-lg" style={{ background: 'linear-gradient(135deg,#E3B54F,#B8941E)' }} />}
                <span className="flex-1 min-w-0">
                  <b className="line-clamp-2 text-[12.5px] leading-tight break-words" style={{ color: '#111' }}>{titulo}</b>
                  <small className="block truncate text-[11px]" style={{ color: '#6b7280' }}>
                    {nombre}{s.escuchas > 0 ? ` · ${s.escuchas} ${s.escuchas === 1 ? 'escucha' : 'escuchas'}` : ''}
                  </small>
                </span>
                <Play size={13} fill="currentColor" className="flex-none" style={{ color: '#111' }} />
              </button>
            </li>
          );
        })}
      </ol>
      {sonando && <ReproductorFlotante url={sonando.set_url} djUserId={sonando.dj_user_id} nombre={sonando.nombre?.trim() || 'DJ'}
        numero={primero + i} viewerId={viewerId} onRegistro={onRegistro} onCerrar={() => setAbierta(null)} />}
    </section>
  );
}
