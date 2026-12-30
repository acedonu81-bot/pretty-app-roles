import { useEffect, useRef, useState } from 'react';
import { Music2, Plus, Search } from 'lucide-react';
import type { Hallada } from '../../../supabase/functions/_shared/cancionesReglas';

/** Cuadro de color con una nota. Sin carátulas: Apple solo las deja usar para vender esa canción. */
export function Nota({ de }: { de: string }) {
  const tono = [...de].reduce((t, c) => t + (c.codePointAt(0) ?? 0), 0) % 5;
  return <i className={`nota c${tono}`} aria-hidden><Music2 className="i" /></i>;
}

/** Busca mientras se escribe. La última opción siempre es pedirla tal como está escrita. */
export default function Buscador({ buscar, elegir, ocupado }: { buscar: (q: string) => Promise<Hallada[]>; elegir: (h: Hallada) => void; ocupado: boolean }) {
  const [q, setQ] = useState('');
  const [halladas, setHalladas] = useState<Hallada[] | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const pregunta = useRef(buscar);
  pregunta.current = buscar;
  const texto = q.trim();
  useEffect(() => {
    setHalladas(null);
    if (texto.length < 2) return;
    let vivo = true;
    const r = window.setTimeout(() => { pregunta.current(texto).then(h => vivo && setHalladas(h), () => vivo && setHalladas([])); }, 350);
    return () => { vivo = false; window.clearTimeout(r); };
  }, [texto]);
  const coger = (h: Hallada) => { if (ocupado) return; setQ(''); elegir(h); campo.current?.focus(); };
  return (
    <div className="buscador">
      <label className="pq"><Search className="i" aria-hidden /><input ref={campo} type="search" enterKeyHint="search" value={q} maxLength={80} autoComplete="off" placeholder="Canción o artista" aria-label="Buscar una canción" onChange={e => setQ(e.target.value)} /></label>
      {texto.length > 1 && (
        <ul className="halla" aria-label="Resultados">
          {halladas === null && <li className="cl" role="status"><span className="ctx">Buscando…</span></li>}
          {halladas?.map(h => (
            <li key={`${h.titulo}|${h.artista}`}><button type="button" className="cl" disabled={ocupado} onClick={() => coger(h)}><Nota de={h.titulo} /><span className="ctx"><b>{h.titulo}</b>{h.artista}</span><Plus className="i" aria-hidden /></button></li>
          ))}
          {halladas && <li><button type="button" className="cl" disabled={ocupado} onClick={() => coger({ titulo: texto, artista: '' })}><Nota de={texto} /><span className="ctx"><b>«{texto}»</b>Pedirla tal como la he escrito</span><Plus className="i" aria-hidden /></button></li>}
        </ul>
      )}
    </div>
  );
}
