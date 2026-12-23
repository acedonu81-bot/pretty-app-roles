import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { TEXTO_DESTACADO } from '@/components/Destacado';
import { esDestacado } from '@/lib/dailyRotation';
import { CAMPOS_DJ_PORTADA, elegirDjsPortada, precioDj, type DjPortada } from '@/lib/djsPortada';
import { ajustarFotoCaptura } from '@/lib/fotoCaptura';
import { fotoOptimizada } from '@/lib/imagen';
import { PHOTO_GATE_OR } from '@/lib/constants';
import { logEvent } from '@/lib/track';
import { profileUrl } from '@/pages/DirectorioPublico';

// Sin home-data.json (desarrollo, build sin credenciales) se pide en vivo.
async function djsEnVivo(): Promise<DjPortada[]> {
  const { data } = await (supabase.from('profiles') as any)
    .select(CAMPOS_DJ_PORTADA).eq('role', 'dj').or(PHOTO_GATE_OR)
    .not('is_seed', 'is', true).is('experience_level', null)
    .order('score', { ascending: false }).limit(150);
  return data ?? [];
}

// Al volver de una ficha la foto tiene que encontrar su tarjeta ya pintada y quieta: sin hueco de carga ni entrada deslizante.
let enMemoria: DjPortada[] | null = null;

/** Fila de DJs reales en la portada. Al tocar uno, la foto viaja a su ficha (lib/viajeFicha.ts). */
export default function FilaDjsPortada({ datos }: { datos: Promise<{ djs?: DjPortada[] } | null> }) {
  const [djs, setDjs] = useState<DjPortada[] | null>(enMemoria);
  const [entra] = useState(!enMemoria);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (enMemoria) return;
    let vivo = true;
    datos.then(d => d?.djs ?? djsEnVivo()).catch(() => [])
      .then(filas => {
        const elegidos = elegirDjsPortada(filas);
        if (elegidos.length) enMemoria = elegidos;
        if (vivo) setDjs(elegidos);
      });
    return () => { vivo = false; };
  }, [datos]);

  // Cuántos llegan a verla: sin esto no se sabe si los toques son pocos o muchos.
  const hay = !!djs?.length;
  useEffect(() => {
    const el = ref.current;
    if (!el || !hay || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      void logEvent('cta_click', '/', 'portada_djs_vista');
      obs.disconnect();
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hay]);

  // Xpeaky se aparta (index.css) mientras la fila pasa por su esquina: tapaba el título y la primera tarjeta.
  useEffect(() => {
    const el = ref.current;
    if (!el || !hay || typeof IntersectionObserver === 'undefined') return;
    const html = document.documentElement;
    const obs = new IntersectionObserver(([e]) => { html.toggleAttribute('data-fila-djs', e.isIntersecting); },
      { rootMargin: '-84% 0px 0px 0px' });
    obs.observe(el);
    return () => { obs.disconnect(); html.removeAttribute('data-fila-djs'); };
  }, [hay]);

  if (djs && !hay) return null;

  return (
    <section ref={ref} aria-labelledby="djs-portada" className="max-w-[1200px] mx-auto text-left">
      <div className="flex items-end justify-between gap-3 mb-3 px-5 md:px-8">
        <h2 id="djs-portada" className="text-[17px] whitespace-nowrap md:text-3xl font-black tracking-tight" style={{ color: '#fff', textShadow: '0 2px 14px rgba(0,0,0,0.6)' }}>
          DJs para tu fiesta
        </h2>
        <a href="/directorio/dj" onClick={() => void logEvent('cta_click', '/', 'portada_djs_todos')}
          className="inline-flex items-center gap-1 py-2 text-sm font-bold whitespace-nowrap" style={{ color: '#F3D77A' }}>
          Ver todos <ArrowRight size={15} aria-hidden="true" />
        </a>
      </div>
      {/* scroll-px: al encajar, la primera tarjeta queda alineada con el título. */}
      <ul className="flex gap-3 md:gap-4 overflow-x-auto snap-x px-5 md:px-8 scroll-px-5 md:scroll-px-8 pt-1 pb-4" style={{ scrollbarWidth: 'none' }}>
        {!djs && Array.from({ length: 6 }, (_, i) => (
          <li key={i} aria-hidden="true" className="shrink-0 w-[148px] md:w-[196px] h-[246px] md:h-[310px] rounded-2xl animate-pulse" style={{ background: '#FBF3DD' }} />
        ))}
        {djs?.map((p, i) => {
          const nombre = p.display_name!.trim();
          return (
            <li key={p.user_id} className="shrink-0 w-[148px] md:w-[196px] snap-start">
              <a href={profileUrl(p)} data-ficha-rol="dj"
                onClick={() => void logEvent('cta_click', '/', `portada_dj pos=${i + 1}`)}
                className={`${entra ? 'dj-portada ' : ''}group block h-[246px] md:h-[310px] rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98]`}
                style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.45)', boxShadow: '0 6px 18px rgba(46,32,6,0.16)', animationDelay: `${Math.min(i, 6) * 90}ms` }}>
                <div className="relative h-[172px] md:h-[228px] overflow-hidden" style={{ background: '#FBF3DD' }}>
                  <img src={fotoOptimizada(p.photo_url, 400)} alt={nombre} loading="lazy" decoding="async"
                    className="w-full h-full object-cover" style={{ objectPosition: '50% 15%' }}
                    ref={ajustarFotoCaptura} onLoad={e => ajustarFotoCaptura(e.currentTarget)} />
                  {/* Rotular la posición de pago es obligatorio (ver Destacado.tsx). */}
                  {esDestacado(p) && (
                    <span title={TEXTO_DESTACADO} className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-black"
                      style={{ background: 'linear-gradient(90deg,#F3D77A,#D4AF37)', color: '#1d1a12' }}>
                      <Star size={10} fill="#1d1a12" strokeWidth={0} aria-hidden="true" /> Destacado
                    </span>
                  )}
                </div>
                <div className="px-3 py-2">
                  <p className="text-sm md:text-base font-black leading-tight truncate" style={{ color: '#111' }}>{nombre}</p>
                  <p className="text-xs font-medium truncate flex items-center gap-1 mt-0.5" style={{ color: '#4b5563' }}>
                    {p.zone && <><MapPin size={11} className="shrink-0" aria-hidden="true" /><span className="truncate">{p.zone}</span></>}
                  </p>
                  <p className="text-xs md:text-sm font-black mt-0.5" style={{ color: '#8B6A00' }}>{precioDj(p.hourly_rate)}</p>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
