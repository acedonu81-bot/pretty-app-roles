import { useEffect, useState } from 'react';
import { Disc3, ShoppingBag } from 'lucide-react';
import { enlacesTienda, type TemaTracklist } from '@/lib/setFicha';
import { buscarCancion, type CancionTienda } from '@/lib/tienda';
import { logEvent } from '@/lib/track';

/** "Sonando ahora": el tema de la tracklist que está sonando, para comprarlo. Diseño «Neón» (30 dic 2026). */
const TemaSonando = ({ tema, sonando = true }: { tema: TemaTracklist; sonando?: boolean }) => {
  const [hallada, setHallada] = useState<{ de: string; cancion: CancionTienda | null }>({ de: '', cancion: null });
  const clave = `${tema.artista} - ${tema.tema}`;

  useEffect(() => {
    let vigente = true;
    buscarCancion(tema).then(cancion => { if (vigente) setHallada({ de: clave, cancion }); });
    return () => { vigente = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `clave` identifica el tema
  }, [clave]);

  // Mientras llega la del tema nuevo no se enseña la carátula ni el precio del anterior.
  const cancion = hallada.de === clave ? hallada.cancion : null;
  const [apple, beatport] = enlacesTienda(tema);
  const medir = (tienda: string) => () =>
    void logEvent('cta_click', location.pathname, `tienda ${tienda} ${clave}`.slice(0, 120));

  return (
    <div className={`tema-neon mt-3 rounded-2xl p-4 grid items-center gap-x-4 gap-y-3${sonando ? ' tema-neon-vivo' : ''}`} aria-live="polite">
      <div className="tema-disco" aria-hidden="true">
        {cancion ? <img src={cancion.caratula} alt="" /> : <Disc3 size={34} />}
      </div>
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-xs font-extrabold" style={{ color: '#7cf5ff' }}>
          <span className="tema-eq" aria-hidden="true"><i /><i /><i /><i /></span> Sonando ahora
        </p>
        <p className="text-lg sm:text-xl font-black leading-tight mt-1 line-clamp-2 break-words">{tema.tema}</p>
        <p className="text-sm truncate" style={{ color: 'rgba(255,255,255,0.86)' }}>{tema.artista}</p>
      </div>
      <div className="col-span-2 flex gap-2.5">
        <a href={cancion?.url ?? apple.url} target="_blank" rel="noopener noreferrer" onClick={medir(apple.tienda)}
          aria-label={`Comprar ${tema.tema} de ${tema.artista} en Apple Music`}
          className="tema-comprar flex-1 min-w-0 inline-flex items-center justify-center gap-2 rounded-full text-sm sm:text-base font-black"
          style={{ minHeight: 46, background: '#ffe600', color: '#1a0533' }}>
          <ShoppingBag size={18} strokeWidth={2.4} />
          {cancion ? `Cómpralo${cancion.precio ? ` · ${cancion.precio}` : ''}` : 'Búscalo en Apple Music'}
        </a>
        <a href={beatport.url} target="_blank" rel="noopener noreferrer" onClick={medir(beatport.tienda)}
          aria-label={`Buscar ${tema.tema} de ${tema.artista} en Beatport`}
          className="inline-flex items-center justify-center rounded-full px-4 text-xs sm:text-sm font-black"
          style={{ border: '2px solid rgba(255,255,255,0.7)', color: '#fff' }}>
          Beatport
        </a>
      </div>
      <style>{`
        .tema-neon { grid-template-columns: auto 1fr; color: #fff; background: linear-gradient(120deg,#3b0a8c,#8b1fb8,#e0267a,#3b0a8c); background-size: 200% 100%; box-shadow: 0 14px 30px rgba(139,31,184,0.32); }
        .tema-disco { width: 88px; height: 88px; border-radius: 50%; display: grid; place-items: center; background: repeating-radial-gradient(#111 0 2px,#262626 2px 4px); box-shadow: 0 8px 18px rgba(0,0,0,0.4); }
        .tema-disco img { width: 54px; height: 54px; border-radius: 50%; object-fit: cover; }
        .tema-eq { display: inline-flex; gap: 2px; align-items: flex-end; height: 13px; }
        .tema-eq i { width: 3px; height: 8px; border-radius: 2px; background: currentColor; }
        .tema-neon-vivo { animation: tema-luz 5s ease-in-out infinite alternate; }
        .tema-neon-vivo .tema-disco { animation: tema-gira 5s linear infinite; }
        .tema-neon-vivo .tema-comprar { animation: tema-latido 1.9s ease-in-out infinite; }
        .tema-neon-vivo .tema-eq i { animation: tema-eq .8s ease-in-out infinite alternate; }
        .tema-neon-vivo .tema-eq i:nth-child(2) { animation-delay: .25s; }
        .tema-neon-vivo .tema-eq i:nth-child(3) { animation-delay: .5s; }
        .tema-neon-vivo .tema-eq i:nth-child(4) { animation-delay: .12s; }
        @keyframes tema-luz { to { background-position: 100% 0; } }
        @keyframes tema-gira { to { transform: rotate(360deg); } }
        @keyframes tema-latido { 0%,70%,100% { transform: scale(1); } 82% { transform: scale(1.035); } }
        @keyframes tema-eq { from { height: 3px; } to { height: 13px; } }
        @media (prefers-reduced-motion: reduce) { .tema-neon, .tema-neon * { animation: none !important; } }
      `}</style>
    </div>
  );
};

export default TemaSonando;
