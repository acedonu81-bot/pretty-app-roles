import { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { marcaPedir } from '@/lib/toqueTemprano';
import { Pasos } from '@/components/portada/PasosPortada';

// Estrella dorada de cinco puntas (SVG, sin figuras): va sobre la X del logo.
export const Estrella = ({ ancho = 14, className = '' }: { ancho?: number; className?: string }) => (
  <svg viewBox="0 0 24 24" width={ancho} height={ancho} aria-hidden className={className}
    style={{ filter: 'drop-shadow(0 0 4px rgba(212,175,55,0.75))' }}>
    <defs>
      <linearGradient id="xp-estrella" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFF3C4" /><stop offset="0.5" stopColor="#F3D774" /><stop offset="1" stopColor="#B8941E" />
      </linearGradient>
    </defs>
    <path fill="url(#xp-estrella)" stroke="#8B6A00" strokeWidth="0.8" strokeLinejoin="round"
      d="M12 1.8l2.95 6.4 7 .78-5.2 4.74 1.45 6.9L12 17.1l-6.2 3.52 1.45-6.9L2.05 8.98l7-.78z" />
  </svg>
);

const CLAVE_CERRADA = 'xp_navidad_franja_cerrada';

const medir = (donde: string) => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'cta_click', { cta: 'navidad', ubicacion: donde });

const FASES = {
  papanoel: {
    antetitulo: 'Navidad y Nochevieja',
    titulo: <>Tu cena de empresa o tu fiesta, <span style={{ color: '#F3D774' }}>con música</span></>,
    texto: 'DJs, disco móvil, camareros y animación para cenas de empresa, fiestas y Nochevieja. Cuéntanos fecha y ciudad y te llegan propuestas.',
  },
  reyes: {
    antetitulo: 'Nochevieja y Reyes',
    titulo: <>Despide el año <span style={{ color: '#F3D774' }}>con buena música</span></>,
    texto: 'DJs y disco móvil para fiestas de Nochevieja y de Reyes en casas, fincas y locales. Cuéntanos fecha y ciudad y te llegan propuestas.',
  },
} as const;

const Botones = ({ onPedir, fase }: { onPedir: () => void; fase: string }) => (
  <div className="mt-4 md:mt-6 flex flex-wrap items-center justify-center gap-2 md:gap-3">
    <button {...marcaPedir('navidad')} onClick={() => { medir(`portada_${fase}_pedir`); onPedir(); }} className="rounded-xl px-3 md:px-6 py-3 text-[13px] sm:text-sm md:text-base font-black transition-transform hover:scale-[1.03]"
      style={{ background: 'linear-gradient(90deg,#F3D774,#D4AF37 55%,#B8941E)', color: '#1a1208', boxShadow: '0 10px 28px rgba(212,175,55,0.35)' }}>
      Pedir presupuesto
    </button>
    <a href="/navidad" onClick={() => medir(`portada_${fase}_especial`)} className="inline-flex items-center gap-1.5 rounded-xl px-3 md:px-4 py-3 text-[13px] sm:text-sm md:text-base font-bold"
      style={{ color: '#F3D774', border: '1px solid rgba(243,215,116,0.45)' }}>
      Ver especial<span className="hidden md:inline"> Navidad</span> <ArrowRight className="w-4 h-4" />
    </a>
  </div>
);

// Pieza grande arriba del titular (elegida 1 dic: verde abeto, estrella grande
// arriba, titular centrado y nieve dorada). Cambia sola a Reyes el 26 dic.
// 23 dic: más baja, sobre todo en el móvil, para que la fila de DJs de debajo se vea al entrar
// (en un iPhone con las barras de Safari quedan unos 660 px de alto).
export const HeroNavidad = ({ onPedir, fase }: { onPedir: () => void; fase: 'papanoel' | 'reyes' }) => {
  const f = FASES[fase];
  const motas = Array.from({ length: 40 }, (_, i) => ({ l: (i * 37) % 100, t: (i * 53) % 100, s: 2 + (i % 4) }));
  return (
    <section aria-label={f.antetitulo} className="relative max-w-[1100px] mx-auto overflow-hidden rounded-[28px] text-center px-4 md:px-6 py-5 md:py-8"
      style={{ background: 'radial-gradient(100% 120% at 50% 0%, #1E4634 0%, #0F2A1E 50%, #07140E 100%)', border: '1px solid rgba(212,175,55,0.6)' }}>
      {motas.map((m, i) => <span key={i} aria-hidden className="absolute rounded-full" style={{ left: `${m.l}%`, top: `${m.t}%`, width: m.s, height: m.s, background: '#F3D774', opacity: 0.25 + (i % 5) / 10 }} />)}
      <div className="relative">
        <Estrella ancho={52} className="mx-auto hidden md:block" />
        <p className="md:mt-3 flex items-center justify-center gap-2 text-[11px] md:text-xs font-extrabold uppercase tracking-[0.2em] md:tracking-[0.3em]" style={{ color: '#E9CF7A' }}>
          <Estrella ancho={18} className="md:hidden" />{f.antetitulo}
        </p>
        <h2 className="mt-2 md:mt-3 text-[min(22px,5.5vw)] md:text-5xl font-black font-display tracking-tight" style={{ color: '#FFF8E7', lineHeight: 1.05 }}>{f.titulo}</h2>
        <div className="hidden md:block mx-auto mt-4 h-px w-40" style={{ background: 'linear-gradient(90deg,transparent,#D4AF37,transparent)' }} />
        <p className="hidden md:block mt-4 max-w-2xl mx-auto text-base font-medium" style={{ color: 'rgba(255,248,231,0.85)' }}>{f.texto}</p>
        <Botones onPedir={onPedir} fase={fase} />
        <Pasos className="mt-[18px] md:mt-8 md:mx-3" />
      </div>
    </section>
  );
};


function leerCerrada() {
  try { return localStorage.getItem(CLAVE_CERRADA) === '1'; } catch { return false; }
}

// Panel (organizadores y profesionales, texto distinto): misma línea que la portada (verde abeto, nieve dorada),
// cerrable, lleva a publicar la oferta.
export const FranjaNavidad = ({ onAccion, esOrganizador }: { onAccion: () => void; esOrganizador: boolean }) => {
  const [cerrada, setCerrada] = useState(leerCerrada);
  if (cerrada) return null;
  const cerrar = () => {
    setCerrada(true);
    try { localStorage.setItem(CLAVE_CERRADA, '1'); } catch { /* sin almacenamiento: vuelve a salir al recargar */ }
  };
  const motas = Array.from({ length: 22 }, (_, i) => ({ l: (i * 41) % 100, t: (i * 29) % 100, s: 1.5 + (i % 3) }));
  return (
    <div className="relative shrink-0 mx-3 md:mx-6 mt-3 overflow-hidden flex flex-wrap items-center gap-3 md:gap-4 rounded-2xl pl-4 md:pl-5 pr-11 py-3"
      style={{ background: 'radial-gradient(120% 160% at 50% 0%, #1E4634 0%, #0F2A1E 55%, #07140E 100%)', border: '1px solid rgba(212,175,55,0.6)' }}>
      {motas.map((m, i) => <span key={i} aria-hidden className="absolute rounded-full" style={{ left: `${m.l}%`, top: `${m.t}%`, width: m.s, height: m.s, background: '#F3D774', opacity: 0.2 + (i % 5) / 10 }} />)}
      <Estrella ancho={30} className="relative shrink-0" />
      <div className="relative leading-snug flex-1 min-w-[200px]">
        <p className="text-sm sm:text-base font-extrabold font-display" style={{ color: '#FFF8E7' }}>Temporada de Navidad, Nochevieja y Reyes</p>
        <p className="text-xs sm:text-sm font-medium mt-0.5" style={{ color: 'rgba(255,248,231,0.8)' }}>{esOrganizador ? 'Publica lo que necesitas y los profesionales de tu zona te escriben.' : 'Es cuando más se contrata: completa tu ficha con fotos, precios y zona para que te encuentren.'}</p>
      </div>
      <button onClick={() => { medir(esOrganizador ? 'panel_publicar' : 'panel_ficha'); onAccion(); }}
        className="relative rounded-lg px-4 py-2 text-xs sm:text-sm font-black"
        style={{ background: 'linear-gradient(90deg,#F3D774,#D4AF37 55%,#B8941E)', color: '#1a1208' }}>
        {esOrganizador ? 'Publicar ahora' : 'Completar ficha'}
      </button>
      <button onClick={cerrar} aria-label="Cerrar" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-white/10">
        <X className="w-4 h-4" style={{ color: '#F3D774' }} />
      </button>
    </div>
  );
};
