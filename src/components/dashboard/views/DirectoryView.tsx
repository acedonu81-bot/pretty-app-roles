import { useState, useEffect, useRef } from 'react';
import { confirmadosDe } from '@/lib/trayectoria';
import { useQuery } from '@tanstack/react-query';
import { Crown, Users, Globe, Zap } from 'lucide-react';
import { Profile } from '@/data/profiles';
import ProfileCard from '@/components/dashboard/ProfileCard';
import FundaProducciones, { produccionesDeFicha } from '@/components/FundaProducciones';
import CheckoutModal from '@/components/dashboard/CheckoutModal';
import NightlifeSelect from '@/components/ui/NightlifeSelect';
import OffersWidget from '@/components/dashboard/OffersWidget';
import { supabase } from '@/integrations/supabase/client';
import { ROLE_ES, unidadTarifa } from '@/lib/constants';
import { REGIONS, ALL_REGIONS_LABEL, getPresetRegion, setPresetRegion } from '@/lib/regions';
import { expandRole, PHOTO_GATE_OR } from '@/lib/constants';
import { compararDirectorio } from '@/lib/dailyRotation';
import { usePodioSets } from '@/hooks/usePodioSets';
import { sesionDeFicha } from '@/lib/sesionFicha';
import { videoDeFicha, conVideoPrimero } from '@/lib/videoFicha';
import FranjaDirectos from '@/components/FranjaDirectos';
import { puestosPorDj, mejorSetPorDj, subirPodio, fijarDestacadosDj, type Puesto } from '@/lib/podio';
import { isNewOnPlatform } from '@/lib/newOnPlatform';
import ResourcesBanner from '@/components/dashboard/ResourcesBanner';
import WarmUpAcademyBanner from '@/components/WarmUpAcademyBanner';
import BarbaFilmsBanner from '@/components/BarbaFilmsBanner';
import UltimaContratacion from '@/components/dashboard/UltimaContratacion';
import { logSearch, logProfileView, logFiltroRol, logEvent } from '@/lib/track';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import { isNative } from '@/lib/capacitor';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useBloqueados } from '@/hooks/useBloqueados';
import { useProfile } from '@/hooks/useProfile';
import { useDashboardBadges } from '@/hooks/useDashboardBadges';
import { coincideBusqueda } from '@/lib/busquedaTexto';
import { FAMILIAS_ESTILO, familiaPorLabel, encajaEnFamilia } from '@/lib/djEstilos';

interface DirectoryViewProps {
  role: string;
  roles?: string[];
  title: string;
  subtitle: string;
  onNavigate?: (view: string) => void;
  onMessage?: (userId: string, name: string) => void;
  wideCards?: boolean;
  // Separa el listado en bloques, uno debajo de otro, segun las etiquetas del
  // perfil (genres). Un perfil sale en cada bloque cuyas etiquetas tenga; los
  // que no encajan en ninguno van a 'otrosTitulo'. Los bloques vacios se ven.
  secciones?: { titulo: string; tags: string[] }[];
  otrosTitulo?: string;
  searchQuery?: string;
  onViewProfile?: (profile: Profile, seccion?: 'resenas') => void;
  // Emergentes: 'only' filtra solo perfiles marcados como emergente (para el
  // directorio EmergentesView), 'exclude' los saca del directorio normal de
  // DJs para no mezclar profesionales con perfiles que aún se están iniciando.
  // Sin especificar, se comporta como antes (no filtra por este campo) —
  // relevante para gremios donde 'emergente' aún no aplica.
  experienceLevel?: 'only' | 'exclude';
}

const REGION_OPTIONS = [ALL_REGIONS_LABEL, ...REGIONS.map(r => r.label)].map(r => ({ value: r, label: r }));

async function fetchActiveEmployerCount(): Promise<number> {
  const now = new Date().toISOString();
  const { data } = await supabase
    .from('flash_jobs')
    .select('employer_id')
    .gt('expires_at', now);
  if (!data) return 0;
  return new Set(data.map((j: any) => j.employer_id)).size;
}

/* Food trucks (4 nov 2026): filtros de cocina y características sobre el texto que ya
   escriben (especialidad, bio, etiquetas), sin columnas nuevas. Cada chip casa con
   varios términos (burger/hamburguesa...). Varios chips se suman (todos a la vez). */
const FOOD_TRUCK_FILTROS: { label: string; terms: string[] }[] = [
  { label: 'Hamburguesas', terms: ['hamburgues', 'burger'] },
  { label: 'Pizza', terms: ['pizza'] },
  { label: 'Mexicana', terms: ['mexican', 'taco', 'burrito'] },
  { label: 'Asiática', terms: ['asiatic', 'sushi', 'wok', 'thai', 'japones', 'bao'] },
  { label: 'Italiana', terms: ['italian', 'pasta'] },
  { label: 'Brasas y BBQ', terms: ['bbq', 'barbacoa', 'brasa', 'parrilla', 'ahumad'] },
  { label: 'Postres', terms: ['postre', 'helado', 'creps', 'churro', 'dulce'] },
  { label: 'Bebidas y cócteles', terms: ['coctel', 'cocktail', 'bebida', 'cerveza', 'cafe'] },
  { label: 'Vegano', terms: ['vegano', 'vegana', 'vegetarian'] },
  { label: 'Sin gluten', terms: ['sin gluten', 'celiac'] },
  { label: 'Halal', terms: ['halal'] },
  { label: 'Generador propio', terms: ['generador propio'] },
];

export async function fetchDirectoryProfiles(role: string, roles: string[] | undefined, filterRegion: string, experienceLevel?: 'only' | 'exclude'): Promise<Profile[]> {
  // Expandir los alias legacy: sin esto, el directorio de 'staff' del dashboard
  // se saltaba a los perfiles con role='camarero' (el rol retirado equivalente),
  // y lo mismo con makeup/peluqueria. Se veian 6 camareros de 7, faltando
  // justo el unico con foto.
  const activeRoles = [...new Set((roles ?? [role]).flatMap(expandRole))];
  // Match por el array `roles` ADEMAS de por el `role` singular: quien se
  // apunta a un segundo rol lo guarda en `roles`, y filtrar solo por `role`
  // lo dejaba fuera de ese directorio. Aitana (4 sep 2026) tenia
  // role='staff' y roles=['staff','azafata']: salia en sala/barra pero no
  // en azafatas. Mismo criterio que ya usaba DirectorioPublico.
  const orFilter = [
    ...activeRoles.map(r => `role.eq.${r}`),
    ...activeRoles.map(r => `roles.cs.{${r}}`),
  ].join(',');
  let query = supabase
    .from('profiles')
    .select('id, user_id, display_name, photo_url, zone, region, hourly_rate, specialty, subscription_tier, ficha3d_url, ficha3d_foto, ficha3d_off, genres, rental_equipment, audio_embed_url, audio_session_urls, sesion_tarjeta_url, production_urls, portfolio_urls, bio, languages, tiktok, facebook, instagram, category, is_verified, is_flash_active, priority_badge_until, score, role, roles, seeking_dance_partner, dance_level, dance_role, created_at, experience_level, show_new_badge, venue_capacity, allows_overnight, price_per_hour, price_per_event, distance_from_madrid_km, bio_video_url, video_session_urls')
    .or(orFilter)
    // Excluye empresarios que tengan este oficio en `roles` por dato legacy o
    // error de alta — buscan y contratan, no les contratan (caso real: MAGIG
    // DREAMS, 12 sep 2026, salia en /magos).
    .neq('role', 'empresario')
    // Sin foto no se publica: el aviso "sube tu foto" (profile_incomplete_reminder)
    // ya se envió a todos los perfiles incompletos (2-15 sep 2026) sin que
    // hubiera un filtro real que lo hiciera cumplir — se quedaban visibles
    // indefinidamente con el icono placeholder o, en un caso, con el email
    // como nombre (txetxiuriarte@hotmail.com, 16 sep 2026).
    .or(PHOTO_GATE_OR)
    .limit(200);

  // Emergentes (16 sep 2026): un perfil que se marca a sí mismo como
  // "estoy empezando" sale del directorio normal (exclude) y solo aparece
  // en su propio directorio (only). Ortogonal al filtro de rol de arriba.
  if (experienceLevel === 'only') {
    query = query.eq('experience_level', 'emergente');
  } else if (experienceLevel === 'exclude') {
    query = query.is('experience_level', null);
  }

  if (filterRegion !== ALL_REGIONS_LABEL) {
    // profiles.region es la comunidad ya derivada de zone en la BD (trigger
    // profiles_set_region). Antes esto era un OR de zone ilike contra una lista
    // de ciudades escrita a mano, y cualquier ciudad no listada desaparecia del
    // filtro: una profesional de Benidorm (2 sep 2026) no salia en Comunidad
    // Valenciana, y con ella 16 de ~37 perfiles quedaban invisibles.
    //
    // region IS NULL = perfil sin comunidad concreta (zone='España', el valor
    // por defecto del alta). Se incluye siempre: quien trabaja en toda España
    // tambien esta disponible en la comunidad que se filtre, y excluirlo solo
    // moveria el bug de sitio.
    query = query.or(`region.eq.${filterRegion},region.is.null`);
  }

  const reviewsPromise = supabase
    .from('reviews')
    .select('reviewed_user_id, rating')
    .eq('approved', true);

  const [{ data }, { data: reviewsData }] = await Promise.all([
    query.order('score', { ascending: false }), reviewsPromise,
  ]);
  if (!data) return [];

  const ratingMap = new Map<string, { sum: number; count: number }>();
  (reviewsData ?? []).forEach((r: any) => {
    if (!r.reviewed_user_id) return;
    const entry = ratingMap.get(r.reviewed_user_id) || { sum: 0, count: 0 };
    entry.sum += r.rating;
    entry.count += 1;
    ratingMap.set(r.reviewed_user_id, entry);
  });

  // "Visto hace X" en cada card (18 sep 2026): mismo problema de RLS que
  // weeklyViews más abajo — profile_business_views solo deja leer las
  // propias filas, así que una query directa aquí solo traería la vista
  // del propio profesional. last_viewed_batch es un RPC security definer
  // que trae, en una sola llamada, la última vista de TODOS los perfiles
  // del listado (solo si fue en las últimas 48h — si no, se omite del
  // resultado, no se expone "nunca visto" ni fechas viejas).
  const userIds = data.map(row => row.user_id).filter(Boolean);
  // DJs (9 dic 2026, Daniel): sin rotación diaria, por escuchas totales.
  // Si la función falla, todos cuentan 0 y queda el orden fijo de desempate.
  const esDJ = role === 'dj';
  const [{ data: lastViewedRows }, { data: escuchasRows }] = await Promise.all([
    userIds.length > 0
      ? supabase.rpc('last_viewed_batch', { p_user_ids: userIds })
      : Promise.resolve({ data: [] as { user_id: string; last_viewed_at: string }[] }),
    esDJ && userIds.length > 0
      ? supabase.rpc('escuchas_por_dj', { p_user_ids: userIds })
      : Promise.resolve({ data: [] as { dj_user_id: string; escuchas: number }[] }),
  ]);
  const lastViewedMap = new Map<string, string>(
    (lastViewedRows ?? []).map((r: { user_id: string; last_viewed_at: string }) => [r.user_id, r.last_viewed_at]),
  );
  const escuchasMap = new Map<string, number>(
    (escuchasRows ?? []).map((r: { dj_user_id: string; escuchas: number }) => [r.dj_user_id, r.escuchas]),
  );
  const escuchasDe = esDJ ? (p: { user_id?: string | null }) => escuchasMap.get(p.user_id ?? '') ?? 0 : undefined;

  return data
    .filter(row => row.display_name && row.display_name.trim().length > 1)
    // Foto → prioridad → perfil completo → rotación diaria entre los completos
    // (verificado y score solo desempatan por debajo del máximo). Mismo orden
    // que /directorio y /descubrir: ver compararDirectorio en dailyRotation.ts.
    // En DJs, por escuchas y sin rotación (escuchasDe).
    .sort((a, b) => compararDirectorio(a, b, undefined, escuchasDe))
    // Una tarjeta por cuenta: quien crea varios perfiles del mismo oficio
    // salía repetido (caso real: Dj eloy, 14 oct 2026, 4 perfiles en la misma
    // cuenta y 3+ tarjetas en el listado). Se queda la primera tras ordenar,
    // que es la más completa.
    .filter((row, i, arr) => !row.user_id || arr.findIndex(r => r.user_id === row.user_id) === i)
    .map((row) => {
      const stats = ratingMap.get(row.user_id);
      return {
      id: row.id,
      userId: row.user_id,
      sesionUrl: sesionDeFicha(row.audio_session_urls, row.audio_embed_url, row.sesion_tarjeta_url),
      produccionesUrls: produccionesDeFicha((row as { production_urls?: string[] | null }).production_urls),
      video: videoDeFicha(row.bio_video_url, row.video_session_urls),
      name: row.display_name || 'Sin nombre',
      role: (row as { role?: string }).role as Profile['role'] ?? role as Profile['role'],
      specialty: row.specialty || '',
      rating: stats ? Math.round((stats.sum / stats.count) * 10) / 10 : 0,
      reviews: stats?.count ?? 0,
      location: row.zone || 'España',
      zone: row.zone || '',
      experience: '',
      price: row.hourly_rate ?? 0,
      priceUnit: unidadTarifa((row as { role?: string }).role),
      avatar: (row.display_name || 'X').charAt(0).toUpperCase(),
      gradient: 'linear-gradient(135deg,#D4AF37,#B8941E)',
      // En el directorio de alquiler la tarjeta enseña el equipo, no los
      // géneros: un DJ que también alquila saldría aquí con 'Tech House'.
      badges: role === 'alquiler' ? ((row as { rental_equipment?: string[] | null }).rental_equipment ?? []) : (row.genres ?? []),
      description: row.bio || '',
      phone: '',
      // Antes hardcodeado a '' — el enlace real de Instagram del modal del
      // dashboard (ProfessionalProfilePage.tsx) nunca se mostraba, aunque el
      // profesional sí tuviera el campo relleno en Supabase.
      instagram: row.instagram || '',
      topWeekend: false,
      photo: row.photo_url || '',
      subscriptionTier: (row.subscription_tier as Profile['subscriptionTier']) ?? 'free',
      ficha3dUrl: (row as any).ficha3d_url ?? null,
      ficha3dFoto: (row as any).ficha3d_foto ?? null,
      ficha3dOff: (row as any).ficha3d_off,
      isFlashActive: row.is_flash_active ?? false,
      profileViews: (row.score as number) ?? 0,
      contactClicks: 0,
      isPremium: row.subscription_tier !== 'free',
      languages: row.languages ?? [],
      tiktok: row.tiktok || '',
      facebook: (row as any).facebook || '',
      category: (row.category as Profile['category']) ?? 'professional',
      isVerified: row.is_verified ?? false,
      hasPriorityBadge: !!((row as any).priority_badge_until && new Date((row as any).priority_badge_until) > new Date()),
      // isNew se calculaba aquí con Date.now() en el momento del fetch y
      // quedaba congelado dentro de la caché de React Query (staleTime 60s,
      // gcTime 10min) — un perfil recién dado de alta seguía mostrando
      // "Nuevo" días después si la sesión no disparaba un refetch real.
      // Se recalcula ahora en ProfileCard con createdAt crudo, en cada render.
      createdAt: (row as any).created_at ?? null,
      showNewBadge: isNewOnPlatform(row as any),
      // RLS de profile_business_views solo permite leer las vistas propias
      // (select_own) — una query sin filtro de usuario aquí solo devolvía las
      // filas de quien mira el listado, así que solo su propia card mostraba
      // el conteo mientras el resto quedaba en null en silencio (17 sep 2026).
      // El conteo real de vistas vive en el dashboard propio del profesional.
      weeklyViews: null,
      lastViewedAt: lastViewedMap.get(row.user_id) ?? null,
      seekingDancePartner: (row as any).seeking_dance_partner ?? false,
      danceLevel: (row as any).dance_level ?? null,
      danceRole: (row as any).dance_role ?? null,
      venueCapacity: (row as any).venue_capacity ?? null,
      allowsOvernight: (row as any).allows_overnight ?? null,
      pricePerHour: (row as any).price_per_hour ?? null,
      pricePerEvent: (row as any).price_per_event ?? null,
      distanceFromMadridKm: (row as any).distance_from_madrid_km ?? null,
    };});
}

const DirectoryView = ({ role, roles, title, subtitle, onNavigate, onMessage, wideCards, secciones, otrosTitulo, searchQuery, onViewProfile, experienceLevel }: DirectoryViewProps) => {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  // El botón de Flash Booking era estático: con una reserva u oferta nueva no
  // cambiaba y solo avisaban el globo del sidebar y la campana. Mismo
  // contador que ellos, para que el aviso salga también donde se está mirando.
  const { user } = useAuth();
  const perfilActual = useProfile();
  const { flashBadge, demandaBadge } = useDashboardBadges(user?.id, perfilActual.role === 'empresario');
  const flashNuevos = flashBadge + demandaBadge;
  const [checkoutItem, setCheckoutItem] = useState<{ name: string; price: number; description: string } | null>(null);
  // Preselecciona la comunidad elegida en el sidebar (persiste entre
  // sesiones, mismo patrón que xpeak_view) — el desplegable de abajo sigue
  // siendo la única fuente de verdad, esto solo fija su valor inicial.
  const [filterRegion, setFilterRegion] = useState(() => getPresetRegion());
  const [filterFlash, setFilterFlash] = useState(false);
  const [filterVerified, setFilterVerified] = useState(false);
  const [filterSeekingPartner, setFilterSeekingPartner] = useState(false);
  const [filterDanceRole, setFilterDanceRole] = useState<'' | 'lead' | 'follow'>('');
  const [filterFood, setFilterFood] = useState<string[]>([]);
  // Estilo de música (solo DJs, 11 nov 2026): '' = todos.
  const [filterEstilo, setFilterEstilo] = useState('');

  const { data: realProfiles = [], isLoading: loadingProfiles, refetch: refetchProfiles } = useQuery({
    queryKey: ['directory-profiles', role, roles, filterRegion, experienceLevel],
    queryFn: () => fetchDirectoryProfiles(role, roles, filterRegion, experienceLevel),
    staleTime: 60_000, // datos frescos 1 min — cambiar de rol y volver no re-fetchea
    gcTime: 10 * 60_000, // mantiene en caché 10 min aunque el componente se desmonte
  });

  // Pull-to-refresh (solo app nativa, Task 6): reutiliza el refetch de
  // react-query, la misma query que ya alimenta el listado.
  const { isRefreshing, triggerRefresh } = usePullToRefresh(async () => { await refetchProfiles(); });

  const { data: activeEmployerCount = 0 } = useQuery({
    queryKey: ['directory-active-employers'],
    queryFn: fetchActiveEmployerCount,
    staleTime: 60_000,
    gcTime: 10 * 60_000,
  });

  const bloqueados = useBloqueados(user?.id);
  // DJs con un set en el podio de los más escuchados: arriba y con medalla (10 nov 2026).
  const podio = usePodioSets();
  const puestos = role === 'dj' ? puestosPorDj(podio) : new Map<string, Puesto>();
  const setsPodio = mejorSetPorDj(role === 'dj' ? podio : []);

  const ordenados = subirPodio(realProfiles.filter(p => {
    if (p.userId && bloqueados.has(p.userId)) return false;
    if (searchQuery?.trim()) {
      // Incluye los estilos (badges) y no depende del orden ni de las tildes:
      // "house flamenco" encuentra a quien tiene "Flamenco House" (20 oct 2026).
      if (!coincideBusqueda([p.name, p.specialty, p.zone, p.description, p.badges], searchQuery)) return false;
    }
    if (filterFlash && !p.isFlashActive) return false;
    if (filterVerified && !p.isVerified) return false;
    if (role === 'dj' && filterEstilo) {
      const fam = familiaPorLabel(filterEstilo);
      if (fam && !encajaEnFamilia(p.badges, fam)) return false;
    }
    if (filterSeekingPartner && !p.seekingDancePartner) return false;
    if (filterDanceRole && p.danceRole !== filterDanceRole && p.danceRole !== 'ambos') return false;
    if (role === 'food-truck' && filterFood.length > 0) {
      const texto = [p.name, p.specialty, p.description, p.badges];
      const cumple = filterFood.every(l => (FOOD_TRUCK_FILTROS.find(f => f.label === l)?.terms ?? []).some(t => coincideBusqueda(texto, t)));
      if (!cumple) return false;
    }
    return true;
  }), p => p.userId, puestos);
  // Tras el podio: ganador del concurso 4.º, Luceral 5.º y los de mejores fotos repartidos (ver podio.ts).
  const filteredProfiles = role === 'dj' ? fijarDestacadosDj(ordenados, p => p.userId)
    : role === 'grupo-musical' ? conVideoPrimero(ordenados, p => !!p.video) : ordenados;

  // Se registra la búsqueda 900 ms después de la última tecla: sin esperar,
  // "camarero" generaría 8 eventos (uno por letra) y el informe de términos
  // sería ilegible. Con el número de resultados incluido, porque una búsqueda
  // que devuelve 0 es la que dice qué inventario falta.
  // Eventos confirmados de la trayectoria de cada ficha visible (una consulta por lote).
  const idsVisibles = filteredProfiles.map(p => p.userId).filter(Boolean).join(',');
  const [confirmados, setConfirmados] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!idsVisibles) return;
    confirmadosDe(idsVisibles.split(',')).then(setConfirmados).catch(() => {});
  }, [idsVisibles]);

  useEffect(() => {
    const q = searchQuery?.trim();
    if (!q || q.length < 2) return;
    const t = setTimeout(() => logSearch(q, filteredProfiles.length), 900);
    return () => clearTimeout(t);
    // filteredProfiles.length y no el array: solo importa cuántos hay.
  }, [searchQuery, filteredProfiles.length]);

  // Qué categoría se explora. Con role/roles se sabe en qué vista está.
  useEffect(() => {
    const r = role ?? (roles?.length ? roles.join(',') : null);
    if (r) logFiltroRol(r);
  }, [role, roles]);

  // Cuando una búsqueda no devuelve nada, se mira si ESE MISMO término existe
  // en otra categoría. "saxofonista bilbao" buscado desde el directorio de DJs
  // no encuentra nada, pero un saxofonista está en Grupos Musicales: sin esto
  // el usuario se queda en un callejón sin salida y se va.
  const [enOtrasCategorias, setEnOtrasCategorias] = useState<{ rol: string; n: number }[]>([]);
  useEffect(() => {
    const q = searchQuery?.trim().toLowerCase();
    if (!q || q.length < 3 || filteredProfiles.length > 0) { setEnOtrasCategorias([]); return; }
    let vivo = true;
    const t = setTimeout(async () => {
      const { data } = await supabase
        .from('profiles')
        .select('role, display_name, specialty, zone, bio, genres')
        .not('display_name', 'is', null)
        .not('role', 'in', '("empresario","pending")')
        .limit(300);
      if (!vivo || !data) return;
      const encaja = (p: Record<string, unknown>) =>
        coincideBusqueda([p.display_name as string, p.specialty as string, p.zone as string, p.bio as string, p.genres as string[]], q);
      const conteo: Record<string, number> = {};
      for (const p of data) {
        const r = (p as { role?: string }).role;
        if (r && r !== role && encaja(p as Record<string, unknown>)) conteo[r] = (conteo[r] ?? 0) + 1;
      }
      setEnOtrasCategorias(
        Object.entries(conteo).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([rol, n]) => ({ rol, n }))
      );
    }, 400);
    return () => { vivo = false; clearTimeout(t); };
  }, [searchQuery, filteredProfiles.length, role]);

  // Formulario "avísame": solo cuando la búsqueda no encuentra nada en NINGUNA
  // categoría (enOtrasCategorias vacío). Si el término existe en otra vista,
  // ese botón ya es salida suficiente — pedir el email ahí sería fricción de más.
  const [leadEmail, setLeadEmail] = useState('');
  const [leadStatus, setLeadStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const q = searchQuery?.trim();
  const mostrarFormularioLead = !!q && q.length >= 3 && filteredProfiles.length === 0 && enOtrasCategorias.length === 0;

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadEmail)) return;
    setLeadStatus('loading');
    const rolActual = role ?? (roles?.length ? roles.join(',') : '');
    const regionActual = filterRegion !== ALL_REGIONS_LABEL ? filterRegion : null;
    // insert, no upsert: ver BlogEmailCapture (la RLS rechaza ON CONFLICT DO UPDATE).
    const { error } = await supabase.from('leads').insert(
      {
        email: leadEmail.toLowerCase().trim(),
        source: 'busqueda_sin_resultados',
        intent: `${rolActual} · ${q}`,
        article_path: regionActual,
        // Columnas estructuradas para el matching automático (trigger en
        // profiles): `intent` es texto libre para que lo lea un humano, pero
        // el trigger necesita comparar valores exactos, no una frase.
        lead_role: rolActual || null,
        lead_region: regionActual,
      }
    );
    if (error && error.code !== '23505') { setLeadStatus('error'); return; }
    void logEvent('lead_busqueda_sin_resultados', location.pathname, q);
    setLeadStatus('success');
  };

  // DJs y grupos: la pestaña «Mis producciones» cuelga a la izquierda de la tarjeta, como en el directorio público.
  // Todas las tarjetas reservan el hueco para que no bailen.
  const conFunda = (clave: string | number, p: Profile, tarjeta: JSX.Element) => {
    if (role !== 'dj' && role !== 'grupo-musical') return tarjeta;
    return (
      <div key={clave} className="relative flex flex-col sm:pl-[30px]">
        {!!p.produccionesUrls?.length && p.userId && <div className="hidden sm:contents"><FundaProducciones urls={p.produccionesUrls} djUserId={p.userId} autor={p.name} /></div>}
        {tarjeta}
      </div>
    );
  };

  const gridClass = (wideCards
    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
    : 'grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3')
    // Hueco para la medalla, que cuelga por encima de la tarjeta.
    + (puestos.size ? ' sm:gap-y-12 pt-10' : '');

  // Gesto de pull-to-refresh: solo se arma cuando el scroll está en el tope
  // (pullStartY != null), evita disparar durante scroll normal hacia abajo.
  // El dashboard scrollea dentro de <main class="overflow-y-auto"> (ver
  // Dashboard.tsx), no en window — hay que medir el scrollTop de ese
  // contenedor real, no window.scrollY (que aquí siempre es 0).
  const pullStartY = useRef<number | null>(null);
  const PULL_THRESHOLD_PX = 70;
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isNative) return;
    const scroller = e.currentTarget.closest('main');
    if (scroller && scroller.scrollTop <= 0) pullStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isNative || pullStartY.current === null) return;
    const delta = e.changedTouches[0].clientY - pullStartY.current;
    pullStartY.current = null;
    if (delta > PULL_THRESHOLD_PX && !isRefreshing) triggerRefresh();
  };

  return (
    <div className="animate-[fadeIn_0.4s_ease]" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      {isNative && isRefreshing && (
        <div className="clay-card flex items-center justify-center gap-2 py-2 mb-3 text-xs font-bold"
          style={{ color: '#8A6D0F' }}>
          <RefreshCw size={14} className="animate-spin" /> Actualizando…
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 sm:mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1 overflow-visible sm:pb-2" style={{ lineHeight: 1.2 }}>
            Directorio <span className="text-gradient">{title}</span>
          </h2>
          <p className="hidden sm:block text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {onNavigate && (
          <button
            onClick={() => onNavigate('flashbooking')}
            className={`${flashNuevos > 0 ? 'flex' : 'hidden sm:flex'} relative items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all hover:scale-105 self-start sm:self-auto`}
            style={flashNuevos > 0
              ? { background: 'linear-gradient(90deg,#D4AF37,#B8941E)', border: '1px solid #B8941E', color: '#000', boxShadow: '0 4px 14px rgba(212,175,55,0.35)' }
              : { background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)', color: '#8A6D0F' }}>
            {flashNuevos > 0 && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#ef4444' }} />
                <span className="relative inline-flex rounded-full h-3 w-3" style={{ background: '#ef4444' }} />
              </span>
            )}
            <Zap size={14} className={flashNuevos > 0 ? 'animate-pulse' : undefined} />
            {flashNuevos === 0 ? 'Flash Booking' : flashNuevos === 1 ? 'Nuevo Flash Booking' : `${flashNuevos} nuevos Flash Booking`}
          </button>
        )}
      </div>

      {/* Salas activas strip — cifra real de employer_id distintos con oferta
          flash_jobs vigente, ya no hardcodeada. Se oculta si hoy son 0. */}
      {activeEmployerCount > 0 && (
        <div className="hidden sm:flex items-center gap-2 mb-4 px-3 py-2 rounded-full text-xs"
          style={{ background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.1)' }}>
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse" style={{ background: '#D4AF37' }} />
          <span style={{ color: '#222' }}>
            <span style={{ color: '#8A6D0F', fontWeight: 700 }}>
              {activeEmployerCount} {activeEmployerCount === 1 ? 'organizador' : 'organizadores'}
            </span>
            {' '}registrados en XPEAK están buscando profesionales como tú
          </span>
          {onNavigate && (
            <button onClick={() => onNavigate('flash')}
              className="ml-auto flex-shrink-0 text-[0.75rem] font-bold px-2.5 py-1 rounded-full transition-all hover:opacity-80"
              style={{ background: 'rgba(212,175,55,0.1)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.15)' }}>
              Ver ofertas →
            </button>
          )}
        </div>
      )}

      <UltimaContratacion />

      {/* En DJs arriba va la escuela colaboradora y Recursos baja al final
          del listado (decisión del usuario, 24 oct); el resto de oficios igual. */}
      {role === 'dj'
        ? <WarmUpAcademyBanner origen="app" className="mb-4 sm:mb-5" />
        : role === 'media'
          ? <BarbaFilmsBanner origen="app" className="mb-4 sm:mb-5" />
          : <ResourcesBanner onNavigate={onNavigate} vistaActual={role} />}

      {/* Filtros */}
      <div className="flex items-center gap-2 mb-4 sm:mb-5 flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar -mx-1 px-1 sm:mx-0 sm:px-0">
        <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
          <Globe size={12} style={{ color: '#8A6D0F' }} />
          <span className="text-xs font-bold" style={{ color: '#8A6D0F' }}>ES</span>
        </div>
        <NightlifeSelect
          value={filterRegion}
          onChange={(v) => { setFilterRegion(v); setPresetRegion(v); }}
          options={REGION_OPTIONS}
          placeholder="Todas las comunidades"
          active={filterRegion !== ALL_REGIONS_LABEL}
          className="flex-shrink-0 min-w-[150px] sm:flex-1 sm:min-w-[130px] max-w-[220px]"
        />
        {role === 'dj' && (
          <NightlifeSelect
            value={filterEstilo}
            onChange={(v) => { setFilterEstilo(v); if (v) void logEvent('cta_click', location.pathname, `filtro_estilo ${v}`); }}
            options={[
              { value: '', label: 'Todos los estilos' },
              // Solo familias con algún DJ en el listado actual: sin callejones vacíos.
              ...FAMILIAS_ESTILO
                .map(f => ({ f, n: realProfiles.filter(p => encajaEnFamilia(p.badges, f)).length }))
                .filter(x => x.n > 0 || x.f.label === filterEstilo)
                .map(({ f, n }) => ({ value: f.label, label: `${f.label} (${n})` })),
            ]}
            placeholder="Todos los estilos"
            active={!!filterEstilo}
            className="flex-shrink-0 min-w-[150px] sm:flex-1 sm:min-w-[130px] max-w-[220px]"
          />
        )}
        <button
          onClick={() => setFilterFlash(v => !v)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0"
          style={{
            background: filterFlash ? 'rgba(34,197,94,0.12)' : 'rgba(0,0,0,0.03)',
            border: `1px solid ${filterFlash ? 'rgba(34,197,94,0.35)' : 'rgba(0,0,0,0.08)'}`,
            color: filterFlash ? '#22c55e' : '#555',
          }}>
          <Zap size={11} /> Disponible
        </button>
        <button
          onClick={() => setFilterVerified(v => !v)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0"
          style={{
            background: filterVerified ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.03)',
            border: `1px solid ${filterVerified ? 'rgba(212,175,55,0.35)' : 'rgba(0,0,0,0.08)'}`,
            color: filterVerified ? '#D4AF37' : '#555',
          }}>
          <Crown size={11} /> Verificado
        </button>
        {role === 'bailarin' && (
          <button
            onClick={() => setFilterSeekingPartner(v => !v)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0"
            style={{
              background: filterSeekingPartner ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.03)',
              border: `1px solid ${filterSeekingPartner ? 'rgba(212,175,55,0.35)' : 'rgba(0,0,0,0.08)'}`,
              color: filterSeekingPartner ? '#D4AF37' : '#555',
            }}>
            <Users size={11} /> Buscan pareja
          </button>
        )}
        {role === 'bailarin' && filterSeekingPartner && (
          <>
            <button
              onClick={() => setFilterDanceRole(v => v === 'lead' ? '' : 'lead')}
              className="px-2.5 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0"
              style={{
                background: filterDanceRole === 'lead' ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.03)',
                border: `1px solid ${filterDanceRole === 'lead' ? 'rgba(212,175,55,0.35)' : 'rgba(0,0,0,0.08)'}`,
                color: filterDanceRole === 'lead' ? '#D4AF37' : '#555',
              }}>
              Leaders
            </button>
            <button
              onClick={() => setFilterDanceRole(v => v === 'follow' ? '' : 'follow')}
              className="px-2.5 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0"
              style={{
                background: filterDanceRole === 'follow' ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.03)',
                border: `1px solid ${filterDanceRole === 'follow' ? 'rgba(212,175,55,0.35)' : 'rgba(0,0,0,0.08)'}`,
                color: filterDanceRole === 'follow' ? '#D4AF37' : '#555',
              }}>
              Followers
            </button>
          </>
        )}
        {role === 'food-truck' && FOOD_TRUCK_FILTROS.map(f => {
          const on = filterFood.includes(f.label);
          return (
            <button key={f.label} type="button"
              onClick={() => setFilterFood(v => on ? v.filter(x => x !== f.label) : [...v, f.label])}
              aria-pressed={on}
              className="px-2.5 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0"
              style={{
                background: on ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.03)',
                border: `1px solid ${on ? 'rgba(212,175,55,0.35)' : 'rgba(0,0,0,0.08)'}`,
                color: on ? '#8A6D0F' : '#555',
              }}>
              {f.label}
            </button>
          );
        })}
        {(filterRegion !== ALL_REGIONS_LABEL || filterFlash || filterVerified || filterSeekingPartner || filterFood.length > 0 || filterEstilo) && (
          <button onClick={() => { setFilterRegion(ALL_REGIONS_LABEL); setPresetRegion(ALL_REGIONS_LABEL); setFilterFlash(false); setFilterVerified(false); setFilterSeekingPartner(false); setFilterDanceRole(''); setFilterFood([]); setFilterEstilo(''); }}
            className="text-xs font-bold px-2.5 py-1 rounded-full transition-all hover:opacity-70 flex-shrink-0"
            style={{ background: 'rgba(0,0,0,0.04)', color: '#333', border: '1px solid rgba(0,0,0,0.08)' }}>
            Limpiar ✕
          </button>
        )}
        <span className="hidden sm:inline text-xs ml-auto flex-shrink-0" style={{ color: '#333' }}>
          {filteredProfiles.length} resultado{filteredProfiles.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Contador resultados — móvil, fila propia compacta */}
      <p className="sm:hidden text-xs mb-3" style={{ color: '#717171' }}>
        {filteredProfiles.length} profesional{filteredProfiles.length !== 1 ? 'es' : ''}
      </p>

      {loadingProfiles && (
        <div className={`${gridClass} mb-5`}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-panel p-4 animate-pulse">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-white/5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="h-3 bg-white/5 rounded mb-1.5 w-3/4" />
                  <div className="h-2 bg-white/5 rounded w-1/2" />
                </div>
              </div>
              <div className="h-2 bg-white/5 rounded mb-1.5" />
              <div className="h-2 bg-white/5 rounded w-2/3 mb-3" />
              <div className="flex justify-between items-center">
                <div className="h-4 bg-white/5 rounded w-1/4" />
                <div className="h-7 bg-white/5 rounded-lg w-20" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Categoría sin nadie, sin búsqueda ni filtros: el mensaje de "quita
          filtros, seguro que aparece alguien" era falso aquí y dejaba al
          organizador sin salida. */}
      {!loadingProfiles && realProfiles.length === 0 && !searchQuery?.trim()
        && filterRegion === ALL_REGIONS_LABEL && !filterFlash && !filterVerified && (
        <div className="glass-panel p-10 flex flex-col items-center text-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.12)' }}>
            <Users size={20} style={{ color: 'rgba(212,175,55,0.35)' }} />
          </div>
          <p className="text-sm font-bold" style={{ color: '#333' }}>Categoría recién abierta</p>
          <p className="text-xs text-muted-foreground max-w-[280px] mx-auto">
            Todavía no hay perfiles publicados aquí. Estamos dando de alta a los primeros.
          </p>
          {onNavigate && (
            <button onClick={() => onNavigate('explorar')}
              className="text-xs font-bold px-4 py-2 rounded-full transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Ver otras categorías
            </button>
          )}
        </div>
      )}

      {!loadingProfiles && filteredProfiles.length === 0 && !(realProfiles.length === 0 && !searchQuery?.trim()
        && filterRegion === ALL_REGIONS_LABEL && !filterFlash && !filterVerified) && (
        <div className="glass-panel p-10 flex flex-col items-center text-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.12)' }}>
            <Users size={20} style={{ color: 'rgba(212,175,55,0.35)' }} />
          </div>
          <div>
            <p className="text-sm font-bold mb-1" style={{ color: '#333' }}>
              {searchQuery?.trim() ? 'Nadie con ese nombre por aquí' : '¿Probamos con algún filtro menos?'}
            </p>
            <p className="text-xs text-muted-foreground mb-3 max-w-[260px] mx-auto">
              Cambiando la comunidad, o quitando disponibilidad o verificación, seguro que aparece alguien.
            </p>
            {(filterRegion !== ALL_REGIONS_LABEL || filterFlash || filterVerified) && (
              <button onClick={() => { setFilterRegion(ALL_REGIONS_LABEL); setPresetRegion(ALL_REGIONS_LABEL); setFilterFlash(false); setFilterVerified(false); }}
                className="text-xs font-bold px-3 py-1.5 rounded-full transition-all hover:scale-105"
                style={{ background: 'rgba(212,175,55,0.08)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.2)' }}>
                Quitar filtros
              </button>
            )}

            {/* Salida real: el término SÍ existe, pero en otra categoría. */}
            {enOtrasCategorias.length > 0 && onNavigate && (
              <div className="mt-4 pt-4 w-full" style={{ borderTop: '1px solid rgba(10,9,8,0.07)' }}>
                <p className="text-xs font-bold mb-2.5" style={{ color: '#333' }}>
                  Pero sí hay resultados en:
                </p>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {enOtrasCategorias.map(({ rol, n }) => (
                    <button key={rol} onClick={() => onNavigate(rol)}
                      className="text-xs font-bold px-3 py-1.5 rounded-full transition-all hover:scale-105"
                      style={{ background: 'rgba(37,99,235,0.08)', color: '#2563EB', border: '1px solid rgba(37,99,235,0.25)' }}>
                      {ROLE_ES[rol] ?? rol} ({n}) →
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Hueco real de inventario: el término no existe en ninguna categoría. */}
            {mostrarFormularioLead && (
              <div className="mt-4 pt-4 w-full" style={{ borderTop: '1px solid rgba(10,9,8,0.07)' }}>
                {leadStatus === 'success' ? (
                  <p className="text-xs font-bold" style={{ color: '#22c55e' }}>
                    ✓ Te avisamos en cuanto haya alguien de "{q}"
                  </p>
                ) : (
                  <>
                    <p className="text-xs font-bold mb-2.5" style={{ color: '#333' }}>
                      ¿Buscas "{q}" y no aparece nadie? Te avisamos en cuanto se registre alguien.
                    </p>
                    <form onSubmit={handleLeadSubmit} className="flex flex-col sm:flex-row gap-2 max-w-xs mx-auto">
                      <input
                        type="email"
                        value={leadEmail}
                        onChange={e => setLeadEmail(e.target.value)}
                        placeholder="tu@email.com"
                        className="flex-1 px-3 py-1.5 rounded-full text-base sm:text-xs outline-none"
                        style={{ background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.12)' }}
                      />
                      <button type="submit" disabled={leadStatus === 'loading'}
                        className="text-xs font-bold px-3 py-1.5 rounded-full transition-all hover:scale-105 flex-shrink-0"
                        style={{ background: 'rgba(212,175,55,0.1)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.25)' }}>
                        {leadStatus === 'loading' ? 'Enviando…' : 'Avisarme'}
                      </button>
                    </form>
                    {leadStatus === 'error' && (
                      <p className="text-xs mt-2" style={{ color: '#dc2626' }}>Error al guardar. Inténtalo de nuevo.</p>
                    )}
                    <p className="text-[0.75rem] mt-2" style={{ color: '#999' }}>
                      Al enviar aceptas nuestra{' '}
                      <a href="/privacidad" target="_blank" rel="noopener noreferrer" className="underline">
                        Política de Privacidad
                      </a>.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {role === 'grupo-musical' && (
        <FranjaDirectos grupos={filteredProfiles.flatMap(p => p.video ? [{ id: p.id, nombre: p.name, zona: p.location, foto: p.photo, video: p.video }] : [])} />
      )}

      {secciones ? (
        <div className="space-y-8">
          {(() => {
            const tieneTag = (p: Profile, tags: string[]) => ((p.badges ?? []) as string[]).some(b => tags.includes(b));
            const todas = secciones.flatMap(sec => sec.tags);
            const bloques = secciones.map(sec => ({ titulo: sec.titulo, perfiles: filteredProfiles.filter(p => tieneTag(p, sec.tags)) }));
            const otros = filteredProfiles.filter(p => !tieneTag(p, todas));
            if (otros.length > 0) bloques.push({ titulo: otrosTitulo ?? 'Otros', perfiles: otros });
            return bloques.map(b => (
              <section key={b.titulo}>
                <h2 className="mb-3 text-sm font-semibold" style={{ color: '#0a0908' }}>{b.titulo}</h2>
                {b.perfiles.length > 0 ? (
                  <div className={gridClass}>
                    {b.perfiles.map(p => (
                      conFunda(`${b.titulo}-${p.id}`, p, <ProfileCard key={`${b.titulo}-${p.id}`} profile={p} showPortfolio={wideCards} onMessage={onMessage}
                        onNavigateSubscription={() => onNavigate?.('subscription')} onViewProfile={onViewProfile}
                        eventosConfirmados={p.userId ? confirmados[p.userId] : undefined} />)
                    ))}
                  </div>
                ) : (
                  <p className="text-xs" style={{ color: 'rgba(10,9,8,0.55)' }}>Aún sin perfiles en esta categoría.</p>
                )}
              </section>
            ));
          })()}
        </div>
      ) : (
      <div className={gridClass}>
        {filteredProfiles.map(p => {
          const set = p.userId ? setsPodio.get(p.userId) : undefined;
          const tarjeta = (
            <ProfileCard key={p.id} profile={p} podio={set} showPortfolio={wideCards} onMessage={onMessage}
              onNavigateSubscription={() => onNavigate?.('subscription')} onViewProfile={onViewProfile}
                        eventosConfirmados={p.userId ? confirmados[p.userId] : undefined} />
          );
          return conFunda(p.id, p, set ? (
            <div key={p.id} className={`podio-marco podio-m${set.puesto}`}>{tarjeta}</div>
          ) : tarjeta);
        })}
      </div>
      )}

      {(role === 'dj' || role === 'media') && (
        <div className="mt-6">
          <ResourcesBanner onNavigate={onNavigate} vistaActual={role} />
        </div>
      )}

      <OffersWidget title={`Ofertas para ${title}`} role={role} />
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} item={checkoutItem} />
    </div>
  );
};

export default DirectoryView;
