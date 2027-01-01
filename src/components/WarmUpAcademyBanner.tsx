import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * Escuela colaboradora: Warm Up Academy (Torrejón, Madrid). Intercambio de
 * enlaces pactado en oct 2026.
 *
 * Dónde va:
 * - Directorio de DJs dentro de la app (origen "app"): ahí lo ven los DJs,
 *   que son su público. /dashboard está en Disallow de robots.txt, así que
 *   esos enlaces NO cuentan para Google.
 * - /contratar-dj (origen "publica"): enlaces indexables y sin nofollow. El
 *   del logo va a su portada: es el que cumple el trato.
 * - Artículos de DJ del blog (origen "blog:<slug>", variante "tira"): versión
 *   pequeña con rel="sponsored", porque se repite en varios artículos.
 *
 * 1 ene 2027: el anterior («Mejora tu técnica», a la portada) tuvo 5 clics en
 * dos meses. Ahora enseña una oferta concreta, la cabina por horas, y dos
 * enlaces a los cursos. Precio y equipo salen de su web (1 ene 2027): si los
 * cambian, se cambian aquí, en CABINA.
 *
 * Todos los enlaces llevan utm_source=xpeak, y cada clic queda como
 * partner_click con el origen y el destino («warmup:app cabina»).
 */
const MENTA = '#B9D8D2';
const FONDO = '#10141A';
const TEXTO = '#21332F';

const CABINA = { precio: '35\u00a0€', equipo: 'cuatro CDJ\u20113000 y una DJM\u2011A9' };

const DESTINOS = {
  escuela: '',
  cabina: 'producto/alquiler-cabina-dj-madrid/',
  cero: 'producto/dj-masterplan-desde-0-madrid/',
  avanzado: 'producto/dj-masterplan-avanzado-madrid/',
} as const;
type Destino = keyof typeof DESTINOS;

export function urlWarmUp(origen: string, destino: Destino = 'escuela') {
  const campana = origen.replace(/[^a-z0-9-]+/gi, '_');
  return `https://warmup-academy.com/${DESTINOS[destino]}?utm_source=xpeak&utm_medium=referral&utm_campaign=${campana}&utm_content=${destino}`;
}

/** El panel de clics corta por «:», así que el destino va detrás de un espacio. */
export function clicWarmUp(origen: string, destino: Destino = 'escuela') {
  void logEvent('partner_click', location.pathname, `warmup:${origen} ${destino}`);
}

let fuenteCargada = false;
function cargarAntonio() {
  if (fuenteCargada || typeof document === 'undefined') return;
  fuenteCargada = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Antonio:wght@700&display=swap';
  document.head.appendChild(link);
}

const LETRA = 'Antonio, Syne, sans-serif';

/** Su logo es blanco y menta: solo se lee sobre oscuro, por eso va en una placa. */
const Logo = () => (
  <span className="inline-flex flex-shrink-0 self-start items-center rounded-[10px] px-3 py-2 sm:self-center" style={{ background: FONDO }}>
    <img
      src="/partners/warmup-academy-logo.png"
      alt="Warm Up Academy, escuela de DJ y producción musical en Madrid"
      loading="lazy"
      width={80}
      height={20}
      className="h-5 w-auto"
    />
  </span>
);

const WarmUpAcademyBanner = ({ origen, variante = 'grande', paraDJs = false, className = '' }: {
  /** 'app', 'publica' o 'blog:<slug>' */
  origen: string;
  /** 'tira' = versión pequeña para los artículos del blog */
  variante?: 'grande' | 'tira';
  /** Artículos leídos por DJs: el texto les habla a ellos, no a quien contrata. */
  paraDJs?: boolean;
  className?: string;
}) => {
  useEffect(cargarAntonio, []);

  if (variante === 'tira') {
    return (
      <a
        href={urlWarmUp(origen)}
        target="_blank"
        rel="noopener sponsored"
        onClick={() => clicWarmUp(origen)}
        className={`group relative flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 overflow-hidden rounded-2xl p-4 sm:px-6 sm:py-5 ${className}`}
        style={{ background: MENTA, color: FONDO }}
      >
        <Logo />
        <span className="relative flex-1 min-w-0">
          <span className="block text-[0.8rem] mb-0.5" style={{ color: TEXTO }}>
            Escuela colaboradora de XPEAK
          </span>
          <span className="block text-sm sm:text-[0.95rem] font-semibold leading-snug">
            {paraDJs
              ? 'Mejora tu técnica: cursos de DJ y producción en Madrid, con profesionales en activo.'
              : 'Mejora tu técnica: escuela de DJ y producción musical en Madrid, con profesionales en activo.'}
          </span>
        </span>
        <span
          className="relative self-start sm:self-center flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-extrabold transition-transform group-hover:translate-x-1"
          style={{ background: FONDO, color: '#fff' }}
        >
          {paraDJs ? 'Ver cursos' : 'Conocer la escuela'} <ArrowRight size={14} />
        </span>
      </a>
    );
  }

  const enlace = (destino: Destino) => ({
    href: urlWarmUp(origen, destino),
    target: '_blank',
    rel: 'noopener',
    onClick: () => clicWarmUp(origen, destino),
  });
  const foco = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-blue-600';

  return (
    <section
      aria-label="Warm Up Academy, escuela colaboradora"
      className={`group grid overflow-hidden rounded-2xl sm:rounded-3xl md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] ${className}`}
      style={{ background: MENTA, color: FONDO }}
    >
      <div className="relative h-24 overflow-hidden md:order-2 md:h-auto">
        <img
          src="/partners/warmup-academy-cabina.jpg"
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-[28%_50%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
        <span
          className="absolute bottom-3 right-3.5 rounded-xl bg-white px-3.5 pb-2 pt-1.5 text-[1.6rem] font-bold leading-tight"
          style={{ fontFamily: LETRA }}
        >
          {CABINA.precio} <small className="text-[0.8rem] font-medium" style={{ fontFamily: 'Inter, sans-serif' }}>la hora</small>
        </span>
      </div>

      <div className="flex flex-col items-start gap-2.5 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
        <div className="flex items-center gap-2.5">
          <a {...enlace('escuela')} className={`flex-shrink-0 rounded-[10px] ${foco}`}><Logo /></a>
          <span className="text-[0.8rem] leading-tight" style={{ color: TEXTO }}>Escuela colaboradora de XPEAK</span>
        </div>
        <p className="text-[1.7rem] font-bold leading-[1.1] sm:text-[1.9rem]" style={{ fontFamily: LETRA, textWrap: 'balance' }}>
          Pincha una hora con {CABINA.equipo}
        </p>
        <p className="text-[0.95rem]" style={{ color: TEXTO }}>Toda la cabina para ti, en Torrejón.</p>
        <a
          {...enlace('cabina')}
          className={`inline-flex min-h-[46px] items-center rounded-full px-5 text-[0.95rem] font-bold transition-opacity hover:opacity-85 ${foco}`}
          style={{ background: FONDO, color: '#fff' }}
        >
          Reservar la cabina
        </a>
        <div className="flex flex-wrap items-center gap-x-3.5 text-sm" style={{ color: TEXTO }}>
          Y cursos de DJ:
          <a {...enlace('cero')} className={`inline-flex min-h-[44px] items-center font-bold underline underline-offset-[3px] ${foco}`} style={{ color: FONDO }}>Desde cero</a>
          <a {...enlace('avanzado')} className={`inline-flex min-h-[44px] items-center font-bold underline underline-offset-[3px] ${foco}`} style={{ color: FONDO }}>Avanzado</a>
        </div>
      </div>
    </section>
  );
};

export default WarmUpAcademyBanner;
