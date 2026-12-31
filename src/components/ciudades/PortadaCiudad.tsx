// Las páginas /contratar-<oficio>/<ciudad> que no tienen molde propio (31 dic 2026):
// foto real de la ciudad de portada y una tira que se mueve con la ciudad y el oficio.
// Los DJ por región siguen en PaginaRegion.tsx, e Ibiza en Ibiza.tsx.
import type { ReactNode } from 'react';
import { fotoCiudad } from '@/data/fotosCiudad';
import { foto, type IdFoto } from '@/components/blog-guia/fotos';
import { Firma, type Foto } from '@/components/blog-guia/GuiaRevista';
import { FOTOS_REGION } from './fotosRegion';

type Tema = { ola: string; fuerte: string; suave: string; lema: string; fotos: [IdFoto, string][] };
const SALA: [IdFoto, string][] = [['camarero-1', 'Una copa a punto'], ['hosteleria-1', 'Platos listos para salir'], ['camarero-3', 'Medida exacta en la barra'], ['camarero-2', 'La mesa, montada']];
const MUSICA: [IdFoto, string][] = [['disco-1', 'La pista, llena'], ['disco-2', 'Manos arriba'], ['dj-1', 'A los mandos'], ['sala-1', 'Nadie se sienta']];
const RISA: [IdFoto, string][] = [['humorista-1', 'Micro en mano'], ['humorista-2', 'Risas en directo'], ['presentador-1', 'Se abre el telón'], ['local-3', 'Y un brindis']];
const FIESTA: [IdFoto, string][] = [['cabina-1', 'Todos a la foto'], ['comunion-2', 'La mesa de dulces'], ['local-3', 'El brindis'], ['mago-1', 'Un truco más']];
const T = (ola: string, fuerte: string, suave: string, lema: string, fotos: [IdFoto, string][]): Tema => ({ ola, fuerte, suave, lema, fotos });
const TEMAS: Record<string, Tema> = {
  dj: T('#E7F0FF', '#1E3A8A', '#CFE0FF', 'Que nadie se siente', MUSICA),
  'disco-movil': T('#E7F0FF', '#1E3A8A', '#CFE0FF', 'La pista va contigo', MUSICA),
  'grupo-musical': T('#FFE9E4', '#9F1239', '#FFD0C6', 'Música tocada de verdad', [['grupo-1', 'Sobre el escenario'], ['grupo-2', 'Una guitarra cerca'], ['sala-1', 'El público'], ['tecnico-1', 'El sonido, a punto']]),
  catering: T('#FFF0DE', '#9A3412', '#FFDDB5', 'Que nadie se quede con hambre', [['catering-2', 'Para compartir'], ['hosteleria-1', 'Platos listos para salir'], ['ibiza-2', 'Del mar a la mesa'], ['boda-1', 'El dulce, al final']]),
  'food-truck': T('#FFF0DE', '#9A3412', '#FFDDB5', 'La cocina llega rodando', [['foodtruck-1', 'La cola es buena señal'], ['foodtruck-2', 'Hecho delante de ti'], ['catering-2', 'Para compartir'], ['local-3', 'Y un brindis']]),
  camareros: T('#FFF3D6', '#7A4A06', '#FFE3A3', 'La copa, siempre llena', SALA),
  staff: T('#FFF3D6', '#7A4A06', '#FFE3A3', 'Manos que saben', SALA),
  azafata: T('#E4F7F1', '#0F5F4B', '#C3EBDD', 'La primera cara que ven', [['azafata-2', 'Antes de abrir puertas'], ['presentador-2', 'Empieza el acto'], ['azafata-1', 'La entrada al congreso'], ['local-4', 'La sala, preparada']]),
  speaker: T('#E4F7F1', '#0F5F4B', '#C3EBDD', 'Alguien que sepa hablar', [['presentador-1', 'Luces sobre el escenario'], ['presentador-2', 'Empieza el acto'], ['ceremonias-1', 'El momento del brindis'], ['azafata-2', 'La sala, preparada']]),
  promotores: T('#FDE7F3', '#9D174D', '#FBCBE2', 'Que se llene la noche', [['promotor-1', 'Manos arriba'], ['promotor-2', 'Abre la noche'], ['promotor-3', 'El grupo, dentro'], ['sala-1', 'Sala llena']]),
  fotografo: T('#E9EEF5', '#0C4A7A', '#D0DEEE', 'Lo que se queda para siempre', [['video-2', 'El instante justo'], ['video-1', 'La bolsa, preparada'], ['boda-2', 'Cuando nadie mira'], ['comunion-1', 'De la mano']]),
  'photo-booth': T('#FDE7F3', '#9D174D', '#FBCBE2', 'Todos a la foto', FIESTA),
  maquillaje: T('#FDEBEC', '#9F1239', '#FBD3D8', 'Que aguante hasta el baile', [['maquillaje-1', 'Manos con pulso'], ['maquillaje-3', 'Cada brocha, lo suyo'], ['peluqueria-4', 'El recogido'], ['estilista-4', 'El último lazo']]),
  peluqueria: T('#FDEBEC', '#9F1239', '#FBD3D8', 'Que aguante hasta el baile', [['peluqueria-1', 'Cepillo y calor'], ['peluqueria-3', 'La raya, primero'], ['peluqueria-4', 'El recogido'], ['maquillaje-3', 'Y el maquillaje']]),
  vestuario: T('#F1ECFB', '#5B2A86', '#DFD2F6', 'Vestirse también es fiesta', [['estilista-1', 'Trajes de fiesta'], ['estilista-2', 'Elegir con calma'], ['estilista-3', 'Prenda a prenda'], ['estilista-4', 'El último lazo']]),
  mago: T('#F1ECFB', '#5B2A86', '#DFD2F6', '¿Cómo lo ha hecho?', [['mago-1', 'Elige una carta'], ['mago-3', 'Corta la baraja'], ['mago-2', 'No la enseñes'], ['local-3', 'Y un brindis']]),
  bailarin: T('#FFE9E4', '#9F1239', '#FFD0C6', 'Que no puedan dejar de mirar', [['baile-1', 'En el escenario'], ['baile-2', 'Horas de ensayo'], ['disco-1', 'La pista'], ['sala-1', 'El público']]),
  monologo: T('#FFF3D6', '#7A4A06', '#FFE3A3', 'Reírse todos a la vez', RISA),
  monologos: T('#FFF3D6', '#7A4A06', '#FFE3A3', 'Reírse todos a la vez', RISA),
  humorista: T('#FFF3D6', '#7A4A06', '#FFE3A3', 'Reírse todos a la vez', RISA),
  animador: T('#FFEFD0', '#9A3412', '#FFDC9B', 'Que los niños no paren', FIESTA),
  payaso: T('#FFEFD0', '#9A3412', '#FFDC9B', 'Que los niños no paren', FIESTA),
  'tecnico-sonido': T('#E9EEF5', '#0C4A7A', '#D0DEEE', 'Que se oiga bien atrás', [['tecnico-1', 'A la mesa de sonido'], ['tecnico-2', 'Cada canal, su sitio'], ['sonido-1', 'Cables en orden'], ['sonido-2', 'Todo montado']]),
  'alquiler-equipos': T('#E9EEF5', '#0C4A7A', '#D0DEEE', 'Que se oiga bien atrás', [['sonido-2', 'Todo montado'], ['sonido-1', 'Cables en orden'], ['tecnico-2', 'Cada canal, su sitio'], ['disco-1', 'Y a bailar']]),
  'locales-eventos': T('#E4F7F1', '#0F5F4B', '#C3EBDD', 'El sitio hace la fiesta', [['local-1', 'El gran salón'], ['local-2', 'Pequeño y tranquilo'], ['local-4', 'Mesas largas'], ['planner-3', 'Al aire libre']]),
};
export const temaOficio = (oficio: string) => TEMAS[oficio] ?? TEMAS.dj;

const CSS = `
@keyframes pc-acerca { from { transform: scale(1) } to { transform: scale(1.12) } }
@keyframes pc-corre { from { transform: translateX(0) } to { transform: translateX(-50%) } }
.pc-foto { animation: pc-acerca 14s ease-in-out infinite alternate }
.pc-ola { animation: pc-corre 11s linear infinite }
.pc-tira { animation: pc-corre 44s linear infinite }
.pc-marco:hover .pc-tira, .pc-marco:focus-within .pc-tira { animation-play-state: paused }
@media (prefers-reduced-motion: reduce) { .pc-foto, .pc-ola, .pc-tira { animation: none } .pc-marco { overflow-x: auto } }

.ciudad-viva .max-w-5xl { max-width: 80rem }
@media (min-width: 1024px) { .ciudad-viva .max-w-5xl { padding-left: 2rem; padding-right: 2rem } }
.ciudad-viva #djs { padding-top: 3rem }
.ciudad-viva h2 { font-family: Syne, Inter, sans-serif; font-size: clamp(1.6rem, 3.2vw, 2.4rem); line-height: 1.15 }
.ciudad-viva .cv-caja { background: none !important; border: 0 !important; border-top: 2px solid var(--cv) !important; border-radius: 0 !important; padding: 1.1rem 0 !important }
.ciudad-viva .cv-caja p { font-size: 1.0625rem; line-height: 1.6; color: #222 !important }
.ciudad-viva .cv-caja p.font-bold { font-size: 1.2rem; line-height: 1.3; font-weight: 900; color: #161412 !important }
.ciudad-viva .cv-caja p.text-3xl { font-family: Syne, Inter, sans-serif; font-size: 3.5rem; line-height: 1; color: var(--cv) !important }
@media (min-width: 1024px) { .ciudad-viva .cv-pregunta { display: grid; grid-template-columns: 1fr 2fr; gap: 2.5rem } }
.ciudad-viva .cv-enlace { background: var(--cv-suave) !important; border-color: transparent !important; color: var(--cv) !important }`;

const titular = { fontFamily: 'Syne, Inter, sans-serif' };
const OLA = 'M0 40 C 150 0, 300 80, 450 40 S 750 0, 900 40 S 1050 80, 1200 40 C 1350 0, 1500 80, 1650 40 S 1950 0, 2100 40 S 2250 80, 2400 40 V80 H0Z';

/** Sin ciudad (páginas por celebración) sale la foto del oficio y el lema de la celebración. */
export function PortadaCiudad({ slug, oficio, titulo, lema }: { slug: string; oficio: string; titulo: string; lema?: string }) {
  const t = temaOficio(oficio);
  const f = fotoCiudad(slug) ?? foto(...t.fotos[0]);
  return (
    <header className="relative overflow-hidden h-[340px] sm:h-[480px]" style={{ background: t.fuerte }}>
      <style>{CSS}</style>
      <img src={f.src} alt={f.alt} className="pc-foto absolute inset-0 w-full h-full object-cover" style={{ objectPosition: f.pos }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(20,10,0,.05) 25%, rgba(20,10,0,.76) 100%)' }} />
      <div className="absolute inset-x-0 bottom-14 sm:bottom-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="inline-block text-sm sm:text-base font-black px-3 py-1 rounded-full mb-3 -rotate-2" style={{ background: '#FFD84D', color: '#161412' }}>{lema ?? t.lema}</p>
        <h1 className="text-3xl sm:text-6xl font-black tracking-tight leading-[1.05] max-w-4xl" style={{ ...titular, color: '#fff', textShadow: '0 2px 18px rgba(20,10,0,.6)' }}>{titulo}</h1>
      </div>
      <p className="absolute right-3 bottom-10 text-[10px]" style={{ color: '#fff' }}><Firma c={f.credito} /></p>
      <svg aria-hidden="true" viewBox="0 0 2400 80" preserveAspectRatio="none" className="pc-ola absolute -bottom-px left-0 w-[200%] h-9" fill={t.ola}><path d={OLA} /></svg>
    </header>
  );
}

/** Fotos del oficio y, si las tenemos, de la ciudad, intercaladas. */
export function TiraOficio({ slug, oficio }: { slug: string; oficio: string }) {
  const t = temaOficio(oficio);
  const delSitio: { f: Foto; pie: string }[] = (FOTOS_REGION[slug]?.tira ?? []).slice(0, 4).map(x => ({
    pie: x.sitio, f: { src: `/images/ciudades/${x.f}.jpg`, alt: x.sitio, credito: { autor: x.autor, licencia: x.lic, url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x.pag)}` } },
  }));
  const fotos = t.fotos.flatMap(([id, pie], i) => [{ f: foto(id, pie), pie }, ...(delSitio[i] ? [delSitio[i]] : [])]);
  return (
    <section aria-label="Fotos" className="pc-marco overflow-hidden py-6">
      <div className="pc-tira flex w-max">
        {(delSitio.length ? [0, 1] : [0, 1, 2, 3]).map(vuelta => fotos.map((p, i) => (
          <figure key={`${vuelta}-${p.f.src}`} aria-hidden={vuelta > 0} className="w-60 sm:w-80 shrink-0 mr-4 p-2 rounded-2xl bg-white" style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)`, boxShadow: '0 10px 24px -12px rgba(60,30,0,.45)' }}>
            <img src={p.f.src} alt={vuelta ? '' : p.f.alt} loading="lazy" className="w-full h-40 sm:h-52 object-cover rounded-xl" />
            <figcaption className="pt-2 px-1"><span className="block text-sm font-black leading-tight" style={{ ...titular, color: t.fuerte }}>{p.pie}</span>
              {vuelta === 0 && <span className="block text-[10px] mt-0.5" style={{ color: '#4b5563' }}><Firma c={p.f.credito} /></span>}</figcaption>
          </figure>)))}
      </div>
    </section>
  );
}

/** Banda final: una foto del oficio a sangre y la invitación encima. */
export function CierreOficio({ oficio, children }: { oficio: string; children: ReactNode }) {
  const t = temaOficio(oficio);
  const f = foto(t.fotos[1][0], '');
  return (
    <section className="relative overflow-hidden" style={{ background: t.fuerte }}>
      <img src={f.src} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${t.fuerte}F2 0%, ${t.fuerte}B3 55%, ${t.fuerte}40 100%)` }} />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24" style={{ color: '#fff' }}>{children}</div>
      <p className="absolute right-3 bottom-2 text-[10px]" style={{ color: '#fff' }}><Firma c={f.credito} /></p>
    </section>
  );
}
