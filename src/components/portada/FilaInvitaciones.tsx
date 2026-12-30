import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EN_LISTA } from '@/invitaciones/plantillas';
import { guardarBorrador, leerBorrador } from '@/invitaciones/borrador';
import { seCobra } from '@/invitaciones/cobro';
import type { IdPlantilla } from '@/invitaciones/reglas';
import { logEvent } from '@/lib/track';

const medir = (detalle: string) => void logEvent('cta_click', '/', detalle);

/**
 * Las invitaciones, a la vista en la portada (Daniel, 30 dic 2026): antes solo se ofrecían
 * después de pedir un profesional. Se toca un diseño y se empieza con ese.
 * Miniaturas (scripts/invitaciones-miniaturas.mjs): pintar los diseños de verdad costaba 780 KB por visita.
 * Se monta solo con invitacionesAnunciadas(): en las apps no sale.
 */
export default function FilaInvitaciones() {
  const ref = useRef<HTMLElement>(null);

  // Cuántos llegan a verla, para comparar con los toques.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const vista = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      medir('portada_inv_vista');
      vista.disconnect();
    }, { threshold: 0.5 });
    // Xpeaky se aparta (index.css) mientras la fila pasa por su esquina, como en la de DJs.
    const html = document.documentElement;
    const esquina = new IntersectionObserver(([e]) => { html.toggleAttribute('data-fila-inv', e.isIntersecting); }, { rootMargin: '-84% 0px 0px 0px' });
    vista.observe(el);
    esquina.observe(el);
    return () => { vista.disconnect(); esquina.disconnect(); html.removeAttribute('data-fila-inv'); };
  }, []);

  const empezar = (plantilla: IdPlantilla) => {
    guardarBorrador({ ...leerBorrador(), plantilla });
    medir(`portada_inv diseno=${plantilla}`);
  };

  return (
    <section ref={ref} aria-labelledby="inv-portada" className="max-w-[1200px] mx-auto text-left">
      <div className="flex items-end justify-between gap-3 mb-1 px-5 md:px-8">
        <h2 id="inv-portada" className="text-[17px] whitespace-nowrap md:text-3xl font-black tracking-tight" style={{ color: '#fff', textShadow: '0 2px 14px rgba(0,0,0,0.6)' }}>
          Invita a tu gente
        </h2>
        <Link to="/invitaciones" onClick={() => medir('portada_inv_todas')}
          className="inline-flex items-center gap-1 py-2 text-sm font-bold whitespace-nowrap" style={{ color: '#F3D77A' }}>
          Ver todas <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <p className="px-5 md:px-8 mb-3 text-[13px] md:text-base font-medium" style={{ color: 'rgba(255,255,255,0.88)', textShadow: '0 1px 8px rgba(0,0,0,0.7)' }}>
        Elige tu invitación{seCobra() ? '' : ' gratis'}, mándala por WhatsApp y mira quién viene.
      </p>
      <ul className="flex gap-3 md:gap-4 overflow-x-auto snap-x px-5 md:px-8 scroll-px-5 md:scroll-px-8 pt-1 pb-4" style={{ scrollbarWidth: 'none' }}>
        {EN_LISTA.map(p => (
          <li key={p.id} className="shrink-0 w-[92px] md:w-[136px] snap-start">
            <Link to="/invitaciones/crear" onClick={() => empezar(p.id)} aria-label={`Hacer la invitación con el diseño ${p.nombre}`}
              className="block overflow-hidden rounded-xl transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98]" style={{ boxShadow: '0 6px 18px rgba(0,0,0,0.45)' }}>
              <img src={`/images/invitaciones/mini/${p.id}.webp`} alt="" width={280} height={511} loading="lazy" decoding="async" className="block w-full h-auto" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
