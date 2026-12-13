import { useDirectoAhora } from '@/hooks/useDirectoAhora';
import { fotoOptimizada } from '@/lib/imagen';

/** Quién está en directo ahora; sin nadie no pinta nada. */
export default function EnDirecto() {
  const { directos } = useDirectoAhora();
  if (!directos.length) return null;
  return (
    <div className="space-y-2">
      {directos.slice(0, 2).map(d => (
        <a key={d.id} href={`/p/${d.user_id}`} className="flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-white transition-transform hover:-translate-y-0.5"
          style={{ background: 'linear-gradient(90deg,#DC2626,#db2777)' }}>
          <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-white motion-safe:animate-pulse flex-none" />
          {d.photo_url && <img src={fotoOptimizada(d.photo_url, 96)} alt="" className="w-9 h-9 rounded-full object-cover flex-none" style={{ border: '2px solid #fff' }} />}
          <span className="min-w-0 text-[13px]">
            <b className="block truncate">{d.display_name ?? 'Un profesional'} está en directo</b>
            <small className="block text-[11px] truncate opacity-90">{d.stream_title || 'Toca para entrar'}</small>
          </span>
        </a>
      ))}
    </div>
  );
}
