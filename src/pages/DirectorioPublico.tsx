import { ficha3dDe } from '@/lib/ficha3d';
import { Ficha3dFoto } from '@/components/Ficha3d';
import { useState, useMemo } from 'react';
import { apareceEnRol } from '@/lib/rolesVisibles';
import { ALL_CITIES } from '@/lib/regions';
import { FAMILIAS_ESTILO, familiaPorLabel, grafiasFamilia } from '@/lib/djEstilos';
import { useParams, Navigate, useSearchParams, useLocation } from 'react-router-dom';
import { usePodioSets } from '@/hooks/usePodioSets';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Zap, MapPin, BadgeCheck, ChevronRight, Check, Plus, Users, Star } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import FlashBookingRequestModal from '@/components/dashboard/FlashBookingRequestModal';
import MultiRequestModal from '@/components/MultiRequestModal';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import { servicioDeRol } from '@/lib/servicioDeRol';
import FooterPublic from '@/components/FooterPublic';
import { addToCart, useEventCart, MAX_CART_ITEMS } from '@/lib/eventCart';
import { useAuth } from '@/hooks/useAuth';
import GhostProfileCards from '@/components/GhostProfileCards';
import TruncatedDescription from '@/components/TruncatedDescription';
import { ocultarContacto } from '@/lib/ocultarContacto';
import { compararDirectorio, esDestacado } from '@/lib/dailyRotation';
import { ANILLO_DESTACADO, TEXTO_DESTACADO } from '@/components/Destacado';
import { puestosPorDj, mejorSetPorDj, subirPodio, fijarDestacadosDj, type Puesto } from '@/lib/podio';
import BarraPodio from '@/components/BarraPodio';
import BotonSesion from '@/components/BotonSesion';
import VisorVideo from '@/components/VisorVideo';
import FranjaDirectos from '@/components/FranjaDirectos';
import { subirEnDirecto } from '@/lib/directo';
import { useDirectoAhora } from '@/hooks/useDirectoAhora';
import { videoDeFicha, conVideoPrimero } from '@/lib/videoFicha';
import { sesionDeFicha } from '@/lib/sesionFicha';
import FundaProducciones, { produccionesDeFicha, ProduccionesMovil } from '@/components/FundaProducciones';
import ReproductorFicha from '@/components/ReproductorFicha';
import { expandRole, canonicalRole, passesPhotoGate, PHOTO_GATE_OR, DJ_GENRES } from '@/lib/constants';
import { fotoOptimizada } from '@/lib/imagen';
import FollowButton from '@/components/FollowButton';
import { ajustarFotoCaptura } from '@/lib/fotoCaptura';

// URL de perfil por slug de nombre (la misma que usan sitemap y prerender) en
// vez de UUID — evita dos URLs indexables para el mismo perfil. PublicProfile
// resuelve el slug y redirige al canónico si hiciera falta.
export const profileUrl = (p: { user_id: string; display_name: string | null }) => {
  const slug = (p.display_name ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `/p/${slug || p.user_id}`;
};

export interface DirProfile {
  user_id: string;
  display_name: string;
  role: string;
  specialty: string | null;
  zone: string | null;
  photo_url: string | null;
  bio_video_url: string | null;
  video_session_urls: string[] | null;
  portfolio_urls: string[] | null;
  hourly_rate: number | null;
  bio: string | null;
  is_flash_active: boolean;
  is_verified: boolean;
  is_seed: boolean;
  score: number;
  fast_responder_count: number;
  avgRating: number;
  reviewCount: number;
  updated_at: string | null;
  experience_level?: string | null;
  genres?: string[] | null;
  audio_embed_url?: string | null;
  audio_session_urls?: string[] | null;
}

export const ROLE_CONFIG: Record<string, {
  dbRole: string; title: string; subtitle: string;
  seoTitle: string; seoDesc: string; cta: string;
  // Emergentes: filtra por experience_level en vez de (o además de) rol.
  // 'exclude' saca a los emergentes del directorio normal de DJs, 'only'
  // los aísla en su propio directorio.
  experienceLevel?: 'only' | 'exclude';
}> = {
  dj: {
    dbRole: 'dj',
    title: 'DJs para eventos en España',
    subtitle: 'DJs para cumpleaños, fiestas en casa, bodas y eventos de empresa. Ves su precio y hablas directamente con ellos.',
    seoTitle: 'Contratar DJ para eventos en España: Directorio XPEAK',
    seoDesc: 'Directorio de DJs para bodas, comuniones y eventos en España. Perfiles verificados, precios reales y contacto directo.',
    cta: 'Contratar este DJ',
    experienceLevel: 'exclude',
  },
  'djs-emergentes': {
    dbRole: 'dj',
    title: 'Cantera XPEAK: DJs emergentes',
    subtitle: 'DJs que empiezan y tienen proyección. XPEAK escucha sus sesiones y los sube al directorio de DJs cuando su nivel lo demuestra. Contacta por mensaje para conocer su trabajo.',
    seoTitle: 'Cantera XPEAK: DJs emergentes para eventos',
    seoDesc: 'Cantera XPEAK: DJs emergentes en España con proyección. El equipo de XPEAK escucha sus sesiones y los sube al directorio profesional cuando su nivel lo demuestra.',
    cta: 'Contactar por mensaje',
    experienceLevel: 'only',
  },
  fotografo: {
    dbRole: 'media',
    title: 'Media & Contenido: fotógrafos, videógrafos y creadores',
    subtitle: 'Fotógrafos, videógrafos y creadores de contenido para bodas, comuniones y eventos en España. Portfolios reales, precios sin sorpresas.',
    seoTitle: 'Contratar fotógrafo para eventos en España | XPEAK',
    seoDesc: 'Directorio de fotógrafos para bodas y eventos en España. Portfolios reales, precios visibles, contacto directo.',
    cta: 'Contratar fotógrafo o creador',
  },
  staff: {
    dbRole: 'staff',
    title: 'Camareros para eventos',
    subtitle: 'Camareros y personal de sala para bodas, comuniones y eventos en España.',
    seoTitle: 'Contratar camareros para eventos en España | XPEAK',
    seoDesc: 'Directorio de camareros y personal de sala para eventos. Perfiles reales, disponibilidad y precios por jornada.',
    cta: 'Contratar para mi evento',
  },
  azafata: {
    dbRole: 'azafata',
    title: 'Azafatas para eventos',
    subtitle: 'Azafatas de imagen, hostess y personal de atención al público para bodas, ferias y eventos en España.',
    seoTitle: 'Contratar azafatas para eventos en España | XPEAK',
    seoDesc: 'Directorio de azafatas para eventos en España. Perfiles reales, disponibilidad y precios por jornada.',
    cta: 'Contratar azafata',
  },
  maquillaje: {
    dbRole: 'makeup',
    title: 'Maquilladoras y peluqueras para bodas y eventos',
    subtitle: 'Maquilladoras y peluqueras profesionales para novias, comuniones y galas en toda España.',
    seoTitle: 'Contratar maquilladora o peluquera para bodas y eventos | XPEAK',
    seoDesc: 'Directorio de maquilladoras y peluqueras para bodas, comuniones y eventos en España. Portfolios y precios reales.',
    cta: 'Contratar maquilladora o peluquera',
  },
  promotores: {
    dbRole: 'promotor',
    title: 'Promotores y RRPP para eventos',
    subtitle: 'Promotores, relaciones públicas y gestores de lista para clubs y eventos privados.',
    seoTitle: 'Contratar promotores y RRPP para eventos | XPEAK',
    seoDesc: 'Directorio de promotores y RRPP para clubs y eventos en España. Perfiles verificados y contacto directo.',
    cta: 'Contratar promotor',
  },
  camareros: {
    dbRole: 'staff',
    title: 'Camareros para bodas y eventos en España',
    subtitle: 'Camareros profesionales para bodas, comuniones, banquetes y eventos de empresa. Precio por jornada.',
    seoTitle: 'Contratar camareros para bodas y eventos en España | XPEAK',
    seoDesc: 'Directorio de camareros para bodas y eventos en España. Personal de sala verificado, precios visibles y contacto directo.',
    cta: 'Contratar camarero',
  },
  'grupo-musical': {
    dbRole: 'grupo-musical',
    title: 'Grupos musicales para bodas y eventos',
    subtitle: 'Bandas, cuartetos de cuerda, grupos de jazz y música en vivo para cualquier tipo de evento.',
    seoTitle: 'Contratar grupo musical para boda y eventos en España | XPEAK',
    seoDesc: 'Directorio de grupos musicales para bodas y eventos en España. Jazz, clásica, pop, flamenco. Precios reales y contacto directo.',
    cta: 'Contratar grupo musical',
  },
  'disco-movil': {
    dbRole: 'disco-movil',
    title: 'Disco móvil para bodas, comuniones y fiestas',
    subtitle: 'Sonido, luces y DJ montado en tu evento: bodas en finca, comuniones, verbenas, fiestas de pueblo y cumpleaños.',
    seoTitle: 'Contratar disco móvil para bodas y fiestas en España | XPEAK',
    seoDesc: 'Directorio de disco móvil para bodas, comuniones y fiestas de pueblo en España. Sonido, luces y DJ, precios reales y contacto directo.',
    cta: 'Pedir presupuesto',
  },
  animador: {
    dbRole: 'animador',
    title: 'Animadores y entertainer para eventos',
    subtitle: 'Animadores infantiles y de adultos para cumpleaños, comuniones, bodas y eventos de empresa.',
    seoTitle: 'Contratar animador para eventos en España | XPEAK',
    seoDesc: 'Directorio de animadores para bodas, comuniones y fiestas en España. Perfiles verificados, precios reales y contacto directo.',
    cta: 'Contratar animador',
  },
  mago: {
    dbRole: 'mago',
    title: 'Magos para eventos y bodas en España',
    subtitle: 'Magos para cumpleaños, comuniones, bodas y eventos de empresa: magia de cerca y shows en escenario.',
    seoTitle: 'Contratar mago para eventos y bodas en España | XPEAK',
    seoDesc: 'Directorio de magos para bodas, comuniones y eventos en España. Magia close-up y shows escénicos. Precios reales.',
    cta: 'Contratar mago',
  },
  'photo-booth': {
    dbRole: 'photo-booth',
    title: 'Photo Booth para bodas y eventos',
    subtitle: 'Cabinas de fotos, photo booth 360 y espejos glamour para bodas, comuniones y eventos de empresa.',
    seoTitle: 'Alquilar Photo Booth para boda y eventos en España | XPEAK',
    seoDesc: 'Directorio de photo booth para bodas y eventos en España. Clásico, 360 y espejo glamour. Precios desde 300€, contacto directo.',
    cta: 'Alquilar photo booth',
  },
  catering: {
    dbRole: 'catering',
    title: 'Catering y chefs para eventos',
    subtitle: 'Catering completo, chefs privados, barra de cócteles y showcooking para bodas y eventos de empresa.',
    seoTitle: 'Contratar catering para bodas y eventos en España | XPEAK',
    seoDesc: 'Directorio de catering y chefs para bodas y eventos en España. Menús por persona, barra libre y showcooking. Precios reales.',
    cta: 'Pedir presupuesto',
  },
  'food-truck': {
    dbRole: 'food-truck',
    title: 'Food trucks para bodas y eventos',
    subtitle: 'Food trucks de hamburguesas, tacos, pizza, café y cocina del mundo para bodas, festivales, eventos de empresa y fiestas privadas.',
    seoTitle: 'Alquilar Food Truck para bodas y eventos en España | XPEAK',
    seoDesc: 'Directorio de food trucks para bodas, festivales y eventos de empresa en España. Hamburguesas, tacos, pizza y más. Contacto directo y precios reales.',
    cta: 'Pedir presupuesto',
  },
  humorista: {
    dbRole: 'humorista',
    title: 'Humoristas y monologuistas para eventos',
    subtitle: 'Cómicos y monologuistas para bodas, cenas de empresa y eventos privados en toda España.',
    seoTitle: 'Contratar humorista para eventos en España | XPEAK',
    seoDesc: 'Directorio de humoristas y monologuistas para bodas y eventos en España. Shows a medida, precios reales y contacto directo.',
    cta: 'Contratar humorista',
  },
  bailarin: {
    dbRole: 'bailarin',
    title: 'Bailarines, compañías de danza e instructores',
    subtitle: 'Shows de baile, coreografías, flamenco y gogós para eventos, e instructores de salsa, bachata y kizomba para clases.',
    seoTitle: 'Contratar bailarines e instructores de baile en España | XPEAK',
    seoDesc: 'Directorio de bailarines, compañías de danza e instructores de salsa y bachata para eventos y clases en España. Flamenco, urbano y coreografías a medida.',
    cta: 'Contratar bailarín',
  },
  speaker: {
    dbRole: 'speaker',
    title: 'Speakers y maestros de ceremonias',
    subtitle: 'Presentadores, maestros de ceremonias y ponentes para bodas, galas, congresos y eventos corporativos.',
    seoTitle: 'Contratar speaker y maestro de ceremonias en España | XPEAK',
    seoDesc: 'Directorio de speakers, presentadores y MCs para bodas y eventos en España. Perfiles verificados y contacto directo.',
    cta: 'Contratar speaker',
  },
  vestuario: {
    dbRole: 'vestuario',
    title: 'Personal shopper y vestuario para eventos',
    subtitle: 'Personal shoppers y profesionales de vestuario para novias, artistas y producciones: no confundir con maquillaje/peluquería.',
    seoTitle: 'Contratar personal shopper y vestuario para bodas y eventos en España | XPEAK',
    seoDesc: 'Directorio de personal shoppers y profesionales de vestuario en España. Novias, artistas y producciones. Contacto directo.',
    cta: 'Contratar personal shopper',
  },
  'wedding-planner': {
    dbRole: 'event_manager',
    title: 'Wedding planners y coordinadores/as de eventos',
    subtitle: 'Wedding planners y coordinadores/as de eventos para bodas, comuniones y celebraciones en toda España.',
    seoTitle: 'Contratar wedding planner para tu boda en España | XPEAK',
    seoDesc: 'Directorio de wedding planners y coordinadores/as de eventos en España. Organización integral de bodas y celebraciones. Precios reales y contacto directo.',
    cta: 'Contratar wedding planner',
  },
  'diseno-grafico': {
    dbRole: 'design',
    title: 'Diseño gráfico y visuales para eventos',
    subtitle: 'Diseñadores gráficos, invitaciones, cartelería y identidad visual para bodas y eventos de empresa.',
    seoTitle: 'Contratar diseño gráfico para bodas y eventos en España | XPEAK',
    seoDesc: 'Directorio de diseñadores gráficos para bodas y eventos en España. Invitaciones, cartelería y visuales a medida. Contacto directo.',
    cta: 'Contratar diseñador',
  },
  'tecnico-sonido': {
    dbRole: 'tecnico',
    title: 'Técnicos de sonido, iluminación y montaje',
    subtitle: 'Técnicos de sonido, iluminación y montaje de escenario para bodas, festivales, salas y eventos de empresa. Con equipo propio o solo mano de obra.',
    seoTitle: 'Contratar técnico de sonido y montaje para eventos en España | XPEAK',
    seoDesc: 'Directorio de técnicos de sonido, iluminación y montaje de escenario en España. Perfiles reales, tarifa por jornada y contacto directo.',
    cta: 'Contratar técnico',
  },
  'alquiler-equipos': {
    dbRole: 'alquiler',
    title: 'Alquiler de equipos para eventos',
    subtitle: 'Sonido y equipo de DJ, backline, luces y efectos, pantallas, fotomatón, escenarios, carpas y mobiliario. Para organizadores y para DJs, músicos, fotógrafos y demás profesionales que necesitan material extra.',
    seoTitle: 'Alquiler de equipos para eventos: sonido, DJ, luces y fotomatón | XPEAK',
    seoDesc: 'Alquiler de equipos para eventos en España: sonido, equipo de DJ, backline, luces, fotomatón, escenarios y mobiliario. Precio por día y contacto directo.',
    cta: 'Pedir disponibilidad',
  },
  navidad: {
    dbRole: 'navidad',
    title: 'Reyes Magos, Baltasar y Papá Noel',
    subtitle: 'Todavía no hay personajes navideños en XPEAK. Si trabajas de Rey Mago, Baltasar o Papá Noel, publica tu perfil y aparecerás aquí cuando te busquen.',
    seoTitle: 'Reyes Magos y Papá Noel: publica tu perfil | XPEAK',
    seoDesc: '¿Trabajas de Rey Mago, Baltasar o Papá Noel? Publica tu perfil en XPEAK para que te encuentren empresas, colegios y familias.',
    cta: 'Pedir disponibilidad',
  },
  limpieza: {
    dbRole: 'limpieza',
    title: 'Servicios de limpieza para eventos',
    subtitle: 'Limpieza antes, durante y después de bodas, fiestas y eventos de empresa: locales, salas, fincas, cocinas y recogida de residuos. Contacto directo con quien limpia.',
    seoTitle: 'Servicios de limpieza para eventos y locales | XPEAK',
    seoDesc: 'Directorio de servicios de limpieza para eventos: limpieza post-evento, de locales, salas y fincas. Precio por hora o por servicio y contacto directo.',
    cta: 'Pedir presupuesto',
  },
  'locales-eventos': {
    dbRole: 'local_eventos',
    title: 'Locales y fincas para eventos',
    subtitle: 'Discotecas, salas, terrazas y fincas para bodas, cumpleaños, despedidas y eventos de empresa en toda España. Contacto directo con quien gestiona el espacio.',
    seoTitle: 'Alquiler de locales y fincas para eventos en España | XPEAK',
    seoDesc: 'Directorio de locales, salas y fincas para alquilar en tu evento: bodas, cumpleaños, despedidas y eventos de empresa. Aforo, precio y contacto directo.',
    cta: 'Contratar este local',
  },
};

// Rol de BD → slug de /directorio/:slug. Gana la PRIMERA entrada de cada
// dbRole y se saltan los subdirectorios 'only' (emergentes): con
// Object.fromEntries ganaba la última, y dbRole 'dj' apuntaba a
// 'djs-emergentes' — el buscador de la portada mandaba a quien buscaba "DJ"
// al directorio que solo enseña DJs que empiezan (29 sep 2026).
const DIRECTORIO_SLUG_POR_ROL: Record<string, string> = {};
for (const [slug, cfg] of Object.entries(ROLE_CONFIG)) {
  if (cfg.experienceLevel === 'only' || DIRECTORIO_SLUG_POR_ROL[cfg.dbRole]) continue;
  DIRECTORIO_SLUG_POR_ROL[cfg.dbRole] = slug;
}
export const directorioSlugDeRol = (role: string | null | undefined): string =>
  DIRECTORIO_SLUG_POR_ROL[canonicalRole(role) ?? ''] ?? 'dj';

export const ALL_ROLES = [
  { slug: 'dj', label: 'DJs' },
  { slug: 'fotografo', label: 'Media & Contenido' },
  { slug: 'staff', label: 'Camareros' },
  { slug: 'azafata', label: 'Azafatas' },
  { slug: 'maquillaje', label: 'Maquillaje y Peluquería' },
  { slug: 'promotores', label: 'Promotores' },
  { slug: 'catering', label: 'Catering' },
  { slug: 'food-truck', label: 'Food Trucks' },
  { slug: 'grupo-musical', label: 'Grupos' },
  { slug: 'disco-movil', label: 'Disco Móvil' },
  { slug: 'animador', label: 'Animadores Infantiles' },
  { slug: 'mago', label: 'Magos & Ilusionismo' },
  { slug: 'humorista', label: 'Humoristas & Monólogos' },
  { slug: 'bailarin', label: 'Bailarines & Danza' },
  { slug: 'speaker', label: 'Speakers' },
  { slug: 'vestuario', label: 'Personal Shopper & Vestuario' },
  { slug: 'photo-booth', label: 'Photo Booth' },
  { slug: 'wedding-planner', label: 'Wedding Planners' },
  { slug: 'diseno-grafico', label: 'Diseño Gráfico' },
  { slug: 'tecnico-sonido', label: 'Técnicos de Sonido y Montaje' },
  { slug: 'alquiler-equipos', label: 'Alquiler de Equipos' },
  { slug: 'limpieza', label: 'Servicio de Limpieza' },
  { slug: 'navidad', label: 'Especial Navidad' },
  { slug: 'locales-eventos', label: 'Locales para eventos' },
];

// Antes esta lista tenia 7 ciudades escritas a mano: quien vivia en A Coruña,
// Pontevedra, Salamanca, Guadalajara, Murcia, Palma o Benidorm no era ni
// seleccionable en el filtro. Se usa la lista compartida de regions.ts.
const CITIES = ['Todas', ...ALL_CITIES];
// 9 dic 2026: en el móvil eran ~125 botones de ciudad en una fila. A la vista
// quedan las grandes; el resto, en un desplegable.
const CIUDADES_VISIBLES = ['Todas', 'Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Málaga', 'Bilbao'];
// Oficio del directorio → servicio del formulario del particular.
const SERVICIO_PARTICULAR: Record<string, string> = {
  dj: 'DJ', fotografo: 'Fotógrafo / vídeo', staff: 'Camareros', azafata: 'Azafatas', catering: 'Catering',
  'food-truck': 'Food truck', 'grupo-musical': 'Música en directo', 'disco-movil': 'Disco móvil',
  animador: 'Animación', mago: 'Animación', 'alquiler-equipos': 'Alquiler de equipo', limpieza: 'Limpieza',
};
// En el móvil cada tarjeta mide ~700 px: se enseñan de 12 en 12.
const POR_TANDA_MOVIL = 12;

// El filtro de ciudad se leía solo del estado local, así que un enlace directo
// a ?ciudad=madrid (o un crawler, que no hace clic) veía SIEMPRE 'Todas' y se
// le servían perfiles de otras provincias como si fueran de la suya. Se
// normaliza contra CITIES para no aceptar valores arbitrarios de la URL.
export function cityFromParam(raw: string | null): string {
  if (!raw) return 'Todas';
  const norm = (v: string) => v.trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return CITIES.find(c => norm(c) === norm(raw)) ?? 'Todas';
}

// Sugerencias de categorías relacionadas cuando una queda sin resultados —
// agrupadas por tipo de necesidad, no alfabético, para que la sugerencia tenga sentido real.
const RELATED_ROLES: Record<string, string[]> = {
  dj: ['disco-movil', 'grupo-musical', 'tecnico-sonido', 'alquiler-equipos'],
  mago: ['animador', 'humorista', 'bailarin'],
  animador: ['mago', 'humorista', 'bailarin'],
  humorista: ['mago', 'speaker', 'animador'],
  speaker: ['humorista', 'wedding-planner'],
  bailarin: ['animador', 'grupo-musical', 'dj'],
  'grupo-musical': ['dj', 'disco-movil', 'bailarin'],
  'disco-movil': ['dj', 'grupo-musical', 'alquiler-equipos'],
  fotografo: ['photo-booth', 'diseno-grafico'],
  'photo-booth': ['fotografo', 'diseno-grafico'],
  'diseno-grafico': ['photo-booth', 'fotografo'],
  'wedding-planner': ['speaker', 'catering', 'vestuario'],
  vestuario: ['maquillaje', 'wedding-planner'],
  maquillaje: ['vestuario', 'fotografo'],
  catering: ['food-truck', 'staff', 'wedding-planner'],
  'food-truck': ['catering', 'dj', 'locales-eventos'],
  staff: ['azafata', 'catering'],
  azafata: ['staff', 'promotores'],
  promotores: ['staff', 'dj'],
  'tecnico-sonido': ['alquiler-equipos', 'dj', 'grupo-musical'],
  'alquiler-equipos': ['dj', 'tecnico-sonido', 'grupo-musical', 'photo-booth'],
  'locales-eventos': ['dj', 'catering', 'food-truck', 'staff'],
};
const DEFAULT_RELATED = ['dj', 'fotografo', 'staff'];

const fmt = (n: number | null) => n ? `${n}€/h` : null;

// Solo mostramos "actualizado hace X" si es reciente (últimos 30 días) — un dato
// viejo sería contraproducente, así que se omite en vez de mostrar algo negativo.
function recentUpdateLabel(updatedAt: string | null): string | null {
  if (!updatedAt) return null;
  const diffMs = Date.now() - new Date(updatedAt).getTime();
  const days = Math.floor(diffMs / 86400000);
  if (days < 0 || days > 30) return null;
  if (days === 0) {
    const hours = Math.floor(diffMs / 3600000);
    if (hours < 1) return 'Actualizado hace unos minutos';
    return `Actualizado hace ${hours}h`;
  }
  if (days === 1) return 'Actualizado ayer';
  return `Actualizado hace ${days} días`;
}

// Valoraciones aprobadas de un conjunto de perfiles. Vive en su propia consulta
// para que el listado pueda pintarse sin esperarla (ver comentario dentro de
// fetchDirectorioProfiles). Devuelve nota media y número de reseñas por usuario.
export async function fetchRatings(userIds: string[]): Promise<Record<string, { avg: number; count: number }>> {
  if (userIds.length === 0) return {};
  const { data } = await supabase
    .from('reviews')
    .select('reviewed_user_id, rating')
    .eq('approved', true)
    .in('reviewed_user_id', userIds);

  const acc = new Map<string, { sum: number; count: number }>();
  (data ?? []).forEach((r: any) => {
    if (!r.reviewed_user_id) return;
    const e = acc.get(r.reviewed_user_id) || { sum: 0, count: 0 };
    e.sum += r.rating;
    e.count += 1;
    acc.set(r.reviewed_user_id, e);
  });

  const out: Record<string, { avg: number; count: number }> = {};
  acc.forEach((v, k) => { out[k] = { avg: Math.round((v.sum / v.count) * 10) / 10, count: v.count }; });
  return out;
}

const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// La landing enlaza "Reggaeton" y el perfil guarda "Reggaetón": el filtro
// pide a la BD todas las grafías del catálogo que coinciden sin tildes.
function variantesGenero(genero: string): string[] {
  const clave = sinTildes(genero);
  return Array.from(new Set([genero, ...DJ_GENRES.filter(g => sinTildes(g) === clave)]));
}

export async function fetchDirectorioProfiles(dbRole: string, city: string, experienceLevel?: 'only' | 'exclude', genero?: string | null): Promise<DirProfile[]> {
  // Alias de rol (staff/camarero, makeup/peluqueria) desde el canon compartido
  // en lib/constants — antes estaba duplicado aquí, en el prerender y en el
  // panel de empresario, y las tres copias podían divergir.
  const dbRoles = expandRole(dbRole);
  // Match por el array `roles` (overlaps) O por el `role` singular — algunos
  // perfiles reales tienen roles:[] pero role con valor (p.ej. altas antiguas),
  // y quedaban fuera del feed aunque sí salen en el directorio clásico.
  const orFilter = dbRoles.map(r => `role.eq.${r}`).join(',') + ',' + dbRoles.map(r => `roles.cs.{${r}}`).join(',');
  let q = supabase
    .from('profiles')
    .select('user_id, display_name, role, roles, specialty, zone, photo_url, directorio_ok, bio_video_url, video_session_urls, hourly_rate, bio, is_flash_active, is_verified, is_seed, score, subscription_tier, ficha3d_url, ficha3d_foto, ficha3d_off, fast_responder_count, audio_embed_url, audio_session_urls, production_urls, portfolio_urls, updated_at, created_at, experience_level, show_new_badge')
    .or(orFilter)
    // Un empresario que tenga esta categoria en su array `roles` (segundo
    // oficio marcado por error o dato legacy) hace match por roles.cs — se
    // excluye porque busca y contrata, no le contratan (caso real: MAGIG
    // DREAMS, 12 sep 2026, salia listado en /magos siendo una empresa).
    .neq('role', 'empresario')
    .not('display_name', 'is', null)
    // La foto se filtra AQUÍ, antes del límite (10 nov 2026). Antes se pedían
    // los 60 de más score y la foto se miraba después: con 88 perfiles de DJ,
    // 14 DJs con foto y score 0 (los recién llegados, como Dj Pele) no salían
    // nunca en /directorio/dj. El límite queda holgado sobre el inventario.
    .or(PHOTO_GATE_OR)
    .order('score', { ascending: false })
    .limit(300) as any;

  // Emergentes: mismo criterio que DirectoryView.tsx (dashboard). 'only' aísla
  // el directorio público /directorio/emergentes, 'exclude' saca a los
  // emergentes de /directorio/dj para no mezclarlos con profesionales.
  if (experienceLevel === 'only') q = q.eq('experience_level', 'emergente');
  else if (experienceLevel === 'exclude') q = q.is('experience_level', null);

  // Coincide por la zona literal (el pueblo escrito) O por city_ref, la ciudad
  // grande de referencia que deriva la BD: asi quien vive en un pueblo aparece
  // en la busqueda de su ciudad grande sin falsear su ficha.
  if (city !== 'Todas') q = q.or(`zone.ilike.%${city}%,city_ref.eq.${city}`);

  // Una familia del filtro (House, Comercial...) pide todos sus estilos; un
  // estilo suelto (chips de /contratar-dj) sigue pidiendo sus grafías.
  if (genero) {
    const fam = familiaPorLabel(genero);
    q = q.overlaps('genres', fam ? grafiasFamilia(fam) : variantesGenero(genero));
  }

  // El toggle "Perfil público en el directorio" (Ajustes) debe tener efecto
  // real aquí. Se aplica como filtro de consulta y no en la RLS: 20260822d
  // quitó a propósito el gate de completitud de la policy porque ocultaba
  // perfiles de golpe. Si la migración 20260829b aún no está aplicada la
  // columna no existe y la consulta falla, así que se reintenta sin el filtro.
  let { data, error } = await q.or('is_public.is.null,is_public.eq.true');
  if (error) ({ data, error } = await q);
  if (error) throw error;
  // Por rol principal o, con 2 oficios como mucho, por uno adicional (lib/rolesVisibles).
  data = (data ?? []).filter((p: { role?: string | null; roles?: string[] | null }) => apareceEnRol(p, dbRoles));

  // Sin foto no se publica, con carácter retroactivo desde el 16 sep 2026:
  // el aviso "sube tu foto" (profile_incomplete_reminder) ya se envió a
  // todos los perfiles incompletos existentes (2-15 sep 2026) y se cerró el
  // plazo. Antes esto solo aplicaba a altas nuevas y dejaba visibles
  // indefinidamente a los perfiles previos sin foto.
  const noPhotoGated = (data ?? []).filter((p: any) => passesPhotoGate(p) || p.role === 'empresario');

  const filtered = noPhotoGated;

  // Las valoraciones NO se piden aquí. Antes iban en un await encadenado
  // (necesita los user_id de la consulta anterior), así que el listado no
  // pintaba hasta terminar los dos viajes: medido con Chrome en 4G, perfiles
  // 958ms y después reviews 1166ms. Como el orden de las tarjetas no depende
  // de la nota (ordena por foto, early adopter, verificado, completitud y
  // score), las tarjetas salen ya con los perfiles y la estrella se rellena
  // cuando llega su propia consulta, en paralelo. Ver useDirectorioRatings.
  const enriched = filtered.filter((p: any) => p.display_name?.trim().length > 1)
    .map((p: any) => ({ ...p, avgRating: 0, reviewCount: 0 }));
  // Foto → perfil completo → rotación diaria entre los completos (verificado y
  // score solo desempatan por debajo del máximo). Ver compararDirectorio en
  // dailyRotation.ts.
  enriched.sort((a: any, b: any) => compararDirectorio(a, b));
  // Una tarjeta por cuenta (Dj eloy, 14 oct 2026: 4 perfiles en la misma
  // cuenta salían repetidos). Se queda la primera tras ordenar.
  return enriched.filter((p: any, i: number, arr: any[]) => !p.user_id || arr.findIndex((q: any) => q.user_id === p.user_id) === i);
}

// Trae TODOS los perfiles públicos en un solo viaje y los agrupa por rol
// canónico en el cliente — usado por el feed "Todos" de /descubrir, que antes
// lanzaba una consulta a Supabase POR CADA rol (17 en paralelo) para luego
// intercalar: medido con Chrome DevTools, cada una tardaba 683-794ms y el
// feed no pintaba nada hasta que terminaba la más lenta (render delay 946ms
// de un LCP de 969ms). Con inventario de esta escala (decenas de perfiles) un
// solo SELECT sin filtro de rol trae lo mismo con 1 round-trip en vez de 17.
export async function fetchAllDirectorioProfilesByRole(city: string): Promise<Record<string, DirProfile[]>> {
  // Sin `.order('score')` a propósito: el único índice disponible es
  // idx_profiles_role_score (role, score desc) — sirve para "role = X ORDER BY
  // score" pero no para un ORDER BY score sin filtro de role, que fuerza un
  // sort completo de la tabla en Postgres. Medido en producción: la primera
  // versión de esta query (con order + limit 1000) tardó 2.573ms, MÁS que las
  // 17 consultas por-rol combinadas que sustituye. Con el inventario actual
  // (decenas de perfiles) ordenar en el cliente es gratis; si esto se
  // convierte en cuello de botella con más volumen, crear un índice sin
  // columna `role` en vez de reintroducir el ORDER BY en BD.
  let q = supabase
    .from('profiles')
    .select('user_id, display_name, role, roles, genres, specialty, zone, photo_url, directorio_ok, bio_video_url, video_session_urls, hourly_rate, bio, is_flash_active, is_verified, is_seed, score, subscription_tier, ficha3d_url, ficha3d_foto, ficha3d_off, fast_responder_count, audio_embed_url, audio_session_urls, production_urls, portfolio_urls, updated_at, created_at, city_ref')
    .not('display_name', 'is', null)
    .limit(1000) as any;

  if (city !== 'Todas') q = q.or(`zone.ilike.%${city}%,city_ref.eq.${city}`);

  let { data, error } = await q.or('is_public.is.null,is_public.eq.true');
  if (error) ({ data, error } = await q);
  if (error) throw error;

  // Sin foto no se publica, retroactivo desde el 16 sep 2026 (ver el otro
  // uso de este filtro más arriba en este archivo para el motivo).
  const noPhotoGated = (data ?? []).filter((p: any) => passesPhotoGate(p) || p.role === 'empresario');

  const filtered = noPhotoGated
    .filter((p: any) => p.display_name?.trim().length > 1);

  const enriched = filtered.map((p: any) => ({ ...p, avgRating: 0, reviewCount: 0 }));
  // Mismo orden que fetchDirectorioProfiles (compararDirectorio).
  enriched.sort((a: any, b: any) => compararDirectorio(a, b));

  const byRole: Record<string, DirProfile[]> = {};
  for (const p of enriched) {
    // Un empresario no debe aparecer en ningun feed de oficio aunque tenga
    // ese oficio en `roles` (dato legacy o marcado por error): busca y
    // contrata, no le contratan (caso real: MAGIG DREAMS, 12 sep 2026).
    if (p.role === 'empresario') continue;
    // Un perfil puede declarar varios roles (array `roles`): entra en el feed
    // de cada uno, igual que hacía la consulta por-rol original (roles.cs.{r}).
    const canon = new Set<string>();
    const primary = canonicalRole(p.role);
    if (primary) canon.add(primary);
    if (Array.isArray(p.roles)) for (const r of p.roles) {
      const c = canonicalRole(r);
      if (c) canon.add(c);
    }
    for (const c of canon) {
      const lista = (byRole[c] ??= []);
      // Una tarjeta por cuenta en cada oficio (perfiles duplicados, ver arriba).
      if (p.user_id && lista.some((q: any) => q.user_id === p.user_id)) continue;
      lista.push(p);
    }
  }
  return byRole;
}

// Un slug que no existe (p.ej. /directorio/media, el rol de BD en vez del
// slug 'fotografo' — lo publicaban los breadcrumbs de PublicProfile) pintaba
// en silencio el directorio de DJs con la URL equivocada. Se redirige al slug
// real. Va en un componente aparte para no romper el orden de hooks.

export default function DirectorioPublico() {
  const { rol } = useParams<{ rol: string }>();
  const { search } = useLocation();
  if (rol && !ROLE_CONFIG[rol]) {
    return <Navigate to={`/directorio/${directorioSlugDeRol(rol)}${search}`} replace />;
  }
  return <DirectorioPublicoContenido />;
}

function DirectorioPublicoContenido() {
  const { rol } = useParams<{ rol: string }>();
  const config = ROLE_CONFIG[rol ?? 'dj'] ?? ROLE_CONFIG.dj;

  const [searchParams, setSearchParams] = useSearchParams();
  const city = cityFromParam(searchParams.get('ciudad'));
  // Presente solo cuando el buscador de portada no reconoció el término
  // (resolverVistaDeBusqueda devolvió null) y aterrizó aquí por el fallback
  // a DJ: antes no se avisaba de nada y parecía que "todo lleva a DJs".
  const unmatchedQuery = searchParams.get('q');
  // Género de DJ: llega desde los chips de /contratar-dj. Solo aplica a
  // directorios de DJs; en otras categorías nadie tiene `genres`.
  const genero = config.dbRole === 'dj' ? (searchParams.get('genero')?.trim().slice(0, 60) || null) : null;
  const quitarGenero = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('genero');
    setSearchParams(next, { replace: true });
  };
  // La ciudad vive en la URL, no en useState: así el enlace es compartible,
  // el botón atrás funciona y el HTML servido a Google corresponde al filtro.
  const setCity = (c: string) => {
    const next = new URLSearchParams(searchParams);
    if (c === 'Todas') next.delete('ciudad');
    else next.set('ciudad', c);
    setSearchParams(next, { replace: true });
  };
  const [bookingPro, setBookingPro] = useState<DirProfile | null>(null);
  const [showMultiRequest, setShowMultiRequest] = useState(false);
  const [pedirParticular, setPedirParticular] = useState(false);
  // "Solicitar presupuesto" de una tarjeta sin cuenta (10 dic 2026): solo a ese profesional.
  const [pedirDirecto, setPedirDirecto] = useState<DirProfile | null>(null);
  const [visiblesMovil, setVisiblesMovil] = useState(POR_TANDA_MOVIL);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const { items: cartItems } = useEventCart();
  const { user, loading: authLoading } = useAuth();

  // Pedir presupuesto: con cuenta, a varios de golpe; sin cuenta, el formulario
  // del particular (antes mandaba al registro de empresa).
  const pedirPresupuesto = () => {
    if (user) { setShowMultiRequest(true); return; }
    setPedirParticular(true);
  };

  // Durante el prerender de build, __PRERENDER_DIRECTORIO__ trae los perfiles
  // ya resueltos: renderToString es síncrono y no espera al fetch, así que sin
  // esto el HTML servido al crawler sale SIN profesionales ni enlaces a /p/
  // (medido: 0 enlaces frente a los 6 de las páginas de ciudad). Además la
  // foto del primer perfil es el elemento LCP, y al inyectarla React tras
  // hidratar se descubría 1,7 s tarde. En el navegador la variable no existe
  // y el comportamiento es exactamente el de antes.
  const prerendered = typeof globalThis !== 'undefined'
    ? (globalThis as any).__PRERENDER_DIRECTORIO__ as any[] | undefined
    : undefined;

  const { data: baseProfiles = [], isLoading: loading, isError: fetchError, refetch } = useQuery({
    queryKey: ['directorio-publico', config.dbRole, city, config.experienceLevel, genero],
    queryFn: () => fetchDirectorioProfiles(config.dbRole, city, config.experienceLevel, genero),
    staleTime: 60_000,
    gcTime: 10 * 60_000,
    // Los datos del prerender son de build time, así que solo sirven para la
    // vista inicial (sin filtro de ciudad): en cuanto se filtra, la queryKey
    // cambia y react-query pide los de esa ciudad con normalidad.
    //
    // initialDataUpdatedAt: 0 los marca como ya caducados, así que pintan al
    // instante (sin spinner ni round-trip en la carga inicial) pero se
    // revalidan en segundo plano — el usuario ve el listado de inmediato y, si
    // alguien se dio de alta después del último build, aparece al refrescarse
    // sin que la primera pintura tenga que esperar a la red.
    ...(prerendered?.length && city === 'Todas' && !genero
      ? { initialData: prerendered, initialDataUpdatedAt: 0 }
      : {}),
  });

  // Las valoraciones llegan por separado para no retrasar el listado. Mientras
  // no estén, las tarjetas se ven completas salvo la estrella.
  const profileIds = baseProfiles.map((p: any) => p.user_id).filter(Boolean);
  const { data: ratings } = useQuery({
    queryKey: ['directorio-ratings', profileIds],
    queryFn: () => fetchRatings(profileIds),
    enabled: profileIds.length > 0,
    staleTime: 60_000,
    gcTime: 10 * 60_000,
  });

  // DJs con un set en el podio de los más escuchados: arriba y con medalla.
  const podio = usePodioSets();
  const puestos = useMemo(() => (config.dbRole === 'dj' ? puestosPorDj(podio) : new Map<string, Puesto>()), [podio, config.dbRole]);
  const setsPodio = useMemo(() => mejorSetPorDj(config.dbRole === 'dj' ? podio : []), [podio, config.dbRole]);

  const { directos } = useDirectoAhora();
  const idsEnDirecto = useMemo(() => new Set(directos.map(d => d.user_id)), [directos]);

  const profiles = useMemo(
    () => {
      // Una tarjeta por cuenta también con los datos del prerender, que no pasan por el filtro de
      // fetchDirectorioProfiles: Dj eloy (2 fichas, 1 cuenta) salía repetido y primero (18 dic 2026).
      const unicos = baseProfiles.filter((p: any, i: number, arr: any[]) => !p.user_id || arr.findIndex((q: any) => q.user_id === p.user_id) === i);
      const ordenados = subirPodio(ratings
        ? unicos.map((p: any) => {
            const r = ratings[p.user_id];
            return r ? { ...p, avgRating: r.avg, reviewCount: r.count } : p;
          })
        : unicos, (p: any) => p.user_id, puestos);
      // Tras el podio: ganador del concurso 4.º, Luceral 5.º y los de mejores fotos repartidos (ver podio.ts).
      const fijados = config.dbRole === 'grupo-musical'
        ? conVideoPrimero(ordenados, (p: any) => !!videoDeFicha(p.bio_video_url, p.video_session_urls))
        : config.dbRole === 'dj' ? fijarDestacadosDj(ordenados, (p: any) => p.user_id) : ordenados;
      // Último paso: quien está en directo sube al 4.º puesto mientras dura.
      return subirEnDirecto(fijados, (p: { user_id: string }) => p.user_id, idsEnDirecto);
    },
    [baseProfiles, ratings, puestos, config.dbRole, idsEnDirecto],
  );

  const canonical = `https://xpeak.es/directorio/${rol ?? 'dj'}`;
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Directorio', item: 'https://xpeak.es/directorio' },
      { '@type': 'ListItem', position: 3, name: config.title, item: canonical },
    ],
  };

  const initialFor = (name: string) => name.charAt(0).toUpperCase();

  // Lead centralizado: solo profesionales reales (sin perfiles de ejemplo).
  const realPros = profiles.filter(p => !(p as any).is_seed);


  // Ancla de precio real: rango min-max de tarifas publicadas en la
  // categoría, calculado sobre los perfiles ya cargados (sin query extra).
  // Da contexto a cada tarjeta individual — un precio suelto sin referencia
  // se percibe como arbitrario, un rango real ayuda a situarlo.
  const priceRange = (() => {
    const rates = realPros.map(p => p.hourly_rate).filter((r): r is number => typeof r === 'number' && r > 0);
    if (rates.length < 3) return null;
    return { min: Math.min(...rates), max: Math.max(...rates) };
  })();

  // 'peluqueria' se fusionó con 'maquillaje' en un único directorio —
  // redirige enlaces/índice viejos en vez de caer al fallback (DJs).
  if (rol === 'peluqueria') return <Navigate to="/directorio/maquillaje" replace />;

  // 'emergentes' se renombró a 'djs-emergentes' (16 sep 2026, minutos después
  // de su primer deploy) para dejar hueco a un futuro 'grupos-emergentes' sin
  // que ambos queden mal nombrados. Redirige por si algo ya la indexó/visitó.
  if (rol === 'emergentes') return <Navigate to="/directorio/djs-emergentes" replace />;

  return (
    <>
      <Helmet>
        <title>{config.seoTitle}</title>
        <meta name="description" content={config.seoDesc} />
        {/* El noindex de las categorías sin profesionales NO se pone aquí: el
            robots global de index.html gana en el HTML servido y Helmet no lo
            sustituye (mismo motivo documentado en prerender-content.mjs para
            CityLanding). Se reescribe en el prerender, que es lo que lee el
            crawler. */}
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={config.seoTitle} />
        <meta property="og:description" content={config.seoDesc} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#222' }}>
        {/* Nav */}
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto" style={{ borderBottom: '1px solid rgba(0,0,0,0.1)' }}>
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#1a1208' }}>X<span style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>PEAK</span></a>
          <div className="flex items-center gap-3">
            <a href="/" className="text-xs font-semibold hidden sm:flex items-center gap-1 transition-all hover:opacity-70" style={{ color: '#444' }}>← Inicio</a>
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#444' }}>Blog</a>
            <a href="/auth?role=profesional" className="text-xs font-bold hidden sm:block" style={{ color: '#444' }}>Soy profesional</a>
            {/* 9 dic 2026: era "Contratar ahora" y llevaba al registro de empresa.
                Sin cuenta se pide con el formulario del particular. */}
            <button type="button" onClick={pedirPresupuesto} className="px-3 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Pedir presupuesto</button>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          {unmatchedQuery && (
            <div className="mb-6 p-4 rounded-xl text-sm" style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.3)', color: '#444' }}>
              No encontramos "{unmatchedQuery}" como categoría. Te mostramos <strong>{config.title}</strong> mientras tanto — elige otra categoría abajo si buscabas algo distinto.
            </div>
          )}
          {/* Header */}
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#7a6216' }}>Directorio · XPEAK</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-3" style={{ color: '#111' }}>{config.title}</h1>
            <p className="text-sm leading-relaxed max-w-xl mb-2" style={{ color: '#333' }}>{config.subtitle}</p>
            {config === ROLE_CONFIG.dj && (
              <p className="text-sm leading-relaxed max-w-xl mb-2" style={{ color: '#333' }}>
                ¿Buscas DJ para eventos en la capital? Mira los <a href="/contratar-dj/madrid" className="underline font-semibold" style={{ color: '#8B6A00' }}>DJs de Madrid con precio</a>.
              </p>
            )}

            {/* La línea de precios y el botón de presupuesto múltiple dependen de
                los datos, que llegan ~0,8 s después: al insertarse empujaban las
                tarjetas de carga hacia abajo (CLS 0,31 en escritorio, auditoría
                15 oct 2026). Su hueco se reserva desde el primer pintado. */}
            <p className="text-xs font-bold mb-5 min-h-[1rem]" style={{ color: '#7a6216' }}>
              {priceRange ? `Precios en esta categoría: ${priceRange.min}€ - ${priceRange.max}€/h` : ''}
            </p>

            <div className="flex flex-wrap gap-2.5 min-h-[46px]">
              {realPros.length >= 2 && (
                <button onClick={pedirPresupuesto}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.02] active:scale-95"
                  style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 6px 20px rgba(212,175,55,0.3)' }}>
                  {/* Decía "1 formulario · N respuestas" con N = número de perfiles,
                      no de respuestas (9 dic 2026). */}
                  <Users size={16} /> Pide presupuesto a varios de golpe
                </button>
              )}
            </div>
          </div>

          {/* Tabs por rol */}
          <div className="relative mb-6">
            <div className="flex overflow-x-auto no-scrollbar gap-2 pb-1">
              {ALL_ROLES.filter(r => r.slug !== 'vestuario' || rol === 'vestuario').map(r => (
                <a key={r.slug} href={`/directorio/${r.slug}`}
                  className="px-3.5 min-h-[40px] inline-flex items-center rounded-full text-xs font-bold transition-all whitespace-nowrap flex-shrink-0"
                  style={r.slug === (rol ?? 'dj')
                    ? { background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }
                    : { background: '#ffffff', color: '#222', border: '1px solid rgba(0,0,0,0.12)' }
                  }>{r.label}</a>
              ))}
            </div>
            <div className="sm:hidden pointer-events-none absolute right-0 top-0 bottom-1 w-10 flex items-center justify-end"
              style={{ background: 'linear-gradient(to right, transparent, #FFFFFF 70%)' }}>
              <ChevronRight size={16} style={{ color: '#D4AF37' }} />
            </div>
          </div>

          {/* Filtro ciudad */}
          <div className="relative mb-8">
            <div className="flex overflow-x-auto no-scrollbar gap-2 pb-1">
              <span className="text-xs font-bold self-center flex-shrink-0" style={{ color: '#333' }}>Ciudad:</span>
              {[...CIUDADES_VISIBLES, ...(CIUDADES_VISIBLES.includes(city) ? [] : [city])].map(c => (
                <button key={c} onClick={() => setCity(c)}
                  className="px-3.5 min-h-[40px] inline-flex items-center rounded-lg text-xs font-medium transition-all whitespace-nowrap flex-shrink-0"
                  style={c === city
                    ? { background: 'rgba(212,175,55,0.12)', color: '#7a6216', border: '1px solid rgba(212,175,55,0.45)' }
                    : { background: '#ffffff', color: '#222', border: '1px solid rgba(0,0,0,0.1)' }
                  }>{c}</button>
              ))}
              <select aria-label="Otra ciudad" value="" onChange={e => { if (e.target.value) setCity(e.target.value); }}
                className="px-3 min-h-[40px] rounded-lg text-xs font-medium flex-shrink-0"
                style={{ background: '#ffffff', color: '#222', border: '1px solid rgba(0,0,0,0.1)' }}>
                <option value="">Otra ciudad…</option>
                {CITIES.filter(c => !CIUDADES_VISIBLES.includes(c)).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="sm:hidden pointer-events-none absolute right-0 top-0 bottom-1 w-10 flex items-center justify-end"
              style={{ background: 'linear-gradient(to right, transparent, #FFFFFF 70%)' }}>
              <ChevronRight size={16} style={{ color: '#D4AF37' }} />
            </div>
          </div>

          {/* Filtro estilo (solo DJs, 11 nov 2026): siempre visible bajo Ciudad. */}
          {config.dbRole === 'dj' && (
            <div className="relative -mt-5 mb-8">
              <div className="flex overflow-x-auto no-scrollbar gap-2 pb-1">
                <span className="text-xs font-bold self-center flex-shrink-0" style={{ color: '#333' }}>Estilo:</span>
                {[{ label: 'Todos' }, ...FAMILIAS_ESTILO, ...(genero && !familiaPorLabel(genero) ? [{ label: genero }] : [])].map(f => {
                  const on = f.label === 'Todos' ? !genero : (genero ?? '').toLowerCase() === f.label.toLowerCase();
                  return (
                    <button key={f.label} aria-pressed={on}
                      onClick={() => {
                        if (f.label === 'Todos') { quitarGenero(); return; }
                        const next = new URLSearchParams(searchParams);
                        next.set('genero', f.label);
                        setSearchParams(next, { replace: true });
                      }}
                      className="px-3.5 min-h-[40px] inline-flex items-center rounded-lg text-xs font-medium transition-all whitespace-nowrap flex-shrink-0"
                      style={on
                        ? { background: 'rgba(212,175,55,0.12)', color: '#7a6216', border: '1px solid rgba(212,175,55,0.45)' }
                        : { background: '#ffffff', color: '#222', border: '1px solid rgba(0,0,0,0.1)' }
                      }>{f.label}</button>
                  );
                })}
              </div>
              <div className="sm:hidden pointer-events-none absolute right-0 top-0 bottom-1 w-10 flex items-center justify-end"
                style={{ background: 'linear-gradient(to right, transparent, #FFFFFF 70%)' }}>
                <ChevronRight size={16} style={{ color: '#D4AF37' }} />
              </div>
              {genero && !loading && !fetchError && profiles.length > 0 && (
                <p className="text-xs mt-2" style={{ color: '#4b5563' }}>
                  {profiles.length} {profiles.length === 1 ? 'DJ' : 'DJs'} de {genero}
                </p>
              )}
            </div>
          )}

          {/* Grid de perfiles */}
          {fetchError && (
            <div className="p-12 rounded-2xl text-center" style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.1)' }}>
              <p className="text-sm font-bold mb-2">No se pudo cargar el directorio</p>
              <p className="text-xs mb-4" style={{ color: '#444' }}>Comprueba tu conexión y vuelve a intentarlo.</p>
              <button onClick={() => refetch()}
                className="px-4 py-2 rounded-xl text-xs font-bold"
                style={{ background: 'rgba(212,175,55,0.1)', color: '#7a6216', border: '1px solid rgba(212,175,55,0.35)' }}>
                Reintentar
              </button>
            </div>
          )}

          {/* Mismas columnas (1/2/3) y misma forma de tarjeta (aspect-card-photo)
              que el grid real de abajo — antes el skeleton usaba 2/3/4 columnas
              y una tarjeta compacta de avatar+texto, así que al llegar los
              datos reales el layout entero se reflowaba de golpe (medido: CLS
              0.07, salto de 419ms tras cargar). Igualar dimensiones deja el
              alto y el nº de columnas estables entre skeleton y contenido
              real, así solo cambia el contenido interno de cada tarjeta. */}
          {!fetchError && loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden flex flex-col bg-white animate-pulse" style={{ border: '1px solid rgba(0,0,0,0.1)' }}>
                  <div className="relative aspect-card-photo bg-black/5" />
                  <div className="p-3 sm:p-4 flex flex-col flex-1">
                    <div className="h-3 bg-black/5 rounded mb-2 w-3/4" />
                    <div className="h-2 bg-black/5 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!fetchError && !loading && profiles.length === 0 && genero && (
            <div className="p-12 rounded-2xl text-center" style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.1)' }}>
              <p className="text-sm font-bold mb-2">Aún no hay DJs de {genero}{city !== 'Todas' ? ` en ${city}` : ''}</p>
              <p className="text-xs mb-4" style={{ color: '#444' }}>Muchos DJs pinchan varios estilos. Míralos todos y pregúntales.</p>
              <div className="flex flex-col sm:flex-row justify-center gap-2">
                <button onClick={quitarGenero} className="px-4 py-2 rounded-xl text-xs font-bold"
                  style={{ background: 'rgba(212,175,55,0.1)', color: '#7a6216', border: '1px solid rgba(212,175,55,0.35)' }}>
                  Ver todos los DJs
                </button>
                <a href="/auth?mode=register&role=dj" className="px-4 py-2 rounded-xl text-xs font-bold"
                  style={{ background: '#ffffff', color: '#333', border: '1px solid rgba(0,0,0,0.12)' }}>
                  ¿Pinchas {genero}? Publica tu perfil
                </a>
              </div>
            </div>
          )}

          {!fetchError && !loading && profiles.length === 0 && !genero && city !== 'Todas' && (
            <div className="p-12 rounded-2xl text-center" style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.1)' }}>
              <p className="text-sm font-bold mb-2">Todavía no hay nadie en {city}</p>
              <p className="text-xs mb-4" style={{ color: '#444' }}>Pero muchos se desplazan. Míralos en el directorio completo.</p>
              <button onClick={() => setCity('Todas')} className="px-4 py-2 rounded-xl text-xs font-bold"
                style={{ background: 'rgba(212,175,55,0.1)', color: '#7a6216', border: '1px solid rgba(212,175,55,0.35)' }}>
                Ver todos
              </button>
            </div>
          )}

          {!fetchError && !loading && profiles.length === 0 && !genero && city === 'Todas' && (
            <div className="p-12 rounded-2xl text-center" style={{ background: '#ffffff', border: '1px solid rgba(212,175,55,0.3)' }}>
              <p className="text-sm font-black mb-2" style={{ color: '#111' }}>Categoría recién abierta</p>
              <p className="text-xs mb-5 max-w-sm mx-auto" style={{ color: '#444' }}>
                Estamos verificando los primeros perfiles. Si trabajas en este sector, este es el mejor momento: publícate y sal el primero en las búsquedas.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-2 mb-6">
                <a href={`/auth?mode=register&role=${config.dbRole}`} className="px-5 py-2.5 rounded-xl text-xs font-black"
                  style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                  Publicar mi perfil →
                </a>
              </div>
              {(() => {
                const related = (RELATED_ROLES[rol ?? ''] ?? DEFAULT_RELATED).filter(s => s !== rol);
                return (
                  <div className="pt-5" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-[0.75rem] font-bold uppercase tracking-wider mb-3" style={{ color: '#888' }}>
                      Mientras tanto, busca otros profesionales
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {related.map(slug => {
                        const r = ROLE_CONFIG[slug];
                        const label = ALL_ROLES.find(a => a.slug === slug)?.label ?? r?.title ?? slug;
                        if (!r) return null;
                        return (
                          <a key={slug} href={`/directorio/${slug}`} className="px-4 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105"
                            style={{ background: 'rgba(0,0,0,0.04)', color: '#333', border: '1px solid rgba(0,0,0,0.1)' }}>
                            {label}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {!fetchError && !loading && config.dbRole === 'grupo-musical' && (
            <FranjaDirectos grupos={profiles.flatMap((p: any) => {
              const video = videoDeFicha(p.bio_video_url, p.video_session_urls);
              return video && !p.is_seed ? [{ id: p.user_id, nombre: p.display_name, zona: p.zone || '', foto: p.photo_url, video }] : [];
            })} />
          )}

          {!fetchError && !loading && profiles.length > 0 && (
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-7`}>
              {profiles.map((p, i) => {
                // Fichas de DJ y grupos reservan 30 px a la izquierda para la funda de producciones (todas, para que no bailen).
                const conFunda = config.dbRole === 'dj' || config.dbRole === 'grupo-musical';
                const fundaUrls = conFunda && !p.is_seed ? produccionesDeFicha((p as any).production_urls) : [];
                const f3d = setsPodio.has(p.user_id) ? null : ficha3dDe(p.user_id, (p as any).subscription_tier, p.photo_url, undefined, { url: (p as any).ficha3d_url, foto: (p as any).ficha3d_foto, off: (p as any).ficha3d_off });
                const fotoNode = (<>
                  {p.photo_url && !imgErrors[p.user_id] ? (
                        // Las primeras tarjetas se ven sin hacer scroll y una de
                        // ellas es el elemento LCP. Con loading="lazy" el navegador
                        // no pedía la foto hasta tener el layout: medido, 918ms de
                        // espera para una imagen que se descarga en 0,8ms. Cargarlas
                        // con prioridad alta quita esa espera; el resto sigue lazy.
                        <img src={fotoOptimizada(p.photo_url, 600)} alt={p.display_name}
                          loading={i < 4 ? 'eager' : 'lazy'}
                          fetchPriority={i < 4 ? 'high' : undefined}
                          onError={() => setImgErrors(e => ({ ...e, [p.user_id]: true }))}
                          // Los retratos traen la cara en el tercio superior:
                          // centrar el recorte la dejaba a ras del borde.
                          className="w-full h-full object-cover"
                          style={{ objectPosition: '50% 10%' }}
                          ref={ajustarFotoCaptura} onLoad={e => ajustarFotoCaptura(e.currentTarget)} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl font-black"
                          style={{ background: 'linear-gradient(135deg,rgba(212,175,55,0.15),rgba(212,175,55,0.05))', color: '#D4AF37' }}>
                          {initialFor(p.display_name)}
                        </div>
                      )}
                </>);
                return (
                <div key={p.user_id} className={`relative flex flex-col ${i >= visiblesMovil ? 'max-sm:hidden' : ''}${f3d ? ' f3d-carta' : ''}${conFunda ? ' sm:pl-[30px]' : ''}`}>
                {/* La funda lateral es solo de escritorio; en móvil, ProduccionesMovil dentro de la foto. */}
                {fundaUrls.length > 0 && <div className="hidden sm:contents"><FundaProducciones urls={fundaUrls} djUserId={p.user_id} autor={p.display_name} foto={p.photo_url ? fotoOptimizada(p.photo_url, 100) : null} /></div>}
                <div className={setsPodio.has(p.user_id) ? `podio-marco podio-m${setsPodio.get(p.user_id)!.puesto} flex-1` : 'contents'}>
                <div className={`rounded-2xl ${f3d ? 'overflow-visible' : 'overflow-hidden'} flex flex-col flex-1 bg-white`}
                  style={{
                    border: '1px solid rgba(0,0,0,0.12)',
                    boxShadow: setsPodio.has(p.user_id) ? 'none' : esDestacado(p as any) ? ANILLO_DESTACADO : '0 2px 12px rgba(0,0,0,0.1)',
                  }}>

                  {/* Foto — tall on mobile (3:4), wide on desktop (4:3) */}
                  <div className="relative">
                  <a href={profileUrl(p)} className={`block relative aspect-card-photo ${f3d ? '' : 'overflow-hidden'}`}>
                    {f3d
                      ? <Ficha3dFoto r={f3d} nombre={p.display_name} radio={16} degradado>{fotoNode}</Ficha3dFoto>
                      : (
                    <div className="absolute inset-0">
                      {fotoNode}
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 45%)' }} />
                    </div>
                      )}
                    {/* Sobre la foto solo "Disponible" (1 dic 2026, Daniel: un verificado,
                        disponible, rápido y Premium llegaba a 4-5 etiquetas). Verificado,
                        Destacado y Responde rápido van junto al nombre. */}
                    {(p as any).is_seed ? (
                      <span className={`absolute top-2.5 left-2.5 ${f3d ? 'z-[4]' : 'z-10'} flex items-center gap-1 px-2 py-1 rounded-full text-[0.75rem] font-black`}
                        style={{ background: 'rgba(0,0,0,0.65)', color: '#fff' }}>
                        Perfil de ejemplo
                      </span>
                    ) : p.is_flash_active ? (
                      <span className={`absolute top-2.5 left-2.5 ${f3d ? 'z-[4]' : 'z-10'} flex items-center gap-1 px-2 py-1 rounded-full text-[0.75rem] font-black`}
                        style={{ background: '#15803d', color: '#fff' }}>
                        <Zap size={10} fill="#fff" /> Disponible
                      </span>
                    ) : null}
                    {/* Price overlay — desktop only */}
                    <div className={`absolute right-2.5 z-10 hidden sm:block ${setsPodio.has(p.user_id) ? 'bottom-12' : 'bottom-2.5'}`}>
                      <span className="px-2 py-1 rounded-lg text-xs font-black"
                        style={{ background: 'rgba(255,255,255,0.92)', color: '#1a1208', boxShadow: '0 1px 4px rgba(0,0,0,0.15)' }}>
                        {p.hourly_rate > 0 ? `desde ${p.hourly_rate}€/h` : 'A consultar'}
                      </span>
                    </div>
                  </a>
                  {setsPodio.has(p.user_id) && <BarraPodio set={setsPodio.get(p.user_id)!} autor={p.display_name} />}
                  {config.dbRole === 'grupo-musical' && !p.is_seed && videoDeFicha(p.bio_video_url, p.video_session_urls) && (
                    <VisorVideo video={videoDeFicha(p.bio_video_url, p.video_session_urls)!} nombre={p.display_name} />
                  )}
                  {config.dbRole === 'dj' && !setsPodio.has(p.user_id) && !p.is_seed && sesionDeFicha(p.audio_session_urls, p.audio_embed_url) && (
                    <BotonSesion url={sesionDeFicha(p.audio_session_urls, p.audio_embed_url)!} djUserId={p.user_id} autor={p.display_name} foto={p.photo_url ? fotoOptimizada(p.photo_url, 100) : null} />
                  )}
                  {fundaUrls.length > 0 && <ProduccionesMovil urls={fundaUrls} djUserId={p.user_id} autor={p.display_name} />}
                  </div>
                  {fundaUrls.length > 0 && <ReproductorFicha djUserId={p.user_id} />}

                  {/* Info — clean & minimal on mobile */}
                  <div className="p-3 sm:p-4 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <a href={profileUrl(p)} className="block flex-1 min-w-0 hover:opacity-70 transition-opacity">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="text-sm sm:text-base font-black leading-tight truncate" style={{ color: '#111' }}>{p.display_name}</p>
                          {p.is_verified && (
                            <BadgeCheck size={15} className="shrink-0" style={{ color: '#2563EB' }} aria-label="Verificado por XPEAK" />
                          )}
                          {/* Rotular la posición de pago es obligatorio (ver Destacado.tsx). */}
                          {esDestacado(p as any) && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 text-[11px] font-black" title={TEXTO_DESTACADO} style={{ color: '#8B6A00' }}>
                              <Star size={10} fill="#D4AF37" strokeWidth={0} aria-hidden="true" /> Destacado
                            </span>
                          )}
                        </div>
                        {(p as any).fast_responder_count >= 1 && (
                          <p className="flex items-center gap-1 text-[11px] font-bold mt-0.5" style={{ color: '#059669' }}>
                            <Zap size={10} fill="#059669" strokeWidth={0} aria-hidden="true" /> Responde rápido
                          </p>
                        )}
                        {/* Zone + specialty inline on mobile — single clean line */}
                        <p className="text-xs truncate mt-0.5 sm:hidden" style={{ color: '#717171' }}>
                          {[p.zone?.split(',')[0], p.specialty?.split(/[·+(]/)[0].trim()].filter(Boolean).join(' · ')}
                        </p>
                        {/* Desktop: specialty on its own line */}
                        {p.specialty && (
                          <p className="hidden sm:block text-xs font-semibold mb-1 mt-0.5 truncate" style={{ color: '#7a6216' }}>{p.specialty}</p>
                        )}
                      </a>
                      {/* Seguir directo desde la tarjeta — sin entrar a la ficha,
                          igual que un "Seguir" al lado del nombre en Instagram.
                          compact: en la tarjeta de 2 columnas de móvil solo cabe
                          el icono sin desbordar o forzar el truncado del nombre. */}
                      {user && <FollowButton viewerId={user.id} followedUserId={p.user_id} compact />}
                    </div>

                    {/* Price — prominent text on mobile */}
                    <p className="text-sm font-black mt-1 sm:hidden" style={{ color: '#333' }}>
                      {p.hourly_rate > 0 ? `desde ${p.hourly_rate}€/h` : 'A consultar'}
                    </p>

                    {/* Rating — only if reviews exist */}
                    {p.reviewCount > 0 && (
                      <div className="flex items-center gap-1.5 mt-1 mb-1">
                        <span className="text-xs font-bold" style={{ color: '#333' }}>★ {p.avgRating}</span>
                        <span className="text-[0.75rem]" style={{ color: '#333' }}>({p.reviewCount})</span>
                      </div>
                    )}
                    {/* "Sin valoraciones" — desktop only */}
                    {p.reviewCount === 0 && (
                      <span className="hidden sm:block text-[0.75rem] mt-1 mb-1" style={{ color: '#444' }}>Sin valoraciones aún</span>
                    )}

                    {/* Zone — separate line on desktop */}
                    {p.zone && (
                      <p className="hidden sm:flex text-xs items-center gap-1 mb-2" style={{ color: '#444' }}>
                        <MapPin size={10} />{p.zone.split(',')[0]}
                      </p>
                    )}

                    {/* Actividad reciente real — solo si hubo cambios en el perfil en los últimos 30 días */}
                    {recentUpdateLabel(p.updated_at) && (
                      <p className="text-[0.75rem] mb-2" style={{ color: '#7a6216' }}>
                        {recentUpdateLabel(p.updated_at)}
                      </p>
                    )}

                    {/* Bio — desktop only */}
                    {p.bio && (
                      <TruncatedDescription
                        text={ocultarContacto(p.bio)}
                        className="hidden sm:block text-xs leading-relaxed mb-3"
                        style={{ color: '#333' }}
                      />
                    )}

                    {/* CTAs — 1 button on mobile, 2 on desktop */}
                    <div className="mt-auto flex gap-2 pt-2">
                      <a href={profileUrl(p)}
                        className="hidden sm:flex flex-1 text-center justify-center py-2.5 rounded-xl text-xs font-bold transition-all hover:bg-black/5"
                        style={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)', color: '#333' }}>
                        Ver perfil
                      </a>
                      {/* Emergentes (16 sep 2026): sin Flash Booking directo mientras suben
                          de nivel — protege la métrica de "responde en X" de los
                          profesionales verificados. Se contacta por mensaje desde su
                          ficha, no con una solicitud de presupuesto directa. */}
                      {/* Perfil de ejemplo del rol local_eventos (user_id fijo): no hay
                          nadie real detrás que vaya a responder — se desactiva solo
                          esta ficha, sin etiqueta de "demo" visible. */}
                      {p.user_id === '9bf7c5e7-68fd-472f-843d-5bed981701ae' ? (
                        <button disabled
                          className="flex-1 py-2.5 rounded-xl text-xs font-black cursor-not-allowed"
                          style={{ background: 'rgba(0,0,0,0.06)', color: 'rgba(0,0,0,0.35)' }}>
                          No disponible
                        </button>
                      ) : p.experience_level === 'emergente' ? (
                        <a href={profileUrl(p)}
                          className="flex-1 text-center py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105"
                          style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 2px 10px rgba(212,175,55,0.25)' }}>
                          Contactar por mensaje
                        </a>
                      ) : (
                        <button onClick={() => { if (authLoading) return; if (user) setBookingPro(p); else setPedirDirecto(p); }}
                          className="flex-1 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105"
                          style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 2px 10px rgba(212,175,55,0.25)' }}>
                          Solicitar presupuesto
                        </button>
                      )}
                      <button
                        disabled={p.user_id === '9bf7c5e7-68fd-472f-843d-5bed981701ae' || cartItems.some(i => i.userId === p.user_id)}
                        onClick={() => {
                          if (p.user_id === '9bf7c5e7-68fd-472f-843d-5bed981701ae') return;
                          const result = addToCart({ userId: p.user_id, displayName: p.display_name, role: p.role, photoUrl: p.photo_url, hourlyRate: p.hourly_rate, zone: p.zone, minHours: (p as any).min_hours ?? null });
                          if (result === 'added') toast.success(`${p.display_name} añadido a "Mi evento"`, { description: 'Añade varios profesionales y pide presupuesto conjunto desde el botón dorado de abajo a la derecha.' });
                          else if (result === 'limit_reached') toast.error(`Máximo ${MAX_CART_ITEMS} profesionales por evento. Elimina alguno para añadir más.`);
                        }}
                        title={cartItems.some(i => i.userId === p.user_id) ? 'Ya está en tu evento' : 'Añadir a "Mi evento"'}
                        aria-label={cartItems.some(i => i.userId === p.user_id) ? `${p.display_name}: ya está en tu evento` : `Añadir ${p.display_name} a "Mi evento"`}
                        className="flex-shrink-0 flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2.5 rounded-xl transition-all hover:scale-105 disabled:hover:scale-100 disabled:opacity-40"
                        style={cartItems.some(i => i.userId === p.user_id)
                          ? { background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e' }
                          : { background: '#ffffff', border: '1px solid rgba(0,0,0,0.12)', color: '#333' }}>
                        {cartItems.some(i => i.userId === p.user_id) ? <Check size={15} /> : <Plus size={15} />}
                        <span className="hidden sm:inline text-xs font-bold">
                          {cartItems.some(i => i.userId === p.user_id) ? 'Añadido' : 'Añadir'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
                </div>
                </div>
              );})}
            </div>
          )}
          {!fetchError && !loading && profiles.length > visiblesMovil && (
            <button type="button" onClick={() => setVisiblesMovil(v => v + POR_TANDA_MOVIL)}
              className="sm:hidden w-full mt-5 py-3.5 rounded-xl text-sm font-bold"
              style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.25)', color: '#111' }}>
              Ver más ({profiles.length - visiblesMovil})
            </button>
          )}

          {/* Tarjetas fantasma: solo sin sesión, dan sensación de "hay más
              contenido" para empujar el registro. No son perfiles reales.
              Nunca con la categoría vacía: dirían "hay más profesionales"
              donde no hay ninguno. */}
          {!authLoading && !user && !loading && !fetchError && profiles.length > 0 && (
            <GhostProfileCards role={config.dbRole} className={`mt-6 ${profiles.length > visiblesMovil ? 'max-sm:hidden' : ''}`} />
          )}


          {/* CTA profesional */}
          <div className="mt-16 p-6 rounded-2xl text-center" style={{ background: 'linear-gradient(135deg,rgba(212,175,55,0.08),rgba(249,115,22,0.06))', border: '1px solid rgba(212,175,55,0.2)' }}>
            <p className="text-sm font-black mb-1" style={{ color: '#111' }}>¿Eres profesional y quieres aparecer aquí?</p>
            <p className="text-xs mb-4" style={{ color: '#333' }}>
              Crea tu perfil en XPEAK. Los organizadores de tu ciudad te encontrarán y podrán contactarte directamente.
            </p>
            <a href="/auth?role=profesional"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Crear mi perfil <ChevronRight size={14} />
            </a>
          </div>
        </main>

        <FooterPublic />
      </div>

      {bookingPro && (
        <FlashBookingRequestModal
          professionalName={bookingPro.display_name}
          professionalRole={bookingPro.role}
          professionalUserId={bookingPro.user_id}
          onClose={() => setBookingPro(null)}
        />
      )}

      {pedirDirecto && (
        <ParticularRequestModal onClose={() => setPedirDirecto(null)}
          inicial={{ location: city !== 'Todas' ? city : undefined }}
          profesional={{ userId: pedirDirecto.user_id, nombre: pedirDirecto.display_name || 'el profesional', servicio: servicioDeRol(pedirDirecto.role) }} />
      )}

      {pedirParticular && (
        <ParticularRequestModal onClose={() => setPedirParticular(false)}
          inicial={{ service: SERVICIO_PARTICULAR[rol ?? 'dj'], location: city !== 'Todas' ? city : undefined }} />
      )}

      {showMultiRequest && (
        <MultiRequestModal
          categoryLabel={config.title.split(' ')[0]}
          city={city}
          pros={realPros.map(p => ({ user_id: p.user_id, display_name: p.display_name, role: p.role }))}
          onClose={() => setShowMultiRequest(false)}
        />
      )}

    </>
  );
}
