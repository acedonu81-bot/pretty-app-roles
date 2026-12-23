/**
 * Pantalla de aterrizaje del dashboard: el mapa de la plataforma.
 *
 * Antes, al entrar caías directamente en el listado de tu propio gremio (un
 * DJ veía DJs) sin haber visto nunca qué más hay aquí, y mucha gente se
 * quedaba sin saber por dónde moverse. Esta vista enseña los 18 gremios con
 * su foto para que se entienda de un vistazo a dónde lleva cada sitio.
 *
 * En cuanto navegas una vez, la vista guardada manda y ya no vuelves a verla
 * (ver resolverVistaInicial en Dashboard.tsx) — no estorba a quien ya sabe
 * moverse. Siempre queda accesible desde el menú.
 *
 * Sin contadores de profesionales a propósito: con el inventario actual la
 * mayoría de gremios saldría a cero y las tarjetas dirían "aquí no hay nadie"
 * justo donde queremos que la gente entre. El recuento sí decide el ORDEN
 * dentro de cada grupo (más profesionales a la izquierda), sin mostrarse.
 */
import { useEffect, useState } from 'react';
import FeedbackSeccion from '@/components/FeedbackSeccion';
import { useProfile } from '@/hooks/useProfile';
import ConcursoFeedBanner from '@/components/dashboard/views/ConcursoFeedBanner';
import MovimientoReciente from '@/components/dashboard/views/MovimientoReciente';
import NuevoEnXpeak from '@/components/dashboard/views/NuevoEnXpeak';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';
import { supabase } from '@/integrations/supabase/client';
import { expandRole, PHOTO_GATE_OR } from '@/lib/constants';
import BotonComunidad from '@/components/tablon/BotonComunidad';
interface Props {
  onNavigate?: (view: string) => void;
}

/** Foto por gremio — descargadas de Pexels, una por oficio (900×600). */
const img = (id: string) => `/images/pexels/roles/${id}.jpg`;

/**
 * Sombras en capas, con el dorado de marca dentro (no solo en el borde).
 *
 * Sobre el blanco del dashboard, una sombra gris de 1px deja las tarjetas
 * pegadas al fondo y planas. Estas usan el registro fuerte que ya emplean los
 * modales del proyecto (0 20px 60px) en tres capas: contacto corto para
 * definir el canto, difusa larga para la profundidad, y un halo dorado que
 * tiñe el conjunto en vez de dejarlo en gris neutro.
 */
const SOMBRA = [
  '0 2px 4px rgba(10,9,8,0.10)',
  '0 12px 32px rgba(10,9,8,0.16)',
  '0 4px 24px rgba(212,175,55,0.10)',
].join(', ');

/** Al pasar por encima: la tarjeta sube y el dorado se hace protagonista. */
const SOMBRA_HOVER = [
  '0 4px 8px rgba(10,9,8,0.12)',
  '0 20px 60px rgba(10,9,8,0.26)',
  '0 8px 36px rgba(212,175,55,0.42)',
].join(', ');

/**
 * Los gremios, agrupados igual que el sidebar y /descubrir para que las tres
 * navegaciones cuenten lo mismo. `view` es el id de vista del dashboard.
 */
const GRUPOS: { titulo: string; items: { id: string; view: string; nombre: string; gancho: string; nuevo?: boolean }[] }[] = [
  {
    titulo: 'Música',
    items: [
      { id: 'dj', view: 'dj', nombre: 'DJs & Artistas', gancho: 'DJs, productores y música en vivo' },
      { id: 'grupo-musical', view: 'grupo-musical', nombre: 'Grupos Musicales', gancho: 'Bandas, orquestas y versiones' },
      { id: 'emergentes', view: 'emergentes', nombre: 'Cantera XPEAK', gancho: 'DJs que empiezan, revisados por XPEAK' },
      { id: 'disco-movil', view: 'disco-movil', nombre: 'Disco Móvil', gancho: 'Sonido, luces y DJ para tu fiesta' },
    ],
  },
  // 4 dic 2026: Humor & Monólogos se integra en Animación; Diseño & Visuales
  // (video mapping) fuera; Maquillaje & Peluquería pasa a Imagen & Media.
  // Entretenimiento sube justo detrás de Música (4 dic 2026): la demanda de
  // particulares es sobre todo de cumpleaños y fiestas pequeñas.
  {
    titulo: 'Entretenimiento',
    items: [
      { id: 'mago', view: 'mago', nombre: 'Magos & Ilusionistas', gancho: 'Magia de cerca para cumpleaños y fiestas' },
      { id: 'animador', view: 'animador', nombre: 'Payasos, Animadores & Humor', gancho: 'Animación de cumpleaños, humor y monólogos' },
      { id: 'bailarin', view: 'bailarin', nombre: 'Bailarines & Danza', gancho: 'Shows y coreografías para tu fiesta' },
      { id: 'navidad', view: 'navidad', nombre: 'Especial Navidad', gancho: 'Reyes Magos, Baltasar y Papá Noel' },
    ],
  },
  {
    titulo: 'Sala, Catering, Locales & Limpieza',
    items: [
      { id: 'staff', view: 'staff', nombre: 'Sala & Barra', gancho: 'Camareros, bartenders y personal de sala' },
      { id: 'catering', view: 'catering', nombre: 'Catering & Chef', gancho: 'Cocina, barra y showcooking' },
      { id: 'food-truck', view: 'food-truck', nombre: 'Food Trucks', gancho: 'Cocina sobre ruedas para tu evento' },
      { id: 'local_eventos', view: 'local_eventos', nombre: 'Locales para eventos', gancho: 'Discotecas, salas, terrazas y fincas' },
      { id: 'limpieza', view: 'limpieza', nombre: 'Servicio de Limpieza', gancho: 'Antes, durante y después del evento' },
    ],
  },
  {
    titulo: 'Imagen & Media',
    items: [
      { id: 'media', view: 'media', nombre: 'Media & Contenido', gancho: 'Fotografía, vídeo y creadores' },
      { id: 'photo-booth', view: 'photo-booth', nombre: 'Photo Booth', gancho: 'Cabinas de fotos y espejos 360' },
      { id: 'makeup', view: 'makeup', nombre: 'Maquillaje & Peluquería', gancho: 'Novias, eventos y caracterización' },
    ],
  },
  {
    titulo: 'Azafatas & RRPP',
    items: [
      { id: 'speaker', view: 'speaker', nombre: 'Speakers', gancho: 'Presentadores y maestros de ceremonias' },
      { id: 'promotor', view: 'promotor', nombre: 'Promotor & RRPP', gancho: 'Relaciones públicas y listas' },
      { id: 'azafata', view: 'azafata', nombre: 'Azafatas', gancho: 'Congresos, ferias y protocolo' },
      { id: 'event_manager', view: 'event_manager', nombre: 'Coordinación de eventos', gancho: 'Coordinación y producción' },
    ],
  },
  {
    titulo: 'Técnica & Producción',
    items: [
      { id: 'tecnico', view: 'tecnico', nombre: 'Técnicos de Sonido y Montaje', gancho: 'Sonido, iluminación y escenario' },
      { id: 'alquiler', view: 'alquiler', nombre: 'Alquiler de Equipos', gancho: 'Sonido, luces, fotomatón y más' },
    ],
  },
];

export const Tarjeta = ({ item, onNavigate }: { item: { id: string; view: string; nombre: string; gancho: string; nuevo?: boolean }; onNavigate?: (v: string) => void }) => (
  <div className="group relative">
    <button
      type="button"
      onClick={() => onNavigate?.(item.view)}
      aria-label={`Ver ${item.nombre}`}
      className="clay-categoria relative w-full overflow-hidden rounded-2xl text-left transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-[1.015] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2"
      style={{
        aspectRatio: '3 / 2',
        background: '#ffffff',
        border: '1px solid rgba(0,0,0,0.06)',
        // Sombra en capas (mismo registro que los modales del proyecto,
        // 0 20px 60px): contacto corto + difusa larga, para que la tarjeta
        // levante de la página en vez de quedarse pegada al blanco.
        boxShadow: SOMBRA,
      }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = SOMBRA_HOVER; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = SOMBRA; }}
    >
      <img
        src={img(item.id)}
        alt=""
        loading="lazy"
        decoding="async"
        width={900}
        height={600}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {/* El bloque de texto lleva SU PROPIO fondo degradado en vez de una franja
          de altura fija: un título de dos líneas crecía por encima de la franja y
          quedaba ilegible sobre la foto (pasaba en "DJs & Artistas", "Sala &
          Barra", "Técnicos de Sonido"). Al ir el degradado en el mismo elemento
          que el texto, la zona oscura crece con él y siempre lo cubre. */}
      <div
        className="absolute inset-x-0 bottom-0 p-2.5 pt-6 sm:p-4 sm:pt-10"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0.45) 75%, transparent 100%)' }}
      >
        <h3 className="text-[0.8125rem] sm:text-base font-semibold leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">{item.nombre}</h3>
        <p className="hidden sm:block mt-0.5 text-xs leading-snug text-white/85 line-clamp-2 [text-shadow:0_1px_2px_rgba(0,0,0,0.95)]">{item.gancho}</p>
      </div>
      {/* Filo dorado: sutil en reposo, marcado y de 2px al pasar por encima. */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#D4AF37]/25 transition-all duration-300 group-hover:ring-2 group-hover:ring-[#D4AF37]" />
    </button>
    {/* Categoría recién lanzada, con poca oferta todavía — cinta diagonal
        que sobresale de la tarjeta por ambos lados (fuera del overflow-hidden
        del botón, que si no la recortaría) en vez de un badge contenido, para
        que se note de verdad sin depender de un contador que hoy saldría en
        0 o 1. Misma transición de hover que el botón (group-hover:-translate-y-1
        scale-[1.015]) para que se mueva junto a la tarjeta y no se quede
        clavada mientras la tarjeta sube debajo. */}
    {/* Rama de pino de plastilina (render Higgsfield) que sobresale por la esquina
        superior derecha, fuera del overflow-hidden del botón, para no tapar la
        foto. Misma transición de hover que la tarjeta. */}
    {item.id === 'navidad' && (
      <img
        src="/navidad-pino.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        width={324}
        height={520}
        className="pointer-events-none absolute z-10 -right-4 -top-7 w-[30%] sm:-right-6 sm:-top-8 sm:w-[27%] rotate-[8deg] transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-[1.015]"
        style={{ filter: 'drop-shadow(0 6px 8px rgba(60,20,10,0.3))' }}
      />
    )}
    {item.nuevo && (
      <div
        className="pointer-events-none absolute -right-3 top-2.5 sm:-right-2.5 sm:top-3.5 z-10 rotate-[38deg] transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-[1.015]"
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}
      >
        <div className="relative flex items-center px-3 py-0.5 sm:px-4 sm:py-1 text-[0.75rem] sm:text-xs font-bold text-white" style={{ background: '#c0392b' }}>
          Nueva
          {/* Puntas del lazo: triángulos en cada extremo, mismo rojo pero un
              punto más oscuro, para que lea como cinta con cola y no como un
              rectángulo plano pegado en diagonal. */}
          <span className="absolute -left-1.5 top-0 h-full w-1.5" style={{ background: '#932c1f', clipPath: 'polygon(100% 0, 0 50%, 100% 100%)' }} />
          <span className="absolute -right-1.5 top-0 h-full w-1.5" style={{ background: '#932c1f', clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }} />
        </div>
      </div>
    )}
  </div>
);

type FilaRol = { role: string | null; roles: string[] | null; experience_level: string | null };

/** Mismo criterio que DirectoryView: rol principal o secundario, con foto y sin empresarios. */
const contar = (filas: FilaRol[], view: string) => {
  const roles = view === 'emergentes' ? ['dj'] : expandRole(view);
  return filas.filter(f =>
    (roles.includes(f.role ?? '') || (f.roles ?? []).some(r => roles.includes(r)))
    && (view !== 'emergentes' || f.experience_level === 'emergente'),
  ).length;
};

const ExplorarView = ({ onNavigate }: Props) => {
  const { role } = useProfile();
  const [conteo, setConteo] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    let vivo = true;
    supabase
      .from('profiles')
      .select('role, roles, experience_level')
      .neq('role', 'empresario')
      .or(PHOTO_GATE_OR)
      .limit(2000)
      .then(({ data }) => {
        if (!vivo || !data) return;
        const filas = data as FilaRol[];
        const c: Record<string, number> = {};
        GRUPOS.forEach(g => g.items.forEach(i => { c[i.view] = contar(filas, i.view); }));
        setConteo(c);
      });
    return () => { vivo = false; };
  }, []);

  // sort() es estable: a igualdad de perfiles se respeta el orden escrito en GRUPOS.
  const grupos = conteo
    ? GRUPOS.map(g => ({ ...g, items: [...g.items].sort((a, b) => (conteo[b.view] ?? 0) - (conteo[a.view] ?? 0)) }))
    : GRUPOS;

  return (
  <div className="mx-auto w-full max-w-6xl xl:max-w-7xl px-3 py-4 sm:px-4 sm:py-6">
    <header className="mb-5 sm:mb-7">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-xl sm:text-2xl font-bold" style={{ color: '#0a0908' }}>Explorar XPEAK</h1>
        <span aria-hidden="true" className="hidden sm:block w-px h-8" style={{ background: 'rgba(10,9,8,0.2)' }} />
        <BotonComunidad onNavigate={onNavigate} />
      </div>
      <p className="mt-1 text-sm" style={{ color: 'rgba(10,9,8,0.6)' }}>
        Todos los profesionales de la plataforma. Toca una categoría para ver quién hay.
      </p>
    </header>

    <MovimientoReciente />
    <NuevoEnXpeak />
    <ConcursoFeedBanner />

    {/* Una única rejilla continua en vez de una por familia: con grupos de 2
        tarjetas, una rejilla de 4 columnas dejaba media fila vacía y la página
        quedaba llena de huecos. El título de familia ocupa la fila entera y
        hace de separador, así que se sigue leyendo agrupado pero las tarjetas
        aprovechan todo el ancho. */}
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
      {grupos.map(grupo => (
        <div key={grupo.titulo} className="contents">
          {/* El TEXTO va en --gold-on-light: el #D4AF37 de marca sobre blanco
              no llega al contraste AA en tamaño pequeño. El filete decorativo
              sí puede llevar el dorado de marca — no es texto. */}
          <h2 className="col-span-full mb-1 mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider first:mt-0" style={{ color: 'var(--gold-on-light, #7a6216)' }}>
            <span className="h-4 w-1 flex-shrink-0 rounded-full" style={{ background: 'linear-gradient(180deg,#D4AF37,#B8941E)', boxShadow: '0 0 8px rgba(212,175,55,0.6)' }} />
            {grupo.titulo}
          </h2>
          {/* Locales para eventos → banner de la colaboración con Komvo (1 dic
              2026), a todo el ancho al final de su grupo. */}
          {grupo.items.filter(item => item.id !== 'local_eventos').map(item => (
            <Tarjeta key={item.id + item.view} item={item} onNavigate={onNavigate} />
          ))}
          {grupo.items.some(item => item.id === 'local_eventos') && <KomvoBanner />}
        </div>
      ))}
    </div>

    <FeedbackSeccion rol={role} className="mt-8" />
  </div>
  );
};

export default ExplorarView;
export { GRUPOS as GRUPOS_EXPLORAR };
