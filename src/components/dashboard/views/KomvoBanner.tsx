/**
 * Banner de colaboración XPEAK × Komvo (1 dic 2026).
 *
 * Sustituye a la tarjeta "Locales para eventos" en Explorar: XPEAK no tiene
 * locales y Komvo (reservas de grupo en Madrid) sí. Komvo aceptó por DM.
 *
 * Va con la tipografía y los colores de Komvo (Poppins, marino #100E2F,
 * lima #E2FF00) para que se lea como colaboración, no como tarjeta nuestra.
 * Poppins se carga SOLO al montar el banner, para no añadir peso al resto
 * de la web.
 *
 * Medición (analítica propia, evento cta_click):
 *   - `komvo_banner visto origen=${origen}`  → una vez por sesión, al verse al 50 %
 *   - `komvo_banner clic origen=${origen}`   → cada clic en el banner
 * El enlace lleva utm_source=xpeak para que Komvo lo vea en sus estadísticas.
 */
import { useEffect, useRef } from 'react';
import { logEvent } from '@/lib/track';

const komvoUrl = (origen: string) =>
  `https://www.komvoapp.com/madrid?utm_source=xpeak&utm_medium=banner&utm_campaign=colaboracion_${origen}`;

/**
 * origen: 'explorar' o 'blog'. Va en la utm_campaign y en el detalle del
 * evento, así se separan los clics del panel de los de cada artículo.
 * compacto: versión baja para el panel del organizador (7 dic 2026).
 * trasSolicitud: tarjeta estrecha para quien acaba de pedir un profesional en
 * Madrid (26 dic 2026). Va dentro de columnas de unos 310-400 px también en
 * escritorio, así que no usa tamaños `sm:`.
 */
const KomvoBanner = ({ origen = 'explorar', className = '', compacto = false, trasSolicitud = false }: { origen?: string; className?: string; compacto?: boolean; trasSolicitud?: boolean }) => {
  // En el prerender (Node) no hay `location`: leerlo aquí tiraba el render
  // y los artículos con el banner salían sin texto en el HTML estático.
  const ruta = typeof window === 'undefined' ? '' : window.location.pathname;
  const VISTO_KEY = `xpeak_komvo_banner_visto_${origen}_${ruta}`;
  const ref = useRef<HTMLAnchorElement>(null);

  // Poppins solo cuando hace falta.
  useEffect(() => {
    const id = 'font-poppins-komvo';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap';
    document.head.appendChild(link);
  }, []);

  // Impresión: una por sesión, cuando al menos medio banner está en pantalla.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    try {
      if (sessionStorage.getItem(VISTO_KEY)) return;
    } catch { /* sin sessionStorage: se mide igual */ }
    const obs = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          try { sessionStorage.setItem(VISTO_KEY, '1'); } catch { /* nada */ }
          void logEvent('cta_click', location.pathname, `komvo_banner visto origen=${origen}`);
          obs.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const poppins = { fontFamily: "'Poppins', 'Inter', sans-serif" };

  return (
    <a
      ref={ref}
      href={komvoUrl(origen)}
      target="_blank"
      rel="noopener"
      onClick={() => void logEvent('cta_click', location.pathname, `komvo_banner clic origen=${origen}`)}
      aria-label={trasSolicitud ? '¿Ya tienes local? Mira locales para grupos en Madrid con Komvo, colaborador de XPEAK (se abre en otra pestaña)' : '¿Te falta el local para cerrar la fiesta? Reserva local con Komvo, colaborador de XPEAK'}
      className={`group col-span-full relative flex ${compacto || trasSolicitud ? 'items-center' : 'min-h-[330px] sm:min-h-[230px] items-end'} overflow-hidden rounded-[20px] text-white transition-all duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E2FF00] focus-visible:ring-offset-2 ${className}`}
      style={{ ...poppins, boxShadow: '0 1px 2px rgba(0,0,0,0.06), 0 12px 32px rgba(16,14,47,0.18)' }}
    >
      <img
        src="/images/pexels/roles/local_eventos.jpg"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {/* Degradado: de abajo arriba en móvil, de izquierda a derecha en escritorio. */}
      <div
        className="absolute inset-0 sm:hidden"
        style={{ background: 'linear-gradient(0deg, rgba(16,14,47,0.97) 0%, rgba(16,14,47,0.85) 50%, rgba(16,14,47,0.15) 100%)' }}
      />
      <div
        className="absolute inset-0 hidden sm:block"
        style={{ background: 'linear-gradient(90deg, rgba(16,14,47,0.95) 0%, rgba(16,14,47,0.78) 45%, rgba(16,14,47,0.15) 100%)' }}
      />

      {trasSolicitud && <div className="absolute inset-0" style={{ background: 'rgba(16,14,47,0.5)' }} />}
      {trasSolicitud ? (
        <div className="relative z-10 w-full p-4 text-left">
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-white px-2.5 py-1">
            <span className="text-[12px] font-extrabold tracking-wider text-[#0a0908]" style={{ fontFamily: "'Syne', sans-serif" }}>XPEAK</span>
            <span className="text-[12px] font-semibold text-[#100E2F]">×</span>
            <img src="/images/colaboraciones/komvo-logo.webp" alt="Komvo" className="h-[12px] w-auto" />
          </div>
          <p style={poppins} className="text-[18px] font-extrabold leading-[1.2] tracking-[-0.02em]">
            ¿Ya tienes <span className="rounded bg-[#E2FF00] px-1.5 text-[#100E2F]">local</span>?
          </p>
          <p className="mt-2 text-[13px] leading-snug text-white/90">Si te falta, Komvo tiene locales para grupos en Madrid.</p>
          <span className="mt-3 inline-block whitespace-nowrap rounded-full bg-[#E2FF00] px-4 py-2.5 text-[13px] font-bold text-[#100E2F]">
            Ver locales →
          </span>
        </div>
      ) : compacto ? (
        <div className="relative z-10 flex w-full items-center justify-between gap-3 px-4 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white px-2.5 py-1">
              <span className="text-[12px] font-extrabold tracking-wider text-[#0a0908]" style={{ fontFamily: "'Syne', sans-serif" }}>XPEAK</span>
              <span className="text-[12px] font-semibold text-[#100E2F]">×</span>
              <img src="/images/colaboraciones/komvo-logo.webp" alt="Komvo" className="h-[12px] w-auto" />
            </div>
            <h2 style={poppins} className="text-[17px] sm:text-[22px] font-extrabold leading-[1.15] tracking-[-0.02em]">
              ¿Te falta <span className="rounded bg-[#E2FF00] px-1.5 text-[#100E2F]">el local</span>?
            </h2>
            <p className="mt-1 text-[12px] sm:text-[14px] leading-snug text-white/85">Locales para grupos en Madrid</p>
          </div>
          <span className="flex-shrink-0 whitespace-nowrap rounded-full bg-[#E2FF00] px-4 py-3 sm:px-6 text-[13px] sm:text-[15px] font-bold text-[#100E2F] transition-transform duration-300 group-hover:scale-105">
            Reservar <span className="hidden sm:inline">local </span>→
          </span>
        </div>
      ) : (<>
      {/* Sello XPEAK × komvo */}
      <div className="absolute left-4 top-4 sm:left-10 sm:top-6 z-10 flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-3.5 pr-4">
        <span className="font-display text-[13px] font-extrabold tracking-wider text-[#0a0908]" style={{ fontFamily: "'Syne', sans-serif" }}>XPEAK</span>
        <span className="text-[13px] font-semibold text-[#100E2F]">×</span>
        <img src="/images/colaboraciones/komvo-logo.webp" alt="Komvo" className="h-[15px] w-auto" />
      </div>

      <div className="relative z-10 flex w-full flex-col items-stretch gap-5 p-5 pt-20 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:px-10 sm:pb-8 sm:pt-20">
        <div>
          <h2 style={poppins} className="max-w-[640px] text-[25px] sm:text-[36px] font-extrabold leading-[1.1] tracking-[-0.02em]">
            ¿Te falta{' '}
            <span className="rounded-md bg-[#E2FF00] px-2 text-[#100E2F] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">el local</span>{' '}
            para cerrar la fiesta?
          </h2>
          <p className="mt-2.5 text-[13px] sm:text-[15px] text-white/85">
            Aquí lo tienes todo. Locales para grupos en Madrid, reservados con Komvo.
          </p>
        </div>
        <span
          className="inline-flex flex-shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#E2FF00] px-6 py-3.5 text-[15px] font-bold text-[#100E2F] transition-transform duration-300 group-hover:scale-105"
          style={{ boxShadow: '0 6px 20px rgba(226,255,0,0.25)' }}
        >
          Reservar local →
        </span>
      </div>
      </>)}
    </a>
  );
};

export default KomvoBanner;
