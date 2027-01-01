// Páginas de DJ por región: Andalucía y Valencia (22 dic 2026), Barcelona y Madrid (23 dic 2026), Galicia (25 dic 2026), con el molde de Ibiza: portada con foto
// del sitio, tira de fotos que se mueve, color propio y banda final. Fotos reales de
// Wikimedia Commons con licencia libre; el crédito tiene que verse siempre.
import { ArrowRight, Camera, MapPin, Music, PartyPopper, Speaker, Truck, UtensilsCrossed, Users, Volume2, type LucideIcon } from 'lucide-react';
import { logEvent } from '@/lib/track';
import { marcaPedir } from '@/lib/toqueTemprano';
import { enlacesRegion, type PaginaRegion } from '@/lib/paginasRegion';
import { FOTOS_REGION, type Foto } from './fotosRegion';

const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
const RUTA = '/images/ciudades/';

type Tema = { fondo: string; ola: string; fuerte: string; etiqueta: string; suave: string };
const degradado = (a: string, b: string) => `linear-gradient(180deg,${a} 0,${a} 900px,${b} 1800px,#FFFFFF 2800px)`;
export const TEMA_REGION: Record<string, Tema> = {
  andalucia: { fondo: degradado('#E9F7EC', '#FFF6E3'), ola: '#E9F7EC', fuerte: '#0B6B3A', etiqueta: '#0B6B3A', suave: '#D3EFDB' },
  sevilla: { fondo: degradado('#FFF1E6', '#FFF8E1'), ola: '#FFF1E6', fuerte: '#A8320A', etiqueta: '#C2410C', suave: '#FFDCC4' },
  malaga: { fondo: degradado('#E4F4FD', '#FFF6E3'), ola: '#E4F4FD', fuerte: '#075985', etiqueta: '#0369A1', suave: '#C9E8FA' },
  granada: { fondo: degradado('#FDEBEC', '#FFF6E3'), ola: '#FDEBEC', fuerte: '#9F1239', etiqueta: '#BE123C', suave: '#FBD3D8' },
  cordoba: { fondo: degradado('#FDEDF6', '#EFFAEF'), ola: '#FDEDF6', fuerte: '#9D174D', etiqueta: '#BE185D', suave: '#F9D0E5' },
  cadiz: { fondo: degradado('#E2F7F6', '#FFF6E3'), ola: '#E2F7F6', fuerte: '#0F5F66', etiqueta: '#0E7490', suave: '#C2ECEA' },
  huelva: { fondo: degradado('#FFF0DE', '#EAF6FB'), ola: '#FFF0DE', fuerte: '#8A3B0C', etiqueta: '#B45309', suave: '#FFDDB5' },
  barcelona: { fondo: degradado('#E6EEFF', '#FFF1EA'), ola: '#E6EEFF', fuerte: '#1E3A8A', etiqueta: '#C81E4A', suave: '#CFDDFF' },
  madrid: { fondo: degradado('#EFE8FF', '#FFF0E2'), ola: '#EFE8FF', fuerte: '#4C1D95', etiqueta: '#C2255C', suave: '#DDD0FF' },
  'torrejon-de-ardoz': { fondo: degradado('#E9F6EA', '#FFF3DF'), ola: '#E9F6EA', fuerte: '#14532D', etiqueta: '#B4410E', suave: '#CDECD2' },
  galicia: { fondo: degradado('#E3F4F1', '#EAF1FF'), ola: '#E3F4F1', fuerte: '#0B4F6C', etiqueta: '#0F766E', suave: '#C6E9E3' },
  coruna: { fondo: degradado('#E5F2FF', '#FFF1E3'), ola: '#E5F2FF', fuerte: '#0C4A7A', etiqueta: '#B4410E', suave: '#CBE4FB' },
  vigo: { fondo: degradado('#FFEDE2', '#E4F3FA'), ola: '#FFEDE2', fuerte: '#9A2C0B', etiqueta: '#BE2A4B', suave: '#FFD5BF' },
  santiago: { fondo: degradado('#FBF1DC', '#EAF4EC'), ola: '#FBF1DC', fuerte: '#7A4A06', etiqueta: '#A84A0A', suave: '#F5DFB3' },
  ourense: { fondo: degradado('#F6EAF6', '#EAF6EC'), ola: '#F6EAF6', fuerte: '#6B1F5C', etiqueta: '#8E2A6B', suave: '#E9CDE8' },
  alicante: { fondo: degradado('#E3F3FF', '#FFF3D6'), ola: '#E3F3FF', fuerte: '#0B4F7A', etiqueta: '#C2410C', suave: '#C6E6FB' },
  murcia: { fondo: degradado('#FFF0DC', '#E9F7EA'), ola: '#FFF0DC', fuerte: '#8A3B0C', etiqueta: '#A8320A', suave: '#FFDDB3' },
  castellon: { fondo: degradado('#EAF7E4', '#FFF0DE'), ola: '#EAF7E4', fuerte: '#2F5E12', etiqueta: '#B4410E', suave: '#D2EDC4' },
  sitges: { fondo: degradado('#E2F4FB', '#FDEBF3'), ola: '#E2F4FB', fuerte: '#0A4F73', etiqueta: '#BE185D', suave: '#C4E7F6' },
  tarragona: { fondo: degradado('#FFF2DA', '#E4F3FA'), ola: '#FFF2DA', fuerte: '#7A4A06', etiqueta: '#0B6076', suave: '#FBE0AC' },
  alcorcon: { fondo: degradado('#FBEAEA', '#FFF6E3'), ola: '#FBEAEA', fuerte: '#8A1C2B', etiqueta: '#B4232A', suave: '#F6CFD0' },
  toledo: { fondo: degradado('#F7EFE0', '#EFEBFA'), ola: '#F7EFE0', fuerte: '#6B3E0B', etiqueta: '#8A2C0D', suave: '#EBD8B4' },
  guadalajara: { fondo: degradado('#F0EAFB', '#FFF6DD'), ola: '#F0EAFB', fuerte: '#50288A', etiqueta: '#7A2E8E', suave: '#DCCFF5' },
  salamanca: { fondo: degradado('#FFF3D3', '#FBEBE3'), ola: '#FFF3D3', fuerte: '#7A4A00', etiqueta: '#A3420B', suave: '#FCE0A0' },
  gijon: { fondo: degradado('#E1F4F0', '#FFF4DC'), ola: '#E1F4F0', fuerte: '#0A5348', etiqueta: '#0F6B52', suave: '#C2E8DF' },
  laspalmas: { fondo: degradado('#E0F5FB', '#FFF1CF'), ola: '#E0F5FB', fuerte: '#0A5570', etiqueta: '#C0390B', suave: '#BFE8F4' },
  valencia: { fondo: degradado('#FFEFDC', '#E6F4FB'), ola: '#FFEFDC', fuerte: '#9A3412', etiqueta: '#C2410C', suave: '#FFD9B0' },
};

const CSS = `
@keyframes an-acerca { from { transform: scale(1) } to { transform: scale(1.12) } }
@keyframes an-corre { from { transform: translateX(0) } to { transform: translateX(-50%) } }
@keyframes an-lunar { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-9px) } }
.an-foto { animation: an-acerca 14s ease-in-out infinite alternate }
.an-ola { animation: an-corre 11s linear infinite }
.an-tira { animation: an-corre 34s linear infinite }
.an-marco:hover .an-tira, .an-marco:focus-within .an-tira { animation-play-state: paused }
.an-lunar { animation: an-lunar 3.2s ease-in-out infinite }
.an-tarjeta { transition: transform .2s } .an-tarjeta:hover { transform: translateY(-4px) rotate(-.6deg) }
@media (prefers-reduced-motion: reduce) {
  .an-foto, .an-ola, .an-tira, .an-lunar { animation: none }
  .an-tarjeta { transition: none }
  .an-marco { overflow-x: auto }
}`;

const titular = { fontFamily: 'Syne, Inter, sans-serif' };
const OLA = 'M0 40 C 150 0, 300 80, 450 40 S 750 0, 900 40 S 1050 80, 1200 40 C 1350 0, 1500 80, 1650 40 S 1950 0, 2100 40 S 2250 80, 2400 40 V80 H0Z';

function Credito({ foto, className = '' }: { foto: Foto; className?: string }) {
  return (
    <a href={COMMONS + encodeURIComponent(foto.pag)} target="_blank" rel="noopener noreferrer" className={`text-[10px] leading-tight ${className}`}>
      Foto: {foto.autor}, {foto.lic}
    </a>
  );
}

// `baja` (Madrid): debajo va «¿Qué celebras?» y sus botones tienen que verse en el móvil sin bajar.
export function PortadaRegion({ slug, titulo, lema, baja = false }: { slug: string; titulo: string; lema: string; baja?: boolean }) {
  const tema = TEMA_REGION[slug];
  const foto = FOTOS_REGION[slug].portada;
  return (
    <header className={`relative overflow-hidden ${baja ? 'h-[220px] sm:h-[380px]' : slug === 'barcelona' ? 'h-[400px] sm:h-[520px]' : 'h-[340px] sm:h-[520px]'}`} style={{ background: tema.fuerte }}>
      <img src={`${RUTA}${foto.f}.jpg`} alt={foto.sitio} className="an-foto absolute inset-0 w-full h-full object-cover" style={{ objectPosition: baja ? '50% 18%' : foto.pos }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(20,10,0,.05) 25%, rgba(20,10,0,.74) 100%)' }} />
      <div aria-hidden="true" className="absolute right-5 top-6 flex gap-3">
        {['#FFD84D', '#FF4F81', '#FFFFFF'].map((c, i) => (
          <span key={c} className="an-lunar block w-5 h-5 sm:w-7 sm:h-7 rounded-full" style={{ background: c, animationDelay: `${i * .35}s` }} />
        ))}
      </div>
      <div className={`absolute inset-x-0 ${baja ? 'bottom-12 sm:bottom-16' : 'bottom-16'} max-w-5xl mx-auto px-4 sm:px-6`}>
        <p className="inline-block text-sm font-black px-3 py-1 rounded-full mb-3 -rotate-2" style={{ background: tema.etiqueta, color: '#fff' }}>{lema}</p>
        <h1 className={`${baja ? 'text-3xl' : 'text-4xl'} sm:text-6xl font-black tracking-tight leading-[1.05]`} style={{ ...titular, color: '#fff', textShadow: '0 2px 18px rgba(20,10,0,.6)' }}>{titulo}</h1>
      </div>
      <Credito foto={foto} className="absolute right-3 bottom-10 text-white" />
      <svg aria-hidden="true" viewBox="0 0 2400 80" preserveAspectRatio="none" className="an-ola absolute -bottom-px left-0 w-[200%] h-9" fill={tema.ola}><path d={OLA} /></svg>
    </header>
  );
}

export function TiraRegion({ slug }: { slug: string }) {
  const tema = TEMA_REGION[slug];
  const fotos = FOTOS_REGION[slug].tira;
  // Cada mitad del bucle repite las fotos para llenar pantallas anchas; solo la primera serie se lee y lleva crédito.
  return (
    <section aria-label="Fotos del sitio" className="an-marco overflow-hidden py-6">
      <style>{CSS}</style>
      <div className="an-tira flex w-max">
        {[0, 1, 2, 3].map(vuelta => fotos.map((p, i) => (
          <figure key={`${vuelta}-${p.f}`} aria-hidden={vuelta > 0} className="w-64 sm:w-80 shrink-0 mr-4 p-2 rounded-2xl bg-white"
            style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)`, boxShadow: '0 10px 24px -12px rgba(60,30,0,.45)' }}>
            <img src={`${RUTA}${p.f}.jpg`} alt={vuelta ? '' : p.sitio} loading="lazy" className="w-full h-44 sm:h-52 object-cover rounded-xl" />
            <figcaption className="flex items-end justify-between gap-2 pt-2 px-1">
              <span className="text-sm font-black leading-tight" style={{ ...titular, color: tema.fuerte }}>{p.sitio}</span>
              {vuelta === 0 && <Credito foto={p} className="text-right text-gray-600" />}
            </figcaption>
          </figure>
        )))}
      </div>
    </section>
  );
}

export function PropioRegion({ pagina, slug }: { pagina: PaginaRegion; slug: string }) {
  const tema = TEMA_REGION[slug];
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-10">
      <h2 className="text-2xl sm:text-4xl font-black mb-6 leading-tight" style={{ ...titular, color: tema.fuerte }}>{pagina.tituloPropio}</h2>
      <div className="grid sm:grid-cols-2 gap-x-10 gap-y-7">
        {pagina.propio.map(x => (
          <div key={x.t} className="border-t-4 pt-3" style={{ borderColor: tema.etiqueta }}>
            <h3 className="text-lg font-black mb-1">{x.t}</h3>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: '#374151' }}>{x.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CierreRegion({ slug }: { slug: string }) {
  const foto = FOTOS_REGION[slug].cierre;
  return (
    <figure className="relative h-64 sm:h-96 overflow-hidden my-6">
      <img src={`${RUTA}${foto.f}.jpg`} alt={foto.sitio} loading="lazy" className="an-foto absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0" style={{ background: 'rgba(20,10,0,.28)' }} />
      <figcaption className="absolute inset-0 flex items-center justify-center px-6 text-center text-2xl sm:text-4xl font-black" style={{ ...titular, color: '#fff', textShadow: '0 2px 16px rgba(20,10,0,.75)' }}>
        Tú pones el sitio. El DJ, la música
      </figcaption>
      <Credito foto={foto} className="absolute right-3 bottom-2 text-white" />
    </figure>
  );
}

export function EnlacesRegion({ slug, region }: { slug: string; region: string }) {
  const tema = TEMA_REGION[slug];
  if (!enlacesRegion(slug).length) return null;
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-8">
      <h2 className="text-xl sm:text-2xl font-black mb-5">Más sitios de {region}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {enlacesRegion(slug).map(c => (
          <a key={c.slug} href={`/contratar-dj/${c.slug}`} className="an-tarjeta flex items-center gap-2 p-4 rounded-2xl font-black text-sm"
            style={{ background: tema.suave, color: tema.fuerte }}>
            <MapPin size={15} className="shrink-0" /> DJ en {c.ciudad} <ArrowRight size={14} className="ml-auto shrink-0" />
          </a>
        ))}
      </div>
    </section>
  );
}

// Mismos nombres de servicio que el formulario (ParticularRequestModal): lo abre ya marcado.
const TAMBIEN: { s: string; t: string; I: LucideIcon }[] = [
  { s: 'Disco móvil', t: 'Disco móvil', I: Speaker },
  { s: 'Fotógrafo / vídeo', t: 'Foto y vídeo', I: Camera },
  { s: 'Animación', t: 'Animación', I: PartyPopper },
  { s: 'Música en directo', t: 'Música en directo', I: Music },
  { s: 'Catering', t: 'Catering', I: UtensilsCrossed },
  { s: 'Camareros', t: 'Camareros', I: Users },
  { s: 'Food truck', t: 'Food truck', I: Truck },
  { s: 'Alquiler de equipo', t: 'Sonido y luces', I: Volume2 },
];

export function PideTambien({ slug, onPedir }: { slug: string; onPedir: (servicio: string) => void }) {
  const tema = TEMA_REGION[slug];
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-8">
      <div className="rounded-3xl p-5 sm:p-8" style={{ background: '#FFD84D', color: '#111' }}>
        <h2 className="text-2xl sm:text-4xl font-black leading-tight" style={titular}>¿DJ y qué más? Pídelo todo</h2>
        <p className="text-sm sm:text-base mt-2 mb-5">Toca lo que te falta y di tu fecha. Es gratis, y si hay alguien que pueda ir, te contesta.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TAMBIEN.map(({ s, t, I }) => (
            <button key={s} type="button" {...marcaPedir(`ciudad:servicio:${s}`)} onClick={() => { void logEvent('cta_click', window.location.pathname, `pide_tambien ${s}`); onPedir(s); }}
              className="an-tarjeta flex items-center gap-2 text-left p-3 sm:p-4 min-h-[56px] rounded-2xl bg-white font-black text-sm" style={{ color: '#111' }}>
              <I size={20} className="shrink-0" style={{ color: tema.etiqueta }} /> {t}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
