// "¿No es tu zona? Pregunta igual." (10 dic 2026). Sale al final de los artículos
// del blog (desde FooterPublic) y en las páginas por ciudad, donde sustituye a
// CtaProfesional. Sin cifras: casi nadie ha rellenado aún sus condiciones de
// desplazamiento, así que solo se dice que hay artistas que se desplazan.
import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Subrayado } from '@/components/CumpleVivo';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import { rolDeOficio } from '@/components/CtaProfesional';
import { logEvent } from '@/lib/track';
import { marcaPedir, atenderToquesTempranos } from '@/lib/toqueTemprano';

export const esArticuloDeBlog = (ruta: string) => /^\/blog\/[^/]+/.test(ruta);

const CSS = `
@keyframes bd-viaje { 0% { left: 0 } 50% { left: calc(100% - 18px) } 100% { left: 0 } }
@keyframes bd-bote { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
.bd-punto { animation: bd-viaje 5s ease-in-out infinite }
.bd-bote { animation: bd-bote 1.1s ease-in-out infinite }
.bd-boton { transition: transform .15s } .bd-boton:hover { transform: scale(1.05) rotate(-1deg) }
@media (prefers-reduced-motion: reduce) { .bd-punto, .bd-bote { animation: none } }`;

const titular = { fontFamily: 'Syne, Inter, sans-serif' };
const boton = 'bd-boton inline-flex items-center gap-2 mt-4 px-5 py-3 rounded-xl font-black text-sm';

export default function BloqueDesplazan({ slug, ciudad }: { slug?: string; ciudad?: string }) {
  const [pedir, setPedir] = useState(false);
  const rol = slug ? rolDeOficio(slug) : '';
  const caja = useRef<HTMLElement>(null);
  // El subrayado se dibuja cuando el bloque entra en pantalla, no al cargar la página.
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    if (!caja.current || typeof IntersectionObserver === 'undefined') { setVisto(true); return; }
    const ojo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); ojo.disconnect(); } }, { threshold: .35 });
    ojo.observe(caja.current);
    return () => ojo.disconnect();
  }, []);
  const medir = (quien: string) => void logEvent('cta_click', window.location.pathname, quien);
  useEffect(() => atenderToquesTempranos(() => {
    void logEvent('cta_click', window.location.pathname, 'desplazan_cliente');
    setPedir(true);
  }, sitio => sitio === 'desplazan'), []);

  return (
    <section ref={caja} className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 text-left">
      <style>{CSS}</style>
      {/* El viaje: un punto que va y viene entre dos sitios */}
      <div aria-hidden="true" className="relative h-8 mb-3 mx-1">
        <div className="absolute inset-x-0 top-1/2 border-t-[3px] border-dashed" style={{ borderColor: '#FF4F81' }} />
        <span className="bd-punto absolute top-[7px] w-[18px] h-[18px] rounded-full border-[3px] border-white" style={{ background: '#2563EB' }}>
          <span className="bd-bote block w-full h-full rounded-full" style={{ background: '#2563EB' }} />
        </span>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 sm:p-6" style={{ background: '#FFD84D', color: '#111' }}>
          <h2 className="text-xl sm:text-2xl font-black leading-snug" style={titular}>
            ¿No es tu zona? {visto ? <Subrayado>Pregunta igual</Subrayado> : 'Pregunta igual'}
          </h2>
          <p className="text-sm sm:text-base mt-3 leading-relaxed">Hay artistas que se desplazan. Di dónde y cuándo es, y te contestan los que puedan ir.</p>
          <button type="button" {...marcaPedir('desplazan')} onClick={() => { medir('desplazan_cliente'); setPedir(true); }} className={boton} style={{ background: '#111', color: '#fff' }}>
            Pedir presupuesto <ArrowRight size={14} />
          </button>
        </div>
        <div className="rounded-2xl p-5 sm:p-6 text-white" style={{ background: 'linear-gradient(150deg,#2563EB,#7C3AED)' }}>
          <h2 className="text-xl sm:text-2xl font-black leading-snug" style={{ ...titular, color: '#fff' }}>
            ¿Eres artista y te interesa trabajar {ciudad ? `en ${ciudad}` : 'aquí'}?
          </h2>
          <p className="text-sm sm:text-base mt-3 leading-relaxed" style={{ color: '#fff' }}>Aunque vivas en otro sitio, crea tu perfil y di que te desplazas.</p>
          <a href={`/auth?mode=register${rol ? `&role=${rol}` : ''}`}
            // En ciudad se mantiene la etiqueta de CtaProfesional para no cortar su medición.
            onClick={() => medir(ciudad ? `pro_ciudad rol=${rol || 'ninguno'}` : 'desplazan_artista')}
            className={boton} style={{ background: '#fff', color: '#1D4ED8' }}>
            Crear mi perfil <ArrowRight size={14} />
          </a>
        </div>
      </div>
      {pedir && <ParticularRequestModal onClose={() => setPedir(false)} inicial={{ location: ciudad }} />}
    </section>
  );
}
