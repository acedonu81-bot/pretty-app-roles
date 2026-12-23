import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Volume2 } from 'lucide-react';
import DirectoPlayer from './DirectoPlayer';
import PildoraDirecto from './PildoraDirecto';
import { ALTO_HERO_DIRECTO, FONDO_HERO_DIRECTO } from './HeroDirectoReserva';
import type { DirectoActivo } from '@/hooks/useDirectoAhora';

/**
 * Cabecera de la portada mientras alguien emite por vídeo. El reproductor se monta
 * después del primer pintado (silenciado); mientras, se ve un degradado oscuro con la
 * píldora EN DIRECTO. «Activar sonido» lleva a la ficha, donde el reproductor tiene controles.
 */
export default function HeroDirecto({ directo, onPedir }: { directo: DirectoActivo; onPedir: () => void }) {
  const [montado, setMontado] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setMontado(true), { timeout: 2000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setMontado(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  const nombre = directo.display_name ?? 'Un profesional';
  const verbo = directo.role === 'dj' ? 'pincha en vivo ahora mismo' : 'está en directo ahora mismo';
  const perfil = `/p/${directo.user_id}`;
  const boton = 'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm md:text-base font-extrabold no-underline';

  return (
    <section aria-label="Directo en marcha" className="relative max-w-[1100px] mx-auto mb-8 md:mb-10 overflow-hidden rounded-[28px] text-center"
      style={{ minHeight: ALTO_HERO_DIRECTO, background: FONDO_HERO_DIRECTO, border: '1px solid rgba(212,175,55,0.6)' }}>
      {montado && (
        <div className="absolute inset-0 [&_iframe]:!absolute [&_iframe]:!inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-0 [&>div]:h-full [&>div>div]:!h-full [&>div>div]:!rounded-none [&>div>div]:!aspect-auto">
            <DirectoPlayer url={directo.stream_url} titulo={`Directo de ${nombre}`} userId={directo.user_id} origen="portada" autoCargar />
          </div>
        </div>
      )}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0.75) 100%)' }} />
      <div className="relative px-6 py-12 md:py-20 flex flex-col items-center">
        <PildoraDirecto />
        <p className="mt-4 text-[11px] md:text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: '#E9CF7A' }}>
          Ahora en directo{directo.zone ? ` · ${directo.zone}` : ''}
        </p>
        <h2 className="mt-3 text-3xl md:text-6xl font-black font-display tracking-tight max-w-4xl" style={{ color: '#FFF8E7', lineHeight: 1.05 }}>
          {nombre} {verbo}
        </h2>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onPedir} className={boton} style={{ background: '#D4AF37', color: '#1a1208' }}>Pedir presupuesto</button>
          <Link to={perfil} className={boton} style={{ border: '1px solid rgba(255,248,231,0.7)', color: '#FFF8E7' }}>Ver su perfil</Link>
        </div>
        <Link to={perfil} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold no-underline" style={{ color: 'rgba(255,248,231,0.9)' }}>
          <Volume2 size={16} aria-hidden="true" /> Activar sonido
        </Link>
      </div>
    </section>
  );
}
