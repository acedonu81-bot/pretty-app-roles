// Laterales de la portada (28 dic 2026, opción C elegida por Daniel): lo que flota a los lados
// para que en escritorio no queden vacíos. Es solo adorno: aria-hidden y no se puede pulsar.
import type { ReactNode } from 'react';
import { BadgeCheck, Bell, Camera, Heart, Megaphone, MessageCircle, Music, PartyPopper, Quote, Scissors, Search, Star, type LucideIcon } from 'lucide-react';

// El ancho del lateral es lo que deja libre la columna central, así nada se mete debajo de ella.
// desde: con la columna de 1.136 px (categorías, reseñas, novedades) no hay sitio hasta 1.440 px.
export const Lateral = ({ lado, columna, desde = 'xl', children }: { lado: 'izq' | 'der'; columna: number; desde?: 'xl' | '1440'; children: ReactNode }) => (
  <div aria-hidden="true"
    className={`pointer-events-none hidden absolute inset-y-0 flex-col items-center ${desde === 'xl' ? 'xl:flex justify-center gap-10' : 'min-[1440px]:flex justify-evenly'} ${lado === 'izq' ? 'left-0' : 'right-0'}`}
    style={{ width: `calc(50% - ${columna / 2}px)` }}>
    {children}
  </div>
);

export const Foto = ({ src, ancho, alto, giro, retraso = 0 }: { src: string; ancho: number; alto: number; giro: number; retraso?: number }) => (
  <div style={{ width: ancho, height: alto, maxWidth: '82%', transform: `rotate(${giro}deg)` }}>
    <img src={src} alt="" width={ancho} height={alto} loading="lazy" decoding="async" className="lateral-flota w-full h-full object-cover rounded-3xl"
      style={{ border: '6px solid #fff', boxShadow: '0 24px 50px -20px rgba(60,40,0,0.5)', animationDelay: `${retraso}s` }} />
  </div>
);

/* ── Piezas pequeñas para las secciones anchas; crecen cuando la pantalla da para más ── */
const ANCHA = 1136;

const FotoMini = ({ src, giro, dx = 0, retraso = 0 }: { src: string; giro: number; dx?: number; retraso?: number }) => (
  <div className="w-[122px] h-[152px] min-[1700px]:w-[200px] min-[1700px]:h-[250px]" style={{ transform: `translateX(${dx}%) rotate(${giro}deg)` }}>
    <img src={src} alt="" width={200} height={250} loading="lazy" decoding="async" className="lateral-flota w-full h-full object-cover rounded-3xl"
      style={{ border: '5px solid #fff', boxShadow: '0 22px 44px -18px rgba(60,40,0,0.5)', animationDelay: `${retraso}s` }} />
  </div>
);

const Icono = ({ I, color, giro, dx = 0, retraso = 0 }: { I: LucideIcon; color: string; giro: number; dx?: number; retraso?: number }) => (
  <div className="w-[76px] h-[76px] min-[1700px]:w-[104px] min-[1700px]:h-[104px]" style={{ transform: `translateX(${dx}%) rotate(${giro}deg)` }}>
    <div className="lateral-flota w-full h-full rounded-3xl grid place-items-center" style={{ background: `linear-gradient(145deg,#fff 20%,${color}2e)`, border: `1.5px solid ${color}59`, color, boxShadow: `0 18px 34px -16px ${color}8c`, animationDelay: `${retraso}s` }}>
      <I className="w-8 h-8 min-[1700px]:w-11 min-[1700px]:h-11" strokeWidth={1.9} />
    </div>
  </div>
);

// Mismo dibujo que las tarjetas de reseñas: borde negro y sombra dorada.
const Sello = ({ I, titulo, texto, giro, retraso = 0 }: { I: LucideIcon; titulo: string; texto: string; giro: number; retraso?: number }) => (
  <div className="w-[134px] min-[1700px]:w-[210px]" style={{ transform: `rotate(${giro}deg)` }}>
    <div className="lateral-flota rounded-2xl p-3 min-[1700px]:p-5 text-center" style={{ background: '#fff', border: '2px solid #111', boxShadow: '5px 5px 0 0 #D4AF37', animationDelay: `${retraso}s` }}>
      <I className="mx-auto w-6 h-6 min-[1700px]:w-8 min-[1700px]:h-8" style={{ color: '#8B6A00' }} />
      <p className="mt-1.5 text-[13px] min-[1700px]:text-base font-black leading-tight" style={{ color: '#111' }}>{titulo}</p>
      <p className="mt-1 text-[11px] min-[1700px]:text-sm leading-snug" style={{ color: '#4b5563' }}>{texto}</p>
    </div>
  </div>
);

export const LateralesCategorias = () => (
  <>
    <Lateral lado="izq" columna={ANCHA} desde="1440">
      <Icono I={Music} color="#B8860B" giro={-8} dx={14} />
      <FotoMini src="/images/portada/bateria.jpg" giro={-6} retraso={-2} />
      <Icono I={Scissors} color="#DB2777" giro={7} dx={-12} retraso={-3.5} />
    </Lateral>
    <Lateral lado="der" columna={ANCHA} desde="1440">
      <Icono I={PartyPopper} color="#EA580C" giro={8} dx={-14} retraso={-1} />
      <FotoMini src="/images/portada/brindis.jpg" giro={6} retraso={-3} />
      <Icono I={Camera} color="#2563EB" giro={-7} dx={12} retraso={-4.5} />
    </Lateral>
  </>
);

export const LateralesResenas = () => (
  <>
    <Lateral lado="izq" columna={ANCHA} desde="1440">
      <Icono I={Quote} color="#B8860B" giro={-8} dx={10} />
      <Sello I={BadgeCheck} titulo="Trabajo cerrado" texto="Solo entonces se puede valorar" giro={-4} retraso={-2} />
    </Lateral>
    <Lateral lado="der" columna={ANCHA} desde="1440">
      <Icono I={Star} color="#B8860B" giro={8} dx={-10} retraso={-1.5} />
      <Sello I={Search} titulo="Revisada" texto="El equipo la lee antes de publicarla" giro={4} retraso={-3} />
    </Lateral>
  </>
);

export const LateralesNovedades = () => (
  <>
    <Lateral lado="izq" columna={ANCHA} desde="1440">
      <Icono I={Megaphone} color="#D97706" giro={-9} dx={12} />
      <Icono I={Heart} color="#E11D48" giro={7} dx={-14} retraso={-2.5} />
    </Lateral>
    <Lateral lado="der" columna={ANCHA} desde="1440">
      <Icono I={Bell} color="#2563EB" giro={9} dx={-12} retraso={-1.2} />
      <Icono I={MessageCircle} color="#059669" giro={-7} dx={14} retraso={-3.6} />
    </Lateral>
  </>
);
