import { ArrowRight } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * Colaborador: BarbaFilms (contenido audiovisual deportivo, Madrid). Acuerdo
 * de dic 2026. Va en la ficha de Media (fotografía y vídeo) del directorio, y
 * se anuncia en Novedades como noticia sin anclar (eso se publica desde el
 * panel de comunicados, no vive en el código).
 *
 * Estilo: la base es la de su web (negro #0B0B0C, blanco roto #F2EFEA, rojo
 * REC #E5322D, logo horizontal propio) y le ponemos lo nuestro: el borde fino y la
 * etiqueta "Colaborador de XPEAK" en el oro de XPEAK, y los radios de nuestras
 * tarjetas. La foto va ENTERA (16:9), sin recortar.
 *
 * Igual que Warm Up Academy: el enlace sale en pestaña nueva con utm_source=xpeak
 * para que vean nuestras visitas en su analítica, y cada clic queda como
 * partner_click con el origen. rel="sponsored" porque es un acuerdo.
 */
const NEGRO = '#0B0B0C';
const ROJO = '#E5322D';
const ORO = '#D4AF37';
const GRIS = '#A8A29E';

export function urlBarbaFilms(origen: string) {
  const campana = origen.replace(/[^a-z0-9-]+/gi, '_');
  return `https://barbafilms.com/?utm_source=xpeak&utm_medium=referral&utm_campaign=${campana}`;
}

export function clicBarbaFilms(origen: string) {
  void logEvent('partner_click', location.pathname, `barbafilms:${origen}`);
}

const BarbaFilmsBanner = ({ origen = 'app', className = '' }: {
  /** 'app' (directorio de Media) u otro punto donde se ponga después */
  origen?: string;
  className?: string;
}) => {
  return (
    <a
      href={urlBarbaFilms(origen)}
      target="_blank"
      rel="noopener sponsored"
      onClick={() => clicBarbaFilms(origen)}
      aria-label="Barba Films, foto y vídeo cinematográfico en Madrid. Ver sus trabajos"
      className={`group grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_44%] overflow-hidden rounded-2xl sm:rounded-3xl ${className}`}
      style={{ background: NEGRO, border: `1px solid ${ORO}` }}
    >
      <div className="flex flex-col justify-center gap-3 p-4 sm:p-6">
        <img
          src="/partners/barbafilms-logo.png"
          alt="Barba Films"
          loading="lazy"
          width={1000}
          height={229}
          className="w-full max-w-[340px] h-auto"
        />
        <span className="flex items-center gap-2 text-[0.65rem] font-extrabold uppercase tracking-[0.14em]" style={{ color: ORO }}>
          <span aria-hidden className="w-2 h-2 rounded-full animate-pulse" style={{ background: ROJO }} />
          Colaborador de XPEAK
        </span>
        <p className="text-[0.8rem] sm:text-sm leading-snug" style={{ color: GRIS }}>
          Foto y vídeo cinematográfico para gimnasios, eventos y atletas en Madrid.
        </p>
        <span
          className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-full text-[0.8rem] sm:text-sm font-extrabold transition-transform group-hover:translate-x-1"
          style={{ background: ROJO, color: '#fff' }}
        >
          Ver sus trabajos <ArrowRight size={14} />
        </span>
      </div>
      <div className="flex items-center justify-center px-4 pb-4 sm:p-3 sm:pl-0">
        <img
          src="/partners/barbafilms-trabajo.jpg"
          alt="Fotograma de un vídeo de BarbaFilms en un gimnasio"
          loading="lazy"
          width={900}
          height={506}
          className="w-full h-auto rounded-xl"
        />
      </div>
    </a>
  );
};

export default BarbaFilmsBanner;
