import { useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { useFeedLike } from '@/hooks/useFeedLike';
import type { PerfilTablon } from '@/hooks/usePerfilesTablon';
import type { Anuncio } from '@/lib/tablon';
import { colorOficio, nombreOficio, partirPublicacion } from '@/lib/publicacionTablon';
import { fotoOptimizada } from '@/lib/imagen';

interface Props {
  anuncio: Anuncio;
  /** Foto subida con la publicación, ya como URL. */
  foto: string | null;
  cuando: string;
  perfil?: PerfilTablon;
  usuarioId: string | null;
  onContactar: (userId: string, nombre: string) => void;
  onRegistro: () => void;
}

/** Publicación de perfil: color según el oficio y texto recogido con "Leer más". */
export default function TarjetaPublicacion({ anuncio: a, foto, cuando, perfil, usuarioId, onContactar, onRegistro }: Props) {
  const [abierto, setAbierto] = useState(false);
  const { count, liked, toggleLike } = useFeedLike(usuarioId ?? undefined, a.id);
  const color = colorOficio(perfil?.rol);
  const oficio = nombreOficio(perfil?.rol);
  const nombre = a.autor_nombre ?? 'Profesional';
  const { titular, resto } = partirPublicacion(a.texto);
  const largo = resto.length > 110 || resto.split('\n').length > 2;
  // Sin foto propia, una de su ficha en pequeño y ladeada. Nunca recortada.
  const pegatina = !foto && perfil?.foto ? perfil.foto : null;

  return (
    <article id={`tablon-${a.id}`} className="rounded-3xl p-4 sm:p-[18px] transition-transform hover:-translate-y-0.5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
      style={{ background: `linear-gradient(150deg, ${color}29, transparent 70%), #fff`, border: `1px solid ${color}45` }}>
      <div className="flex items-center gap-2.5">
        {a.autor_foto
          ? <img src={fotoOptimizada(a.autor_foto, 96)} alt="" className="w-11 h-11 rounded-full object-cover flex-none" style={{ boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${color}` }} />
          : <span aria-hidden="true" className="w-11 h-11 rounded-full flex-none grid place-items-center font-black text-white" style={{ background: color }}>{nombre.charAt(0)}</span>}
        <div className="flex-1 min-w-0 text-[13px]">
          {a.autor_id ? <a href={`/p/${a.autor_id}`} className="block font-bold truncate" style={{ color: '#111' }}>{nombre}</a> : <b className="block truncate">{nombre}</b>}
          <small className="block text-[11px]" style={{ color: '#6b7280' }}>{a.ciudad ? `${a.ciudad} · ` : ''}{cuando}</small>
        </div>
        {oficio && <span className="text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2.5 py-1 text-white text-center" style={{ background: color }}>{oficio}</span>}
      </div>

      {titular && <h3 className="text-[19px] sm:text-[21px] font-extrabold leading-snug mt-3" style={{ color: '#111', fontFamily: 'Inter, system-ui, sans-serif' }}>{titular}</h3>}

      <div className={pegatina ? 'sm:flex sm:items-start sm:gap-4' : ''}>
        {resto && (
          <div className="flex-1 min-w-0">
            <p className={`text-[14px] leading-relaxed whitespace-pre-line mt-1.5 ${abierto || !largo ? '' : 'line-clamp-2'}`} style={{ color: '#4b5563' }}>{resto}</p>
            {largo && (
              <button type="button" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} className="mt-1 text-[13px] font-extrabold" style={{ color }}>
                {abierto ? 'Leer menos' : 'Leer más'}
              </button>
            )}
          </div>
        )}
        {pegatina && (
          <img src={fotoOptimizada(pegatina, 480)} alt="" loading="lazy"
            className="mt-3 mx-auto sm:mx-0 flex-none w-auto h-auto max-w-[70%] sm:max-w-[160px] max-h-[200px] rounded-2xl rotate-3"
            style={{ border: '5px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,0.18)' }} />
        )}
      </div>

      {foto && <img src={foto} alt="" loading="lazy" className="mt-3 mx-auto block w-auto h-auto max-w-full max-h-[420px] rounded-2xl" style={{ border: '5px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,0.15)' }} />}

      <div className="flex items-center gap-3 mt-3">
        <button type="button" aria-label="Me gusta" aria-pressed={liked}
          onClick={() => (usuarioId ? void toggleLike() : onRegistro())}
          className="inline-flex items-center gap-1.5 text-[13px] py-2" style={{ color: liked ? '#DB2777' : '#374151', fontWeight: liked ? 800 : 500 }}>
          <Heart size={17} fill={liked ? 'currentColor' : 'none'} /> <i>{count}</i>
        </button>
        {a.autor_id && <a href={`/p/${a.autor_id}`} className="ml-auto text-[13px] font-bold" style={{ color: '#555' }}>Ver perfil</a>}
        {a.autor_id && !a.mio && (
          <button type="button" onClick={() => (usuarioId ? onContactar(a.autor_id!, nombre) : onRegistro())}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-extrabold text-white transition-transform hover:scale-105" style={{ background: '#111' }}>
            <MessageCircle size={15} /> Escribir
          </button>
        )}
      </div>
    </article>
  );
}
