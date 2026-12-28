import type { ReactNode } from 'react';
import { BadgeCheck, MapPin, Trophy } from 'lucide-react';
import BotonCamara from '@/components/BotonCamara';
import Medalla from '@/components/Medalla';
import { fotoOptimizada } from '@/lib/imagen';
import DirectoPlayer from '@/components/directo/DirectoPlayer';
import PildoraDirecto from '@/components/directo/PildoraDirecto';

// Cabecera de artista del perfil de DJ, al estilo Hearthis (1 nov 2026):
// banner en tarjeta redondeada con el avatar, el nombre, la ciudad y los
// botones encima. Solo para DJs; el resto de roles mantiene su portada.
// Banner: el que suba el DJ; si no, la portada de su primer set o su foto.
// El velo es marrón dorado y no negro (sin fondos negros en páginas públicas).
const CabeceraArtistaDJ = ({ nombre, foto, banner, zona, estilos, verificado, acciones, onCambiarBanner, onCambiarFoto, subiendo = null, podio = null, premio = null, directo = null, fotoPrevia = null, titulo: Titulo = 'h1' }: {
  nombre: string;
  foto: string | null;
  /** Imagen del banner ya elegida (banner del DJ, portada o foto), o null. */
  banner: string | null;
  zona: string | null;
  estilos: string[];
  verificado: boolean;
  /** Seguir y compartir. */
  acciones: ReactNode;
  /** Solo si quien mira es el propio DJ: cámaras para cambiar banner y foto. */
  onCambiarBanner?: (f: File) => void;
  onCambiarFoto?: (f: File) => void;
  subiendo?: 'banner' | 'foto' | null;
  /** Mejor puesto de uno de sus sets en el podio de los más escuchados. */
  podio?: 1 | 2 | 3 | null;
  /** Premio ganado en un concurso de XPEAK (sello permanente en la ficha). */
  premio?: string | null;
  /** Si el DJ está en directo: el vídeo sale dentro de la cabecera, no como enlace. */
  directo?: { url: string; titulo: string; userId?: string | null } | null;
  /** Foto de la tarjeta de la que se viene: se ve debajo mientras carga la buena. */
  fotoPrevia?: string | null;
  /** h2 cuando la cabecera va dentro de otra página que ya tiene su h1 (portada). */
  titulo?: 'h1' | 'h2';
}) => {
  const tieneFoto = !!foto && foto.trim().length > 5;
  const inicial = (nombre || 'X').trim().charAt(0).toUpperCase();
  // Si el banner es la propia foto, se desenfoca un poco: una foto de
  // retrato estirada a lo ancho se ve pixelada y repite la cara del avatar.
  const bannerEsFoto = !!banner && banner === foto;

  return (
    <header className="max-w-6xl mx-auto px-3 sm:px-5 pt-3 sm:pt-5">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl min-h-[14rem] sm:min-h-[14.5rem] flex flex-col justify-end"
        style={{ background: 'linear-gradient(120deg,#E3B54F 0%,#B8941E 55%,#8B6A00 100%)' }}>
        {banner && (
          // Desenfocada no se nota el tamaño: se reutiliza la de 400 del avatar, que ya viene
          // en el HTML (scripts/cabecera-ficha.mjs), y no se baja otra de 1600.
          <img src={fotoOptimizada(banner, bannerEsFoto ? 400 : 1600)} alt="" aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover ${bannerEsFoto ? 'scale-110' : ''}`}
            style={bannerEsFoto ? { filter: 'blur(10px) saturate(1.1)' } : undefined} />
        )}
        {onCambiarBanner && (
          <BotonCamara etiqueta="Cambiar el fondo del banner" onArchivo={onCambiarBanner} subiendo={subiendo === 'banner'} className="top-3 right-3 sm:top-4 sm:right-4" />
        )}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(90deg, rgba(46,32,6,0.78) 0%, rgba(46,32,6,0.45) 45%, rgba(46,32,6,0.12) 100%), linear-gradient(0deg, rgba(46,32,6,0.55) 0%, rgba(46,32,6,0) 55%)',
        }} />

        {directo && (
          <div className="relative w-full px-3 sm:px-6 pt-3 sm:pt-6" aria-label={`${nombre} está en directo`}>
            <div className="flex items-center gap-2 mb-2"><PildoraDirecto texto="En directo ahora" /><span className="text-sm font-bold truncate" style={{ color: '#fff' }}>{directo.titulo}</span></div>
            <div className="mx-auto w-full max-w-3xl">
              <DirectoPlayer url={directo.url} titulo={directo.titulo} userId={directo.userId} origen="cabecera_dj" autoCargar />
            </div>
          </div>
        )}
        <div className="relative w-full flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-5 sm:p-6">
          <div className="relative flex-shrink-0 self-start sm:self-auto">
          {tieneFoto ? (
            <img src={fotoOptimizada(foto, 400)} alt={nombre} data-viaje="foto" loading="eager" {...{ fetchpriority: 'high' }}
              className="w-24 h-24 sm:w-36 sm:h-36 rounded-full object-cover flex-shrink-0"
              style={{ border: '4px solid rgba(255,255,255,0.95)', boxShadow: '0 10px 30px rgba(46,32,6,0.45)', objectPosition: '50% 20%', ...(fotoPrevia ? { backgroundImage: `url("${fotoPrevia}")`, backgroundSize: 'cover', backgroundPosition: '50% 20%' } : {}) }} />
          ) : (
            <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full flex items-center justify-center flex-shrink-0 text-5xl font-black"
              style={{ border: '4px solid rgba(255,255,255,0.95)', background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#fff' }}>
              {inicial}
            </div>
          )}
          {onCambiarFoto && (
            <BotonCamara etiqueta="Cambiar la foto de perfil" onArchivo={onCambiarFoto} subiendo={subiendo === 'foto'} className="bottom-0 right-0 sm:bottom-2 sm:right-2" />
          )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Titulo data-viaje="nombre" className="font-black tracking-tight break-words" style={{ fontSize: 'clamp(1.9rem, 5vw, 2.75rem)', lineHeight: 1.02, color: '#fff', letterSpacing: '-0.02em', textShadow: '0 2px 18px rgba(46,32,6,0.5)' }}>
                {nombre}
              </Titulo>
              {verificado && (
                <span className="inline-flex items-center justify-center rounded-full" style={{ background: '#059669', width: 30, height: 30 }}>
                  <BadgeCheck size={20} color="#fff" aria-label="Verificado por XPEAK" />
                </span>
              )}
            </div>
            <p className="text-sm sm:text-base font-semibold mt-1.5 flex items-center gap-1.5 flex-wrap" style={{ color: 'rgba(255,255,255,0.9)' }}>
              <span style={{ color: '#F3D77A' }}>DJ</span>
              {zona && (<><span aria-hidden="true">·</span><MapPin size={15} />{zona}</>)}
              {estilos.length > 0 && (<><span aria-hidden="true">·</span>{estilos.slice(0, 3).join(', ')}</>)}
            </p>
            {premio && (
              <p className="inline-flex items-center gap-2 mt-3 mr-2 pl-2 pr-3 py-1 rounded-full text-sm font-black"
                style={{ background: 'linear-gradient(180deg,#F3D77A 0%,#D4AF37 100%)', color: '#3a2a05', boxShadow: '0 6px 16px -6px rgba(120,90,0,0.6)' }}>
                <Trophy size={16} strokeWidth={2.5} aria-hidden="true" />
                {premio}
              </p>
            )}
            {podio && (
              <p className="inline-flex items-center gap-2 mt-3 pl-1 pr-3 py-1 rounded-full text-sm font-black"
                style={{ background: 'rgba(255,255,255,0.92)', color: '#7A5A0E' }}>
                <Medalla puesto={podio} tam={22} />
                Nº{podio} de los sets más escuchados
              </p>
            )}
            <div className="flex items-center gap-2 mt-3 flex-wrap">{acciones}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default CabeceraArtistaDJ;
