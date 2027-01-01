import { ficha3dDe } from '@/lib/ficha3d';
import { Ficha3dFoto } from '@/components/Ficha3d';
import PortadaFiesta from '@/components/PortadaFiesta';
import { fijarDestacadosDj } from '@/lib/podio';
import { useParams, useLocation, Link, Navigate } from 'react-router-dom';
import { apareceEnRol } from '@/lib/rolesVisibles';
import { useDirectorioConInventario } from '@/hooks/useDirectorioConInventario';
import { Helmet } from 'react-helmet-async';
import { Zap, Star, Shield, ArrowRight, MapPin, CheckCircle } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import BloqueDesplazan from '@/components/BloqueDesplazan';
import { AtardecerIbiza, PortadaIbiza, TiraCalas } from '@/components/ciudades/Ibiza';
import { CierreRegion, EnlacesRegion, PideTambien, PortadaRegion, PropioRegion, TiraRegion, TEMA_REGION } from '@/components/ciudades/PaginaRegion';
import { CierreOficio, PortadaCiudad, TiraOficio, temaOficio } from '@/components/ciudades/PortadaCiudad';
import { djsDePagina, esDeCiudad, paginaRegion, type PaginaRegion } from '@/lib/paginasRegion';
import { useState, useEffect, lazy, Suspense, type CSSProperties } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { passesPhotoGate } from '@/lib/constants';
import { fotoOptimizada } from '@/lib/imagen';
import { datosDePagina } from '@/lib/datosPagina';
import { ordenarFichas, profDeFila } from '@/lib/fichasCiudad';
import { otrasCiudades } from '@/lib/ciudadesConOferta';
import { guiasDeOficio, tieneOferta } from '@/lib/enlacesOficio';
import EnlacesChips from '@/components/EnlacesChips';
import { ROLE_MAP } from '@/lib/rolesPorCategoria';
import { estadisticasPrecio, precioValido, usePrecioReal, esPreguntaPrecio, valorPrecio, type EstadPrecio } from '@/lib/precioReal';
import { referenciaDe, respuestaPrecioOficio, valorPrecioOficio } from '@/data/precioOficio';
import { ajustarFotoCaptura } from '@/lib/fotoCaptura';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import { servicioDePagina } from '@/lib/servicioDeRol';
import { irAlFormulario, NOTA_OFICIOS } from '@/lib/formularioEnPagina';
import { logEvent } from '@/lib/track';
import { marcaPedir, atenderToquesTempranos } from '@/lib/toqueTemprano';
import BarraPedirMovil from '@/components/BarraPedirMovil';
import EntradaAnuncio from '@/components/EntradaAnuncio';
import { esTraficoAds } from '@/lib/traficoAds';
import { useMedirSalida } from '@/hooks/useMedirSalida';
// Sin foto no se publica, retroactivo desde el 16 sep 2026 (ver
// DirectorioPublico.tsx para el motivo).
const gateNoPhoto = <T extends { photo_url: string | null }>(rows: T[]): T[] =>
  rows.filter(p => passesPhotoGate(p));

// Fecha de última modificación (congelada al renderizar; en prerender = build).
// Señal de frescura para motores generativos, que penalizan contenido stale.

export interface Prof { id: string; display_name: string; photo_url: string | null; bio: string | null; city: string | null; role: string; score: number; slug: string; is_verified: boolean; tier?: string | null; f3dUrl?: string | null; f3dFoto?: string | null; f3dOff?: boolean | null; precioHora?: number | null; estilos?: string[] | null; sesion?: string | null; ref?: string | null; }


// Durante el prerender de build (prerender-content.mjs), esta variable global
// trae los profesionales ya resueltos para la ruta actual — renderToString es
// síncrono y no espera al useEffect de abajo, así que sin esto el HTML servido
// a crawlers nunca incluye profesionales reales ni enlaces a /p/:slug.
// En el navegador normal esta variable nunca existe y el hook se comporta
// exactamente igual que antes (fetch client-side vía Supabase).
declare global {
  // eslint-disable-next-line no-var
  var __PRERENDER_PROFILES__: { profs: Prof[]; suggestions: Prof[]; region?: Prof[] } | undefined;
}

// /contratar-dj/madrid (19 oct 2026): página completa con todos los DJs, su
// precio por hora y estilos, en vez de la plantilla común de 6 fichas. Google la
// tenía en posición 25 con 24 apariciones en 3 meses: era casi igual que las
// otras ~50 ciudades. Barcelona se añade el 3 nov 2026 (ya hay DJs reales allí);
// el resto de ciudades siguen con la plantilla común. Si se añade otra, replicar
// en scripts/prerender-content.mjs y scripts/prerender-meta.mjs.
export const CIUDADES_PAGINA_COMPLETA = ['Madrid', 'Barcelona'];
export const esPaginaCompleta = (categorySlug: string, ciudad: string) => categorySlug === 'dj' && CIUDADES_PAGINA_COMPLETA.includes(ciudad);

// `deRegion` (22 dic 2026): páginas de DJ por región (Andalucía, Valencia). Se piden los DJs de toda la región
// de una vez: `profs` son los de la página (la ciudad y las cercanas) y `region`, todos,
// que es de donde sale el rango de precio (una ciudad sola no llega a 5 tarifas).
// Lo último cargado de cada página, para que al volver de una ficha la lista esté ya puesta y no en blanco.
const cargadas = new Map<string, { profs: Prof[]; suggestions: Prof[]; region: Prof[]; t: number }>();
const VIGENCIA = 5 * 60_000;

export function useCityProfessionals(ciudad: string, categorySlug: string, deRegion: PaginaRegion | null = null) {
  const preloaded = typeof globalThis !== 'undefined' ? globalThis.__PRERENDER_PROFILES__ : undefined;
  const clave = `${categorySlug}|${ciudad}|${deRegion?.todas.join() ?? ''}`;
  const [guardada] = useState(() => { const g = cargadas.get(clave); return g && Date.now() - g.t < VIGENCIA ? { clave, ...g } : null; });
  const [inicial] = useState(() => preloaded ?? guardada ?? datosDePagina());
  const [profs, setProfs] = useState<Prof[]>(inicial?.profs ?? []);
  const [suggestions, setSuggestions] = useState<Prof[]>(inicial?.suggestions ?? []);
  const [region, setRegion] = useState<Prof[]>(inicial?.region ?? []);
  const [loaded, setLoaded] = useState(!!inicial);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    if (preloaded || guardada?.clave === clave) return;
    const guardar = (d: { profs?: Prof[]; suggestions?: Prof[]; region?: Prof[] }) =>
      cargadas.set(clave, { profs: [], suggestions: [], region: [], ...d, t: Date.now() });
    // Con los datos del HTML no se vacía la lista mientras llega la consulta.
    const delHtml = datosDePagina();
    setLoaded(!!delHtml);
    setFallo(false);
    setProfs(delHtml?.profs ?? []);
    setSuggestions(delHtml?.suggestions ?? []);
    if (delHtml?.region) setRegion(delHtml.region);
    const roles = ROLE_MAP[categorySlug] ?? ['dj'];
    const completa = !!deRegion || esPaginaCompleta(categorySlug, ciudad);

    // Match por el array `roles` ademas de por el `role` singular: un segundo
    // rol se guarda en `roles`, y filtrar solo por `role` dejaba fuera de esta
    // pagina a quien lo tuviera (Aitana, 4 sep 2026: role='staff',
    // roles=['staff','azafata'], no salia en ninguna pagina de azafatas).
    const roleFilter = [
      ...roles.map(r => `role.eq.${r}`),
      ...roles.map(r => `roles.cs.{${r}}`),
    ].join(',');

    supabase
      .from('profiles')
      .select('user_id,display_name,photo_url,directorio_ok,bio,zone,city_ref,role,roles,score,is_verified,audio_embed_url,audio_session_urls,sesion_tarjeta_url,portfolio_urls,created_at,hourly_rate,genres,subscription_tier,ficha3d_url,ficha3d_foto,ficha3d_off')
      .or(roleFilter)
      // Un empresario puede tener 'mago' en `roles` (segundo oficio marcado
      // por error o dato legacy) y coincidir con roleFilter via roles.cs — se
      // excluye explicitamente porque busca y contrata, no le contratan
      // (caso real: MAGIG DREAMS, 12 sep 2026).
      .neq('role', 'empresario')
      // is_primary marca el perfil principal de una cuenta de agencia con
      // varios perfiles (useProfile.tsx). Filtrar por él aquí escondía a todo
      // profesional con un único perfil, porque createProfile lo inserta como
      // false y nada lo asciende: 31 de 34 perfiles quedaban invisibles en
      // todas las páginas de ciudad. Se ordena por él, como hacen Landing.tsx
      // y Auth.tsx, en vez de excluir.
      // Cuenta la zona literal (el pueblo que escribio el profesional) O su
      // city_ref, la ciudad grande de referencia que le asigna la BD. Con solo
      // el ilike, quien vive en un pueblo no aparecia en ninguna pagina de
      // ciudad: una profesional de Benidorm no salia en Alicante. El sitemap
      // usa este mismo criterio (matchesProfileCity en city-inventory.mjs); si
      // los dos se desincronizan, se publican URLs que renderizan vacias.
      .or((deRegion ? deRegion.todas : [ciudad]).map(c => `zone.ilike.%${c}%,city_ref.eq.${c}`).join(','))
      // Respeta is_public, que la RLS no filtra: un perfil marcado como no
      // público (p.ej. el que tiene un email por nombre) no debe listarse.
      .or('is_public.is.null,is_public.eq.true')
      .order('is_primary', { ascending: false })
      .order('score', { ascending: false })
      .limit(completa ? 80 : 6)
      .then(({ data, error }) => {
        // Un fallo de red no es una ciudad vacía: ni "Aún no hay" ni sugerencias.
        if (error) { if (!delHtml) setFallo(true); return; }
        // Una cuenta puede tener varios perfiles: en la página completa sale una vez.
        const vistos = new Set<string>();
        // Rol principal o, como mucho con 2 oficios marcados, uno adicional (lib/rolesVisibles).
        const gated = gateNoPhoto((data ?? []).filter(p => apareceEnRol(p as { role?: string | null; roles?: string[] | null }, roles))).filter(p => !completa || (!vistos.has(p.user_id) && !!vistos.add(p.user_id)));
        if (gated.length) {
          const filas = ordenarFichas(gated);
          const lista = (deRegion ? djsDePagina(filas, deRegion) : filas).map(profDeFila);
          const todos = deRegion ? filas.map(profDeFila) : [];
          setProfs(lista);
          if (deRegion) setRegion(todos);
          guardar({ profs: lista, region: todos });
          setLoaded(true);
        } else {
          // No hay en esta ciudad — cargar sugerencias nacionales
          supabase
            .from('profiles')
            .select('user_id,display_name,photo_url,directorio_ok,bio,zone,role,roles,score,is_verified,audio_embed_url,audio_session_urls,sesion_tarjeta_url,portfolio_urls,created_at,subscription_tier,ficha3d_url,ficha3d_foto,ficha3d_off')
            .or(roleFilter)
            .neq('role', 'empresario')
            .or('is_public.is.null,is_public.eq.true')
            .order('is_primary', { ascending: false })
            .order('score', { ascending: false })
            .limit(4)
            .then(({ data: sug }) => {
              const otras = gateNoPhoto((sug ?? []).filter(p => apareceEnRol(p as { role?: string | null; roles?: string[] | null }, roles))).map(profDeFila);
              setSuggestions(otras);
              guardar({ suggestions: otras });
              setLoaded(true);
            });
        }
      });
  }, [ciudad, categorySlug]);

  return { profs, suggestions, loaded, fallo, region };
}

type CityInfo = {
  ciudad: string;
  slug: string;
  venues: string[];
  precioMin: string;
  precioMax: string;
  seasonal?: {
    badge: string;
    months: string;
    highlight: string;
    keywords: string[];
  };
};

export const CITIES: Record<string, CityInfo> = {
  madrid:    { ciudad: 'Madrid',    slug: 'madrid',    venues: ['Fabrik', 'Mondo Disko', 'Teatro Barceló', 'Opium Madrid', 'Charada'],         precioMin: '60€',  precioMax: '300€' },
  barcelona: { ciudad: 'Barcelona', slug: 'barcelona', venues: ['Apolo', 'Razzmatazz', 'Sala Nitsa', 'Input', 'Pacha Barcelona'],              precioMin: '80€',  precioMax: '400€' },
  valencia:  { ciudad: 'Valencia',  slug: 'valencia',  venues: ['Lolita Valencia', 'Radio City', 'Akuarela', 'Sala Wah Wah', 'Garaje Beat'],   precioMin: '50€',  precioMax: '250€' },
  sevilla:   { ciudad: 'Sevilla',   slug: 'sevilla',   venues: ['Boss Club', 'Joy Eslava Sevilla', 'Sala Malandar', 'Antique Theatre', 'Cats'], precioMin: '40€',  precioMax: '200€' },
  malaga:    { ciudad: 'Málaga',    slug: 'malaga',    venues: ['Teatro Cervantes', 'Sala Velvet', 'Liceo', 'Sojo Club', 'Theatro Club'],        precioMin: '40€',  precioMax: '180€',
    seasonal: {
      badge: '☀️ Costa del Sol',
      months: 'Abril a Octubre',
      highlight: 'Málaga y la Costa del Sol concentran una alta demanda de profesionales para bodas en finca, terrazas de hotel y eventos privados en verano.',
      keywords: ['DJ Málaga verano', 'DJ bodas Costa del Sol', 'camareros eventos Málaga', 'DJ terraza Málaga', 'personal extra hostelería Málaga'],
    },
  },
  bilbao:    { ciudad: 'Bilbao',    slug: 'bilbao',    venues: ['Kafe Antzokia', 'Sala Bilborock', 'Cotton Club', 'La Noche', 'Fever'],         precioMin: '50€',  precioMax: '220€' },
  zaragoza:  { ciudad: 'Zaragoza',  slug: 'zaragoza',  venues: ['Sala Oasis', 'El Plata', 'Sala López', 'Casa del Loco', 'Amnesia'],           precioMin: '35€',  precioMax: '160€' },
  murcia:    { ciudad: 'Murcia',    slug: 'murcia',    venues: ['Garaje Club', 'B12', 'La Puerta Falsa', 'Sala Rambla', 'Hangar'],             precioMin: '30€',  precioMax: '150€' },
  palma:     { ciudad: 'Palma',     slug: 'palma',     venues: ['Pacha Mallorca', 'Tito\'s', 'Nikki Beach', 'Bésame', 'Es Gremi'],            precioMin: '60€',  precioMax: '350€',
    seasonal: {
      badge: '🌴 Temporada Alta',
      months: 'Mayo a Octubre',
      highlight: 'Mallorca concentra cientos de eventos privados en fincas, villas y yates de junio a septiembre. La demanda de DJs y camareros se multiplica x3 en verano.',
      keywords: ['DJ Mallorca verano', 'DJ villa Mallorca', 'camareros temporada Palma', 'DJ pool party Mallorca', 'personal extra hostelería Mallorca'],
    },
  },
  ibiza:     { ciudad: 'Ibiza',     slug: 'ibiza',     venues: ['Amnesia', 'Pacha', 'DC-10', 'Hi Ibiza', 'Ushuaïa'],                           precioMin: '150€', precioMax: '2000€',
    seasonal: {
      badge: 'Temporada Ibiza',
      months: 'Mayo a Septiembre',
      highlight: 'Ibiza es el epicentro mundial de eventos privados en villa, pool parties y yates de mayo a octubre. Los mejores profesionales se agotan con semanas de antelación.',
      keywords: ['DJ villa Ibiza', 'DJ fiesta privada Ibiza', 'DJ pool party Ibiza', 'DJ eventos Ibiza', 'camareros temporada Ibiza', 'personal extra hostelería Ibiza'],
    },
  },
  alicante:      { ciudad: 'Alicante',           slug: 'alicante',      venues: ['Sala Stereo', 'Oz Club', 'Arena Discoteca', 'Chocolat Club', 'Sala Oz'],          precioMin: '40€', precioMax: '200€',
    seasonal: { badge: '☀️ Costa Blanca', months: 'Abril a Octubre', highlight: 'Alicante y la Costa Blanca concentran bodas en finca, fiestas en villa y eventos de playa con alta demanda en verano.', keywords: ['DJ Alicante verano', 'DJ bodas Costa Blanca', 'camareros eventos Alicante'] },
  },
  granada:       { ciudad: 'Granada',            slug: 'granada',       venues: ['Sala Industrial Copera', 'El Camborio', 'Clandestino', 'Suite Granada', 'Planta Baja'], precioMin: '35€', precioMax: '180€' },
  cordoba:       { ciudad: 'Córdoba',            slug: 'cordoba',       venues: ['Teatro Cómico', 'Sala Zero', 'Week Club', 'El Tablón', 'Sala Noches'],              precioMin: '30€', precioMax: '160€' },
  valladolid:    { ciudad: 'Valladolid',         slug: 'valladolid',    venues: ['Sala Cuatro', 'Tótem Club', 'Malandar Valladolid', 'Planta Baja', 'Le Club'],       precioMin: '30€', precioMax: '150€' },
  sansebastian:  { ciudad: 'San Sebastián',      slug: 'sansebastian',  venues: ['Bataplan', 'Ku Discoteca', 'Etxekalte', 'Sala Dabadaba', 'Mau Mau'],               precioMin: '60€', precioMax: '280€' },
  santander:     { ciudad: 'Santander',          slug: 'santander',     venues: ['Sala El Tren', 'Pub Wenceslao', 'Suite Santander', 'Nuit Club', 'La Parka'],        precioMin: '35€', precioMax: '160€',
    seasonal: { badge: '🌊 Verano Cantábrico', months: 'Junio a Septiembre', highlight: 'Santander activa su temporada de eventos en verano: bodas en finca, terrazas de hotel y fiestas privadas junto al mar.', keywords: ['DJ Santander verano', 'DJ eventos Cantabria', 'camareros bodas Santander'] },
  },
  coruna:        { ciudad: 'A Coruña',           slug: 'coruna',        venues: ['Mardi Gras', 'Plastic', 'Discoteca Playa Club', 'Suite Coruña', 'Metrópolis'],      precioMin: '35€', precioMax: '170€' },
  tenerife:      { ciudad: 'Tenerife',           slug: 'tenerife',      venues: ['Papagayo Beach Club', 'Monkey Beach Club', 'Café Latino', 'Tramps Tenerife', 'Prisma'], precioMin: '50€', precioMax: '300€',
    seasonal: { badge: '🌴 Canarias Todo el Año', months: 'Todo el año', highlight: 'Tenerife tiene temporada activa los 12 meses. Sur de Tenerife concentra hoteles de lujo, bodas internacionales y eventos en villa con alta demanda constante.', keywords: ['DJ Tenerife eventos', 'DJ bodas Tenerife', 'camareros temporada Tenerife', 'DJ sur Tenerife'] },
  },
  laspalmas:     { ciudad: 'Las Palmas',         slug: 'laspalmas',     venues: ['Café Olivo', 'Discoteca Flower Power', 'Suite Las Palmas', 'La Cueva', 'Pacha Gran Canaria'], precioMin: '40€', precioMax: '250€',
    seasonal: { badge: '🌴 Gran Canaria', months: 'Todo el año', highlight: 'Las Palmas y Gran Canaria tienen demanda constante de DJs y personal de eventos todo el año, con picos en Carnaval y verano.', keywords: ['DJ Las Palmas eventos', 'DJ Gran Canaria', 'camareros eventos Las Palmas'] },
  },
  lapalma:       { ciudad: 'La Palma',           slug: 'lapalma',       venues: ['Sala El Tiempo', 'Discoteca Folías', 'Club Náutico La Palma', 'Terraza Parador', 'La Bodeguita'], precioMin: '35€', precioMax: '180€',
    seasonal: { badge: '🌋 Isla Bonita', months: 'Todo el año', highlight: 'La Palma crece en turismo de lujo y bodas en entorno natural único. La isla sufre escasez crónica de profesionales. XPEAK cubre esa demanda.', keywords: ['DJ La Palma Canarias', 'DJ bodas La Palma', 'camareros eventos La Palma', 'personal eventos isla La Palma'] },
  },
  lanzarote:     { ciudad: 'Lanzarote',          slug: 'lanzarote',     venues: ['Jameos del Agua', 'La Cueva del Diablo', 'Papagayo Lanzarote', 'Suite Lanzarote', 'Costa Teguise Club'], precioMin: '50€', precioMax: '280€',
    seasonal: { badge: '🌋 Lanzarote', months: 'Todo el año', highlight: 'Lanzarote combina turismo internacional todo el año con bodas en entornos volcánicos únicos. Alta demanda de DJs y personal para hoteles y eventos privados.', keywords: ['DJ Lanzarote eventos', 'DJ bodas Lanzarote', 'camareros hoteles Lanzarote'] },
  },
  fuerteventura: { ciudad: 'Fuerteventura',      slug: 'fuerteventura', venues: ['Waikiki Beach Club', 'Suite Fuerteventura', 'Oasis Park', 'Sands Beach Club', 'La Pared Club'],  precioMin: '40€', precioMax: '250€',
    seasonal: { badge: '🏄 Fuerteventura', months: 'Todo el año', highlight: 'Fuerteventura concentra resorts internacionales, kite surf y bodas en playa. Demanda constante de DJs y personal para eventos en hotel y fiestas privadas.', keywords: ['DJ Fuerteventura bodas', 'DJ eventos Fuerteventura', 'camareros resorts Fuerteventura'] },
  },
  menorca:       { ciudad: 'Menorca',            slug: 'menorca',       venues: ['Cova d\'en Xoroi', 'Es Cau', 'Suite Mahón', 'Casino San Clemente', 'Cafe Balear'],   precioMin: '60€', precioMax: '320€',
    seasonal: { badge: '🌿 Menorca', months: 'Mayo a Octubre', highlight: 'Menorca es destino de lujo y bodas exclusivas. Cova den Xoroi es uno de los clubs más icónicos de España. Alta demanda de profesionales para eventos privados y bodas en finca.', keywords: ['DJ Menorca bodas', 'DJ Menorca eventos', 'camareros bodas Menorca', 'DJ Cova den Xoroi'] },
  },
  formentera:    { ciudad: 'Formentera',         slug: 'formentera',    venues: ['Beso Beach', 'Juan y Andrea', 'Hostal La Savina', 'Es Pujols Club', 'Fonda Pepe'],   precioMin: '120€', precioMax: '1500€',
    seasonal: { badge: '🏝️ Formentera', months: 'Junio a Septiembre', highlight: 'Formentera es el destino más exclusivo del Mediterráneo. Fiestas privadas en villa, yates y beach clubs de lujo con DJs de primer nivel. Demanda altísima y oferta casi inexistente.', keywords: ['DJ Formentera villa', 'DJ fiesta privada Formentera', 'DJ Formentera verano', 'camareros Formentera'] },
  },
  // Ciudades ampliadas — cobertura nacional completa
  vigo:          { ciudad: 'Vigo',               slug: 'vigo',          venues: ['Pub Modus', 'Discoteca Acuario', 'Sala Radar', 'Why Not Vigo', 'Chaman Club'],        precioMin: '35€', precioMax: '160€' },
  santiago:      { ciudad: 'Santiago de Compostela', slug: 'santiago',  venues: ['Sala Capitol', 'Modus Vivendi', 'The Old House', 'Pub Momo', 'Discoteca Azabache'],  precioMin: '35€', precioMax: '160€' },
  gijon:         { ciudad: 'Gijón',              slug: 'gijon',         venues: ['Sala Acapulco', 'Discoteca 2001', 'Pub Triskel', 'Sala Albéniz', 'Club Escape'],      precioMin: '30€', precioMax: '150€' },
  oviedo:        { ciudad: 'Oviedo',             slug: 'oviedo',        venues: ['Sala Gruta', 'La Cámara', 'Discoteca Ciao', 'Pub Bambú', 'Sala Ítaca'],              precioMin: '30€', precioMax: '150€' },
  vitoria:       { ciudad: 'Vitoria-Gasteiz',    slug: 'vitoria',       venues: ['Sala Comercial', 'Discoteca Ozono', 'Pub Laredo', 'El Jardín', 'Sala Aplauso'],      precioMin: '35€', precioMax: '160€' },
  pamplona:      { ciudad: 'Pamplona',           slug: 'pamplona',      venues: ['Sala Totem', 'Discoteca Reverb', 'Pub Txoko', 'La Morea Club', 'Sala Zentral'],      precioMin: '35€', precioMax: '170€' },
  logrono:       { ciudad: 'Logroño',            slug: 'logrono',       venues: ['Pub Peñas', 'Discoteca Sala 8', 'Club Escena', 'La Cueva', 'Sala Gonzalo'],          precioMin: '30€', precioMax: '140€' },
  salamanca:     { ciudad: 'Salamanca',          slug: 'salamanca',     venues: ['Camelot Club', 'Gatsby Club', 'Sala Versalles', 'Disco Safari', 'Pub Doctor'],       precioMin: '30€', precioMax: '150€' },
  toledo:        { ciudad: 'Toledo',             slug: 'toledo',        venues: ['Sala Lava', 'Discoteca Manhattan', 'Pub El Corral', 'Circus Club', 'La Sala'],        precioMin: '30€', precioMax: '140€' },
  albacete:      { ciudad: 'Albacete',           slug: 'albacete',      venues: ['Sala Big Ben', 'Discoteca Sphaerum', 'Pub San Juan', 'Club Génesis', 'La Riviera'],   precioMin: '25€', precioMax: '130€' },
  marbella:      { ciudad: 'Marbella',           slug: 'marbella',      venues: ['Ocean Club', 'Nikki Beach Marbella', 'Suite 88', 'Olivia Valere', 'Buddha'],          precioMin: '80€', precioMax: '600€',
    seasonal: { badge: '☀️ Costa del Sol VIP', months: 'Mayo a Octubre', highlight: 'Marbella es el destino premium de la Costa del Sol. Beach clubs, fincas de lujo y villas de alta gama concentran la mayor demanda de DJs y staff de alto nivel.', keywords: ['DJ Marbella villa', 'DJ Marbella boda', 'camareros Marbella beach club'] } },
  benidorm:      { ciudad: 'Benidorm',           slug: 'benidorm',      venues: ['Penélope Club', 'Ku Benidorm', 'Disco 9 Club', 'Benidorm Palace', 'Sala Pub'],        precioMin: '40€', precioMax: '250€',
    seasonal: { badge: '🌞 Temporada Benidorm', months: 'Abril a Octubre', highlight: 'Benidorm concentra la mayor densidad de clubs y hoteles por habitante de España. Alta demanda de DJs y personal de hostelería todo el verano.', keywords: ['DJ Benidorm verano', 'camareros hoteles Benidorm'] } },
  sitges:        { ciudad: 'Sitges',             slug: 'sitges',        venues: ['Atlantida Sitges', 'Privilege Sitges', 'El Patio', 'Organic Club', 'Bar Parrot'],     precioMin: '60€', precioMax: '300€',
    seasonal: { badge: '🌊 Sitges', months: 'Mayo a Octubre', highlight: 'Sitges concentra eventos, festivales y bodas todo el verano. Alta demanda de DJs y personal para eventos de playa y fiestas privadas.', keywords: ['DJ Sitges eventos', 'DJ Sitges boda', 'camareros Sitges'] } },
  tarragona:     { ciudad: 'Tarragona',          slug: 'tarragona',     venues: ['Sala Zeppelin', 'Discoteca Tequila', 'Pub Saratoga', 'Club Cocoa', 'Sala B5'],       precioMin: '40€', precioMax: '180€' },
  lleida:        { ciudad: 'Lleida',             slug: 'lleida',        venues: ['Sala Capitol', 'Discoteca Cheers', 'Pub Molino', 'Club Lotus', 'Sala Indiana'],       precioMin: '25€', precioMax: '130€' },
  girona:        { ciudad: 'Girona',             slug: 'girona',        venues: ['Sala Platea', 'Pub La Sala', 'Club Borsalino', 'Discoteca Rocambola', 'Neon Club'],   precioMin: '40€', precioMax: '180€' },
  castellon:     { ciudad: 'Castellón',          slug: 'castellon',     venues: ['Discoteca Zona', 'Pub Mónaco', 'Sala B12', 'Club Zenith', 'La Fábrica'],             precioMin: '30€', precioMax: '150€' },
  almeria:       { ciudad: 'Almería',            slug: 'almeria',       venues: ['Sala Torresolo', 'Discoteca El Pueblo', 'Club Maxi', 'Pub Bamboleo', 'La Bodega'],    precioMin: '30€', precioMax: '150€' },
  huelva:        { ciudad: 'Huelva',             slug: 'huelva',        venues: ['Sala Mandala', 'Discoteca Zeus', 'Pub Rincón', 'Club Cosmos', 'La Traca'],            precioMin: '25€', precioMax: '130€' },
  jaen:          { ciudad: 'Jaén',               slug: 'jaen',          venues: ['Sala Olympo', 'Discoteca Galaxia', 'Pub Mandrágora', 'Club Noctámbulos', 'El Rincón'], precioMin: '25€', precioMax: '120€' },
  cadiz:         { ciudad: 'Cádiz',              slug: 'cadiz',         venues: ['Sala La Clandestina', 'Discoteca Moma', 'Pub El Balandro', 'Club 7 Vidas', 'La Peña'], precioMin: '30€', precioMax: '150€' },
  badajoz:       { ciudad: 'Badajoz',            slug: 'badajoz',       venues: ['Sala Zona 5', 'Discoteca Avenue', 'Pub Eterno', 'Club Eskalera', 'La Noche'],         precioMin: '25€', precioMax: '120€' },
  caceres:       { ciudad: 'Cáceres',            slug: 'caceres',       venues: ['Sala Música', 'Discoteca La Madrugada', 'Pub Barón', 'Club Xplore', 'El Corcho'],    precioMin: '25€', precioMax: '120€' },
  leon:          { ciudad: 'León',               slug: 'leon',          venues: ['Sala Maravillas', 'Discoteca Houdini', 'Pub Claustro', 'Club Studio', 'La Noche'],   precioMin: '25€', precioMax: '130€' },
  burgos:        { ciudad: 'Burgos',             slug: 'burgos',        venues: ['Sala Bohemio', 'Discoteca Atenas', 'Pub La Mafia', 'Club Atlético', 'La Trastienda'], precioMin: '25€', precioMax: '130€' },
  segovia:       { ciudad: 'Segovia',            slug: 'segovia',       venues: ['Sala El Alcázar', 'Pub Mesón', 'Club Medieval', 'Terraza La Muralla', 'El Refugio'],  precioMin: '30€', precioMax: '140€' },
  pontevedra:    { ciudad: 'Pontevedra',         slug: 'pontevedra',    venues: ['Sala Karma', 'Pub Alameda', 'Discoteca Bahía', 'Club 5 Sentidos', 'La Noche'],        precioMin: '30€', precioMax: '140€' },
  lugo:          { ciudad: 'Lugo',               slug: 'lugo',          venues: ['Sala Lugo', 'Pub La Merced', 'Discoteca Galaxia', 'Club Espiral', 'El Molino'],       precioMin: '25€', precioMax: '120€' },
  ourense:       { ciudad: 'Ourense',            slug: 'ourense',       venues: ['Sala As Burgas', 'Pub Cardenal', 'Discoteca Domus', 'Club Thermal', 'La Taberna'],    precioMin: '25€', precioMax: '120€' },
  avila:         { ciudad: 'Ávila',              slug: 'avila',         venues: ['Sala Muralla', 'Pub Medieval', 'Discoteca Siglo XV', 'Club Torreón', 'La Bodega'],    precioMin: '25€', precioMax: '120€' },
  cuenca:        { ciudad: 'Cuenca',             slug: 'cuenca',        venues: ['Sala Casas Colgadas', 'Pub El Ventilador', 'Club Serranía', 'Discoteca Matrix', 'El Hoyo'], precioMin: '25€', precioMax: '120€' },
  guadalajara:   { ciudad: 'Guadalajara',        slug: 'guadalajara',   venues: ['Sala Carena', 'Discoteca Azteca', 'Pub El Palacio', 'Club Fuente', 'La Estrella'],    precioMin: '25€', precioMax: '130€' },
  huesca:        { ciudad: 'Huesca',             slug: 'huesca',        venues: ['Sala Pirámide', 'Pub Montearagón', 'Discoteca Helios', 'Club Pyros', 'La Cueva'],     precioMin: '25€', precioMax: '120€' },
  teruel:        { ciudad: 'Teruel',             slug: 'teruel',        venues: ['Sala Mudéjar', 'Pub Amantes', 'Discoteca El Torico', 'Club Aragón', 'La Taberna'],    precioMin: '20€', precioMax: '110€' },
  soria:         { ciudad: 'Soria',              slug: 'soria',         venues: ['Sala Duero', 'Pub La Numancia', 'Discoteca Medinaceli', 'Club Pinar', 'El Rincón'],   precioMin: '20€', precioMax: '100€' },
  elche:         { ciudad: 'Elche',              slug: 'elche',         venues: ['Sala Palmeral', 'Discoteca Noctambulos', 'Pub Altamira', 'Club Milenio', 'La Nit'],   precioMin: '35€', precioMax: '160€' },
  cartagena:     { ciudad: 'Cartagena',          slug: 'cartagena',     venues: ['Sala Arsenal', 'Discoteca Anfiteatro', 'Pub Naval', 'Club Mediterráneo', 'La Cueva'], precioMin: '30€', precioMax: '150€' },
  jerez:         { ciudad: 'Jerez de la Frontera', slug: 'jerez',       venues: ['Sala Jerez', 'Discoteca Karting', 'Pub El Gallo', 'Club Bodega', 'La Tasca'],        precioMin: '30€', precioMax: '150€' },
  costaadeje:    { ciudad: 'Costa Adeje',        slug: 'costaadeje',    venues: ['Hard Rock Tenerife', 'Papagayo Beach Club', 'El Cine Club', 'Tropic Club', 'Monkey Beach'], precioMin: '60€', precioMax: '350€',
    seasonal: { badge: '🌴 Sur Tenerife', months: 'Todo el año', highlight: 'Costa Adeje y el sur de Tenerife concentran hoteles de lujo, bodas internacionales y eventos privados todo el año.', keywords: ['DJ Costa Adeje', 'DJ bodas sur Tenerife', 'camareros hoteles Costa Adeje'] } },
  // Municipios grandes
  fuengirola:    { ciudad: 'Fuengirola',          slug: 'fuengirola',    venues: ['Marenostrum Resort', 'Sala Mango', 'Pub Sea Garden', 'Club Yate', 'La Quinta'],      precioMin: '45€', precioMax: '220€',
    seasonal: { badge: '☀️ Costa del Sol', months: 'Abril a Octubre', highlight: 'Fuengirola es uno de los municipios turísticos más activos de la Costa del Sol, con alta demanda de DJs y personal para hoteles y eventos en verano.', keywords: ['DJ Fuengirola verano', 'camareros eventos Fuengirola', 'DJ bodas Fuengirola'] } },
  torremolinos:  { ciudad: 'Torremolinos',        slug: 'torremolinos',  venues: ['Sala Waikiki', 'Discoteca Palladium', 'Pub Nogalera', 'Club Havana', 'La Taberna'],  precioMin: '40€', precioMax: '200€',
    seasonal: { badge: '☀️ Costa del Sol', months: 'Abril a Octubre', highlight: 'Torremolinos concentra clubs y hoteles de playa con alta demanda de DJs y staff en verano. Ambiente cosmopolita y eventos LGBTQ+.', keywords: ['DJ Torremolinos verano', 'DJ Torremolinos clubs', 'camareros Torremolinos'] } },
  benalmadena:   { ciudad: 'Benalmádena',         slug: 'benalmadena',   venues: ['Casino Torrequebrada', 'Sala Fortuna', 'Pub Puerto Marina', 'Club Kiu', 'La Arena'], precioMin: '40€', precioMax: '200€',
    seasonal: { badge: '☀️ Costa del Sol', months: 'Abril a Octubre', highlight: 'Benalmádena y su Puerto Marina concentran restaurantes, clubs y eventos en verano. Casino Torrequebrada es referencia de entretenimiento en la Costa del Sol.', keywords: ['DJ Benalmádena', 'camareros Puerto Marina', 'DJ eventos Benalmádena'] } },
  estepona:      { ciudad: 'Estepona',            slug: 'estepona',      venues: ['Sala La Rada', 'Discoteca Suite', 'Pub Bodegas', 'Club Cosmo', 'La Terraza'],        precioMin: '45€', precioMax: '250€',
    seasonal: { badge: '☀️ Costa del Sol', months: 'Mayo a Octubre', highlight: 'Estepona está en auge con nuevos complejos de lujo y campos de golf. Alta demanda de DJs y personal para eventos en villas y fincas.', keywords: ['DJ Estepona', 'camareros Estepona eventos', 'DJ boda Estepona'] } },
  gandia:        { ciudad: 'Gandía',              slug: 'gandia',        venues: ['Discoteca Spook', 'Sala Norte', 'Pub Heaven', 'Club Ítaca', 'La Crema'],            precioMin: '35€', precioMax: '180€',
    seasonal: { badge: '🌊 Valencia Coast', months: 'Junio a Septiembre', highlight: 'Gandía es el destino de eventos y entretenimiento más activo de la Comunidad Valenciana en verano. Spook Factory es referencia nacional de música electrónica.', keywords: ['DJ Gandía verano', 'DJ Spook Gandía', 'camareros eventos Gandía'] } },
  denia:         { ciudad: 'Dénia',               slug: 'denia',         venues: ['Sala La Pedrera', 'Pub El Quinto', 'Club Faralló', 'La Raqueta', 'Terraza Tramontana'], precioMin: '40€', precioMax: '200€',
    seasonal: { badge: '🌊 Costa Blanca Norte', months: 'Mayo a Septiembre', highlight: 'Dénia combina turismo familiar y de lujo con bodas en finca y eventos privados. Alta demanda de DJs y camareros en verano.', keywords: ['DJ Dénia bodas', 'camareros eventos Dénia', 'DJ fiesta privada Dénia'] } },
  calpe:         { ciudad: 'Calpe',               slug: 'calpe',         venues: ['Club Salinas', 'Pub El Peñón', 'Discoteca Infinity', 'Terraza Ifach', 'La Lonja'],   precioMin: '40€', precioMax: '200€',
    seasonal: { badge: '🌊 Costa Blanca', months: 'Mayo a Septiembre', highlight: 'Calpe y el Peñón de Ifach son referencia en bodas con vistas al mar y eventos privados de lujo en la Costa Blanca.', keywords: ['DJ Calpe boda', 'camareros Calpe eventos', 'DJ fiesta privada Calpe'] } },
  javea:         { ciudad: 'Jávea',               slug: 'javea',         venues: ['Club Náutico Jávea', 'Pub Tossalet', 'Discoteca Pirámide', 'La Siesta', 'El Arenal Club'], precioMin: '50€', precioMax: '280€',
    seasonal: { badge: '🌊 Costa Blanca', months: 'Mayo a Septiembre', highlight: 'Jávea es destino premium en la Costa Blanca con alta concentración de residentes europeos. Bodas en villa y eventos exclusivos todo el verano.', keywords: ['DJ Jávea bodas', 'camareros Jávea eventos', 'DJ villa Jávea'] } },
  talavera:      { ciudad: 'Talavera de la Reina', slug: 'talavera',     venues: ['Sala Kalipso', 'Discoteca La Fábrica', 'Pub Aljibe', 'Club Menfis', 'La Vega'],     precioMin: '25€', precioMax: '130€' },
  getafe:        { ciudad: 'Getafe',              slug: 'getafe',        venues: ['Sala Bonavista', 'Discoteca Area', 'Pub Getafe Center', 'Club 4', 'La Esquina'],     precioMin: '30€', precioMax: '150€' },
  alcorcon:      { ciudad: 'Alcorcón',            slug: 'alcorcon',      venues: ['Sala Independencia', 'Pub Alcazar', 'Discoteca Fenix', 'Club Base', 'La Pista'],     precioMin: '30€', precioMax: '150€' },
  leganes:       { ciudad: 'Leganés',             slug: 'leganes',       venues: ['Sala La Herrería', 'Pub Madrid Sur', 'Discoteca Ozone', 'Club Central', 'La Nave'],  precioMin: '30€', precioMax: '150€' },
  mostoles:      { ciudad: 'Móstoles',            slug: 'mostoles',      venues: ['Sala Altair', 'Pub Paseo', 'Discoteca Escena', 'Club Olimpo', 'La Zona'],           precioMin: '30€', precioMax: '150€' },
  fuenlabrada:   { ciudad: 'Fuenlabrada',         slug: 'fuenlabrada',   venues: ['Sala Zeus', 'Pub Plaza Norte', 'Discoteca Génesis', 'Club Babel', 'La Cueva'],      precioMin: '30€', precioMax: '140€' },
  badalona:      { ciudad: 'Badalona',            slug: 'badalona',      venues: ['Sala Razzmatazz Badalona', 'Pub Mar Badalona', 'Discoteca Cosmos', 'Club Sirius', 'La Plataforma'], precioMin: '40€', precioMax: '180€' },
  hospitalet:    { ciudad: "L'Hospitalet",        slug: 'hospitalet',    venues: ['Sala Apolo 2', 'Pub Rambla', 'Discoteca La Farga', 'Club Central', 'La Nave'],      precioMin: '40€', precioMax: '180€' },
  sabadell:      { ciudad: 'Sabadell',            slug: 'sabadell',      venues: ['Sala Rix', 'Pub El Vapor', 'Discoteca Space', 'Club Groove', 'La Industria'],       precioMin: '35€', precioMax: '170€' },
  terrassa:      { ciudad: 'Terrassa',            slug: 'terrassa',      venues: ['Sala Ègara', 'Pub La Mina', 'Discoteca Colors', 'Club Universe', 'La Fàbrica'],     precioMin: '35€', precioMax: '170€' },
  cornella:      { ciudad: 'Cornellà',            slug: 'cornella',      venues: ['Sala Bikini Sur', 'Pub Riera', 'Discoteca Antilla', 'Club Mix', 'La Zona'],         precioMin: '35€', precioMax: '170€' },
  manresa:       { ciudad: 'Manresa',             slug: 'manresa',       venues: ['Sala Stroika', 'Pub Casino', 'Discoteca Nit', 'Club La Llum', 'El Casal'],          precioMin: '30€', precioMax: '150€' },
  mataro:        { ciudad: 'Mataró',              slug: 'mataro',        venues: ['Sala Rock Dreams', 'Pub La Mar', 'Discoteca Mond', 'Club Proa', 'La Fàbrica'],      precioMin: '35€', precioMax: '160€' },
  reus:          { ciudad: 'Reus',                slug: 'reus',          venues: ['Sala Fortuny', 'Pub La Cartuja', 'Discoteca Cosmos', 'Club Eros', 'El Mercat'],     precioMin: '30€', precioMax: '150€' },
  elda:          { ciudad: 'Elda',                slug: 'elda',          venues: ['Sala Altea', 'Pub La Molineta', 'Discoteca Metrópolis', 'Club Alce', 'La Cueva'],   precioMin: '25€', precioMax: '130€' },
  torrevieja:    { ciudad: 'Torrevieja',          slug: 'torrevieja',    venues: ['Sala Mar', 'Pub Playa', 'Discoteca Picadilly', 'Club Nix', 'La Caleta'],            precioMin: '35€', precioMax: '180€',
    seasonal: { badge: '🌊 Costa Blanca Sur', months: 'Mayo a Octubre', highlight: 'Torrevieja concentra turismo europeo y residentes del norte con alta demanda de DJs y personal para eventos en verano.', keywords: ['DJ Torrevieja verano', 'camareros Torrevieja', 'DJ bodas Torrevieja'] } },
  orihuela:      { ciudad: 'Orihuela Costa',      slug: 'orihuela',      venues: ['Sala Zenia', 'Pub La Manga', 'Discoteca Dreams', 'Club Playa Flamenca', 'La Cala'],  precioMin: '35€', precioMax: '180€',
    seasonal: { badge: '🌊 Costa Blanca Sur', months: 'Mayo a Octubre', highlight: 'Orihuela Costa y La Zenia concentran urbanizaciones de lujo con bodas en finca y eventos privados en temporada alta.', keywords: ['DJ Orihuela Costa', 'camareros Orihuela eventos', 'DJ bodas Orihuela'] } },
  valdemoro:     { ciudad: 'Valdemoro',           slug: 'valdemoro',     venues: ['Sala Central', 'Pub La Plaza', 'Discoteca Oasis', 'Club Zona', 'El Gato'],          precioMin: '25€', precioMax: '130€' },
  pozuelo:       { ciudad: 'Pozuelo de Alarcón',  slug: 'pozuelo',       venues: ['Sala Pozuelo', 'Pub La Dehesa', 'Discoteca Campus', 'Club Alto', 'La Finca'],       precioMin: '40€', precioMax: '200€' },
  majadahonda:   { ciudad: 'Majadahonda',         slug: 'majadahonda',   venues: ['Sala Majadahonda', 'Pub La Estación', 'Discoteca Classic', 'Club Monte', 'El Lago'], precioMin: '40€', precioMax: '200€' },
  elmasnou:      { ciudad: 'El Masnou',           slug: 'elmasnou',      venues: ['Sala Port', 'Pub La Barca', 'Club Mar', 'Terraza El Masnou', 'La Riba'],            precioMin: '40€', precioMax: '180€' },
  vilanova:      { ciudad: 'Vilanova i la Geltrú', slug: 'vilanova',     venues: ['Sala Maldà', 'Pub La Geltrú', 'Discoteca Cosmos', 'Club Maresme', 'La Musclera'],   precioMin: '40€', precioMax: '180€' },
};

type CategoryInfo = {
  label: string;
  keyword: string;
  unidad: string;
  desc: (ciudad: string) => string;
  intro: (ciudad: string, venues: string[]) => string;
  faqs: (ciudad: string, precio: string) => { q: string; a: string }[];
};

export const CATEGORIES: Record<string, CategoryInfo> = {
  dj: {
    label: 'DJ',
    keyword: 'DJ',
    unidad: '/hora',
    desc: (c) => {
      if (c === 'Ibiza') return 'DJ villa Ibiza, DJ fiesta privada Ibiza, DJ pool party Ibiza. DJs verificados disponibles en temporada. Flash Booking para urgencias. Contratos digitales..';
      if (c === 'Palma') return 'DJ villa Mallorca, DJ pool party Palma, DJ fiestas privadas Mallorca. Temporada mayo-octubre. Flash Booking para urgencias..';
      return `DJ en ${c} para bodas, cumpleaños y fiestas. Di tu fecha y te contestan los que puedan ir. Pedirlo es gratis.`;
    },
    intro: (c, venues) => {
      if (c === 'Ibiza') return 'Ibiza es el destino número uno para DJs y eventos privados en Europa. Villas, yates, pool parties y clubs de clase mundial como Amnesia, Pacha o DC-10. XPEAK conecta organizadores con DJs verificados disponibles en Ibiza para fiestas privadas, eventos en villa y clubs. Temporada activa de mayo a octubre.';
      if (c === 'Palma') return 'Mallorca concentra cientos de eventos privados en finca, villa y yate de mayo a octubre. XPEAK conecta organizadores con DJs verificados en Palma y toda Mallorca: desde pool parties en villas hasta bodas en finca y eventos corporativos en hotel resort.';
      return `¿Buscas DJ en ${c}? Di qué día es y dónde, y te contestan los que puedan ir. Miras quiénes son, habláis por el chat y decides. Pedirlo es gratis.`;
    },
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un DJ en ${c}?`, a: c === 'Ibiza'
        ? `El precio de un DJ en Ibiza varía entre ${precio}/hora según el nombre del artista y el tipo de evento. Un DJ para villa privada cuesta orientativamente 300€-800€ por noche. DJs residentes de clubs reconocidos pueden superar los 2.000€. En XPEAK todos los perfiles muestran su tarifa pública.`
        : `El precio de un DJ en ${c} varía entre ${precio}/hora según experiencia y equipo. En XPEAK todos los perfiles muestran su tarifa pública antes de contactar.` },
      { q: c === 'Ibiza' ? '¿Puedo contratar DJ para una fiesta en villa de Ibiza?' : `¿Puedo encontrar DJ con poca antelación en ${c}?`,
        a: c === 'Ibiza'
          ? 'Sí. XPEAK tiene DJs especializados en eventos privados en villa: conocen la normativa de ruido de Ibiza, trabajan con equipo silencioso o indoor y tienen experiencia con grupos internacionales. Di qué día es y en qué zona, y te contestan los que pueden ir.'
          : `Sí. Di qué día es y dónde, y avisamos al momento a los DJs de ${c}. Vale también si te ha fallado el que tenías.` },
      ...(c === 'Ibiza' ? [{ q: '¿Con cuánta antelación hay que contratar DJ en Ibiza en temporada?', a: 'En temporada alta (junio-septiembre) los mejores DJs de Ibiza se agotan con 2-4 semanas de antelación. Si tu evento es en julio o agosto, reserva con al menos 1 mes. Si vas con prisa, pide presupuesto en XPEAK y avisamos al momento a los profesionales de tu zona.' }] : []),
    ],
  },
  camareros: {
    label: 'Camareros',
    keyword: 'Camareros',
    unidad: '/hora',
    desc: (c) => {
      if (c === 'Ibiza') return 'Camareros temporada Ibiza: personal extra hostelería Ibiza para villas, yates y pool parties. Contratación por horas, por noches o por temporada. Con Flash Booking para urgencias.';
      if (c === 'Palma') return 'Camareros temporada Mallorca: personal extra para villas, fincas y resorts. Por horas o por temporada. Flash Booking disponible.';
      return `Camareros profesionales en ${c} para bodas, eventos de empresa y fiestas privadas. Flash Booking para urgencias. Contrato digital automático.`;
    },
    intro: (c) => {
      if (c === 'Ibiza') return 'Ibiza necesita cientos de camareros extra cada temporada (mayo-septiembre). XPEAK conecta villas, clubs, restaurantes y organizadores de eventos con camareros y bartenders verificados disponibles en Ibiza: por horas, por noches o para toda la temporada. También personal extra de hostelería con poca antelación.';
      if (c === 'Palma') return 'Mallorca concentra una alta demanda de camareros extra en temporada estival. XPEAK conecta hoteles, fincas y organizadores de eventos en Palma con personal de sala verificado disponible para bodas, pool parties y eventos corporativos. Contratación por horas o por temporada.';
      return `Encuentra camareros y personal de sala en ${c} para cualquier tipo de evento: bodas, cenas corporativas, fiestas privadas y catering. XPEAK conecta organizadores con profesionales verificados con experiencia demostrable, disponibles para acuerdos puntuales o de temporada.`;
    },
    faqs: (c, precio) => [
      { q: `¿Cuánto cobran los camareros en ${c}?`, a: c === 'Ibiza'
        ? `Los camareros en Ibiza cobran entre ${precio}/hora en temporada, con suplemento nocturno habitual de 2-4€/hora. Para eventos de villa o yate el precio puede ser superior al incluir desplazamiento y posible alojamiento. En XPEAK todos los perfiles muestran su tarifa pública.`
        : `Los camareros profesionales en ${c} cobran entre ${precio}/hora. Para eventos de boda o corporativos con servicio completo el precio suele incluir desplazamiento y uniforme.` },
      { q: `¿Cuántos camareros necesito para mi evento en ${c}?`, a: 'Depende del formato: un cóctel necesita menos personal que una cena sentada con servicio a mesa. Indica el número de invitados y el formato en la solicitud y los camareros te dirán cuántos hacen falta.' },
      { q: c === 'Ibiza' ? '¿Puedo contratar camareros por temporada en Ibiza?' : '¿Puedo contratar camareros para una sola noche?',
        a: c === 'Ibiza'
          ? 'Sí. XPEAK permite acuerdos de temporada completa (mayo-octubre) con contrato digital automático. También contrataciones puntuales para una sola noche o evento. Si vas con prisa, avisamos al momento a los de la zona.'
          : `Sí. XPEAK permite contrataciones puntuales en ${c}. Pides presupuesto y avisamos al momento a los profesionales de tu zona.` },
    ],
  },
  staff: {
    label: 'Staff de Eventos',
    keyword: 'Staff',
    unidad: '/hora',
    desc: (c) => `Staff profesional en ${c} para eventos, discotecas y festivales: hostesses, RRPP, promotores y coordinadores. Flash Booking para urgencias..`,
    intro: (c) => `XPEAK conecta salas, festivales y organizadores con staff profesional verificado en ${c}: hostesses, relaciones públicas, coordinadores de sala, promotores y personal de producción. Contrato digital en minutos, sin intermediarios.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta el staff de eventos en ${c}?`, a: `El precio del staff profesional en ${c} varía entre ${precio}/hora según el perfil: hostesses desde 15€, coordinadores desde 25€, RRPP con lista propia desde 100€/noche.` },
      { q: `¿Puedo contratar staff para un festival en ${c}?`, a: `Sí. XPEAK tiene perfiles con experiencia en festivales de música en ${c} y alrededores. Puedes contratar desde 1 persona hasta equipos completos de producción.` },
      { q: '¿El staff tiene experiencia en eventos nocturnos?', a: 'Cada perfil cuenta su experiencia. Pregunta al profesional por eventos nocturnos parecidos al tuyo antes de cerrar.' },
    ],
  },
  azafata: {
    label: 'Azafatas',
    keyword: 'Azafatas',
    unidad: '/hora',
    desc: (c) => `Azafatas profesionales en ${c} para ferias, congresos y eventos corporativos. Flash Booking para urgencias..`,
    intro: (c) => `XPEAK conecta empresas, agencias y organizadores con azafatas verificadas en ${c}: recepción, protocolo, stands feriales y presentaciones de producto. Contrato digital en minutos, sin intermediarios.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar azafatas en ${c}?`, a: `El precio de las azafatas en ${c} varía entre ${precio}/hora según el perfil: recepción desde 15€, stands desde 18€, imagen o protocolo desde 22€.` },
      { q: `¿Puedo contratar azafatas para una feria en ${c}?`, a: `Sí. XPEAK tiene perfiles con experiencia en ferias y congresos en ${c} y alrededores. Puedes contratar desde 1 persona hasta equipos completos.` },
      { q: '¿Las azafatas tienen experiencia en eventos corporativos?', a: 'Todos los perfiles en XPEAK incluyen historial de eventos y referencias verificadas de contrataciones anteriores.' },
    ],
  },
  fotografo: {
    label: 'Fotógrafo',
    keyword: 'Fotógrafo',
    unidad: '/evento',
    desc: (c) => `Fotógrafos profesionales en ${c} para bodas, eventos nocturnos y celebraciones. Perfiles verificados, entrega rápida. Flash Booking disponible..`,
    intro: (c) => `Encuentra fotógrafos y videógrafos especializados en eventos en ${c}: bodas, clubs, festivales y eventos corporativos. XPEAK conecta organizadores con profesionales verificados, con portfolio real y disponibilidad confirmada.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un fotógrafo de eventos en ${c}?`, a: `Un fotógrafo profesional de eventos en ${c} cobra entre ${precio} por evento completo. Las bodas suelen incluir ceremonia, cóctel y banquete. Eventos de una noche desde 300€.` },
      { q: `¿Puedo contratar fotógrafo y videógrafo juntos en ${c}?`, a: `Algunos profesionales hacen foto y vídeo. Pregúntalo al pedir presupuesto y compara con contratar a dos personas por separado.` },
      { q: '¿En cuánto tiempo recibo las fotos?', a: 'La mayoría de fotógrafos en XPEAK entregan una selección de fotos editadas en 2-5 días y el reportaje completo en 2-4 semanas. Los plazos están especificados en cada perfil.' },
    ],
  },
  catering: {
    label: 'Catering',
    keyword: 'Catering',
    unidad: '/persona',
    desc: (c) => `Catering profesional en ${c} para bodas, eventos corporativos y celebraciones privadas. Menús personalizados, servicio completo, contratos automáticos..`,
    intro: (c) => `Encuentra proveedores de catering para cualquier tipo de evento en ${c}: banquetes de boda, coffee breaks corporativos, cenas de gala y fiestas privadas. XPEAK te conecta directamente con el proveedor, sin intermediarios.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta el catering para una boda en ${c}?`, a: `El catering para bodas en ${c} cuesta entre ${precio} por comensal según el menú y el servicio. Banquete sentado completo con vinos: 70€-120€/persona. Bufé: 50€-80€/persona.` },
      { q: `¿Qué incluye un servicio de catering completo en ${c}?`, a: 'Un catering completo incluye aperitivo, cóctel, banquete, barra libre, montaje, personal de sala y limpieza. En XPEAK cada proveedor detalla exactamente qué está incluido.' },
      { q: '¿Con cuánta antelación debo contratar el catering?', a: 'Para bodas, cuanto antes: los caterings cierran sus fechas con meses de antelación. Para eventos de empresa pequeños, pide presupuesto a varios a la vez y ves antes quién está libre.' },
    ],
  },
  'disco-movil': {
    label: 'Disco Móvil',
    keyword: 'Disco Móvil',
    unidad: '/evento',
    desc: (c) => `Contratar disco móvil en ${c}: DJs con equipo completo (sonido, luces, humo) para bodas, comuniones y fiestas privadas. Flash Booking..`,
    intro: (c) => `Una disco móvil en ${c} incluye DJ profesional + equipo completo de sonido, iluminación y efectos. Ideal para bodas, comuniones, cumpleaños y fiestas privadas donde el local no tiene instalación propia. XPEAK conecta organizadores con DJs que llevan su propio setup listo para actuar.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta una disco móvil en ${c}?`, a: `Una disco móvil completa en ${c} cuesta entre ${precio} por evento, incluyendo DJ, equipo de sonido, luces y efectos. El precio varía según la duración y el nivel del equipo.` },
      { q: '¿Qué diferencia hay entre un DJ y una disco móvil?', a: 'Un DJ de disco móvil trae su propio equipo completo: altavoces, mesa de mezclas, luces de colores, máquina de humo y cañón de confeti. No necesitas contratar técnico de sonido ni alquilar equipo aparte.' },
      { q: '¿La disco móvil sirve para bodas?', a: 'Sí, es la opción más popular para bodas en fincas rurales y locales sin equipo propio. El DJ llega con todo el material, lo monta antes del evento y lo recoge al terminar.' },
    ],
  },
  speaker: {
    label: 'Speaker',
    keyword: 'Speaker y Presentador',
    unidad: '/evento',
    desc: (c) => `Contratar speaker o presentador en ${c} para eventos corporativos, congresos y galas. Ponentes motivacionales, MCs y presentadores verificados. Flash Booking..`,
    intro: (c) => `Encuentra speakers, ponentes y presentadores profesionales en ${c} para conferencias, congresos, cenas de empresa y galas. XPEAK conecta organizadores con comunicadores verificados: desde keynote speakers motivacionales hasta MCs bilingües con experiencia en grandes eventos.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un speaker en ${c}?`, a: `Un speaker profesional en ${c} cobra entre ${precio} por evento según su especialidad y trayectoria. Presentadores de eventos desde 300€; keynote speakers con experiencia internacional desde 1.000€.` },
      { q: `¿Qué diferencia hay entre un speaker y un presentador en ${c}?`, a: 'Un speaker da una ponencia o conferencia con contenido propio. Un presentador o MC conduce el evento, da paso a los actos y dinamiza la audiencia. Muchos profesionales hacen ambas funciones.' },
      { q: '¿Puedo contratar un presentador bilingüe en ${c}?', a: `Sí. XPEAK tiene presentadores bilingüe (español/inglés) en ${c} para eventos con asistentes internacionales. Dilo cuando le pidas presupuesto.` },
    ],
  },
  mago: {
    label: 'Mago',
    keyword: 'Mago e Ilusionista',
    unidad: '/evento',
    desc: (c) => `Contratar mago o ilusionista en ${c} para bodas, eventos de empresa y fiestas privadas. Magia de cerca y shows de escenario. Flash Booking..`,
    intro: (c) => `Encuentra magos e ilusionistas profesionales en ${c} para cualquier tipo de evento: magia de cerca en mesas para bodas y cenas de empresa, shows de escenario para convenciones y fiestas privadas. XPEAK conecta organizadores con magos verificados con experiencia demostrable.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un mago en ${c}?`, a: `Un mago profesional en ${c} cobra entre ${precio} por evento. Magia de cerca para bodas (pase entre mesas): 200€-400€. Shows de escenario de 30-60 min: 400€-800€.` },
      { q: `¿Qué tipos de espectáculos de magia hay en ${c}?`, a: 'Magia de cerca (close-up) entre los asistentes, shows de escenario con grandes ilusiones, magia infantil y familiar, y magia corporativa con branding de la empresa integrado en el show.' },
      { q: '¿Un mago es adecuado para una boda?', a: 'Sí, es uno de los entretenimientos más valorados en bodas. El mago pasa por las mesas durante el cóctel o la cena creando momentos únicos y rompiendo el hielo entre los invitados.' },
    ],
  },
  bailarin: {
    label: 'Bailarín / Instructor',
    keyword: 'Bailarín e Instructor de Baile',
    unidad: '/evento',
    desc: (c) => `Contratar bailarines en ${c} para bodas, eventos y espectáculos: flamenco, baile moderno, latino y danza contemporánea. También instructores de salsa y bachata para clases. Flash Booking..`,
    intro: (c) => `Encuentra bailarines y compañías de danza en ${c} para amenizar cualquier evento: flamenco para bodas y eventos internacionales, shows de baile moderno para convenciones, danza contemporánea para galas y espectáculos de apertura. XPEAK conecta organizadores con bailarines profesionales verificados.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar bailarines en ${c}?`, a: `Un espectáculo de baile en ${c} cuesta entre ${precio} por show según la duración y el número de bailarines. Shows de flamenco desde 300€; compañías de 4-6 bailarines desde 600€.` },
      { q: `¿Qué estilos de baile puedo contratar en ${c}?`, a: `En XPEAK encontrarás bailarines de flamenco, baile latino (salsa, bachata), hip hop, danza contemporánea, ballet y baile nupcial para la primera danza de bodas en ${c}.` },
      { q: '¿Puedo contratar bailarines para una boda civil?', a: 'Sí. El espectáculo de baile es muy popular durante el cóctel o la apertura del banquete. También hay bailarines especializados en coreografías sorpresa para la primera danza de los novios.' },
    ],
  },
  vestuario: {
    label: 'Estilista / Vestuario',
    keyword: 'Estilista',
    unidad: '/día',
    desc: (c) => `Contratar estilista o profesional del vestuario en ${c} para bodas, producciones audiovisuales y eventos de moda. Portafolio real, perfiles verificados. Flash Booking..`,
    intro: (c) => `Encuentra estilistas, diseñadores de vestuario y personal de armario en ${c}: desde el estilismo integral para bodas hasta la coordinación de vestuario en rodajes, videoclips y espectáculos. XPEAK conecta organizadores con profesionales del vestuario verificados con portafolio real.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un estilista en ${c}?`, a: `Un estilista integral para boda en ${c} (novia, novio y séquito) cobra entre 300€ y 1.500€ según el alcance. Producciones audiovisuales: ${precio} por jornada.` },
      { q: `¿Puedo contratar estilistas para una producción audiovisual en ${c}?`, a: 'Sí. XPEAK incluye coordinadores de vestuario con experiencia en rodajes, videoclips y campañas publicitarias. Especifica el número de días de rodaje y el tipo de producción en tu oferta.' },
      { q: `¿Qué es un personal shopper para eventos en ${c}?`, a: 'Un personal shopper te ayuda a elegir el outfit correcto para cada tipo de evento: gala, boda, presentación corporativa o evento de moda.' },
    ],
  },
  monologo: {
    label: 'Monólogo',
    keyword: 'Monologuista y Stand-Up',
    unidad: '/actuación',
    desc: (c) => `Contratar monologuista o cómico de stand-up en ${c} para cenas de empresa, bodas y eventos. Guión personalizado. Flash Booking..`,
    intro: (c) => `Encuentra monologuistas y cómicos de stand-up en ${c} para cualquier evento: cenas de empresa, bodas, convenciones, fiestas privadas y festivales de humor. XPEAK conecta organizadores con profesionales del humor verificados con experiencia demostrable y guión adaptable a cada ocasión.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un monologuista en ${c}?`, a: `Un monólogo profesional en ${c} cuesta entre ${precio} por actuación según la duración y el perfil del cómico. Actuaciones de 20-30 min para cenas de empresa: 300€-600€. Shows de stand-up de 45-60 min: 500€-1.200€.` },
      { q: `¿El monologuista puede personalizar el guión para mi empresa en ${c}?`, a: 'Sí. La mayoría de monologuistas en XPEAK ofrecen guión 100% personalizado con referencias a tu empresa, sector, equipo o ciudad. Es el formato más demandado para cenas de empresa y convenciones.' },
      { q: `¿Un monólogo funciona para una boda en ${c}?`, a: 'Absolutamente. El monólogo de boda es el entretenimiento que más recuerdan los invitados. El cómico recoge anécdotas de la pareja y los invitados para crear un show único e irrepetible.' },
      { q: '¿Cuánto dura una actuación de stand-up para eventos?', a: 'Depende del evento: en una cena o una boda suele ser más corta que en un show de teatro o un festival. Indica la duración que quieres al hacer la solicitud y el cómico te dirá si le encaja.' },
    ],
  },
  monologos: {
    label: 'Monólogos',
    keyword: 'Monologuista y Stand-Up',
    unidad: '/actuación',
    desc: (c) => `Contratar monologuistas en ${c} para cenas de empresa, bodas y eventos. Stand-up comedy con guión personalizado. Flash Booking..`,
    intro: (c) => `Encuentra monologuistas y cómicos de stand-up en ${c} para cualquier tipo de evento. XPEAK conecta organizadores con los mejores cómicos verificados de ${c}: desde stand-up comedy para festivales hasta monólogos a medida para cenas corporativas y bodas.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cobran los monologuistas en ${c}?`, a: `Los monologuistas profesionales en ${c} cobran entre ${precio} por actuación. Monólogos cortos de 20 min: desde 250€. Shows completos de 60 min: desde 600€.` },
      { q: `¿Dónde puedo encontrar monologuistas para eventos en ${c}?`, a: `En XPEAK tienes un directorio de monologuistas verificados en ${c} con vídeos de actuaciones anteriores, opiniones de clientes y disponibilidad en tiempo real. Les pides presupuesto directamente desde su ficha.` },
      { q: '¿Puedo contratar varios cómicos para una noche de stand-up?', a: 'Sí. XPEAK permite coordinar varios monologuistas para una misma noche. Ideal para festivales de humor, galas de empresa con varios actos o eventos benéficos con presentador y cómicos.' },
    ],
  },
  humorista: {
    label: 'Humorista',
    keyword: 'Humorista y Cómico',
    unidad: '/evento',
    desc: (c) => `Contratar humorista o monologuista en ${c} para cenas de empresa, bodas y eventos privados. Stand-up comedy, monólogos personalizados e impro. Flash Booking..`,
    intro: (c) => `Encuentra humoristas, monologuistas y cómicos en ${c} para amenizar cenas de empresa, bodas, fiestas privadas y eventos corporativos. XPEAK conecta organizadores con humoristas profesionales con experiencia en eventos: desde stand-up comedy hasta dinámicas de impro para team building.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un humorista en ${c}?`, a: `Un monólogo profesional en ${c} cuesta entre ${precio} por actuación. Shows de 20-30 min para cenas de empresa: 300€-600€. Actuaciones de stand-up de 45-60 min: 500€-1.000€.` },
      { q: `¿El humorista puede personalizar el monólogo para mi empresa en ${c}?`, a: 'Sí. La mayoría de humoristas en XPEAK ofrecen guion personalizado con referencias a la empresa, el sector o los asistentes. Especifícalo al hacer la solicitud.' },
      { q: '¿Un humorista es adecuado para una cena de empresa?', a: 'Es uno de los entretenimientos más demandados para cenas corporativas. Un buen monólogo rompe el hielo, genera risas compartidas y crea un recuerdo positivo del evento entre los empleados.' },
    ],
  },
  maquillaje: {
    label: 'Maquilladora',
    keyword: 'Maquilladora',
    unidad: '/servicio',
    desc: (c) => `Contratar maquilladora en ${c} para bodas, eventos y sesiones fotográficas. Maquillaje profesional y artístico. Flash Booking..`,
    intro: (c) => `Encuentra maquilladoras profesionales en ${c} para bodas, sesiones de fotos, eventos de moda y TV. XPEAK conecta organizadores y novias con maquilladoras verificadas con portfolio real y experiencia en eventos.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta una maquilladora profesional en ${c}?`, a: `El maquillaje profesional en ${c} cuesta entre ${precio} por servicio. Maquillaje de novia completo: 150€-300€. Maquillaje artístico para eventos: 80€-200€.` },
      { q: `¿La maquilladora va al domicilio en ${c}?`, a: 'La mayoría de maquilladoras en XPEAK ofrecen servicio a domicilio o en el propio venue del evento. Especifícalo en tu solicitud y confirma el desplazamiento.' },
      { q: '¿Puedo contratar maquillaje para varias personas?', a: 'Sí. Para bodas y eventos grupales muchas maquilladoras trabajan en equipo o tienen asistentes. Indica el número de personas al hacer la solicitud para recibir presupuesto ajustado.' },
    ],
  },
  peluqueria: {
    label: 'Peluquera a domicilio',
    keyword: 'Peluquera a Domicilio',
    unidad: '/servicio',
    desc: (c) => `Peluquera a domicilio en ${c}: corte, color y peinados de novia. Para tu evento o para el día a día, sin salir de casa. Flash Booking..`,
    intro: (c) => `Encuentra peluqueras y peluqueros a domicilio en ${c}, cerca de ti. Ya sea para el peinado de una boda, un evento puntual o un servicio recurrente en casa, XPEAK conecta a clientas con profesionales verificados con portfolio real.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta una peluquera a domicilio en ${c}?`, a: `Una peluquera a domicilio en ${c} cuesta entre ${precio} por servicio. Corte y peinado básico: 25€-60€. Peinado de novia con prueba previa: 80€-200€.` },
      { q: `¿La peluquería a domicilio en ${c} es solo para bodas?`, a: 'No. Aunque los peinados de novia y eventos son un caso de uso frecuente, la mayoría de profesionales también ofrecen servicio a domicilio para el día a día: cortes, color y tratamientos capilares.' },
      { q: `¿Cómo encuentro una peluquera a domicilio cerca de mí en ${c}?`, a: 'Filtra por tu zona en el directorio de XPEAK y pide presupuesto directamente a la profesional que te guste.' },
    ],
  },
  'grupo-musical': {
    label: 'Grupo Musical',
    keyword: 'Grupo Musical',
    unidad: '/evento',
    desc: (c) => `Contratar grupo musical en ${c} para bodas y eventos: cuartetos de cuerda, jazz, flamenco y bandas pop-rock. Música en vivo. Flash Booking..`,
    intro: (c) => `Encuentra grupos musicales profesionales en ${c} para cualquier momento de tu evento: cuartetos de cuerda para la ceremonia, jazz o flamenco para el cóctel, banda completa para la fiesta. XPEAK conecta organizadores con músicos verificados en ${c}.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un grupo musical en ${c}?`, a: `Un grupo musical en ${c} cuesta entre ${precio} según el número de músicos y la duración. Un dúo acústico o saxofonista parte de 300€; una banda completa de 5-6 músicos puede superar los 1.500€.` },
      { q: `¿Con cuánta antelación reservar un grupo musical en ${c}?`, a: 'Con 6-9 meses de antelación para asegurar disponibilidad, especialmente en temporada alta (mayo-octubre). Los grupos más solicitados se agotan antes.' },
      { q: '¿El grupo musical puede actuar en exteriores?', a: `Sí, la mayoría cuenta con equipo propio adaptado a exteriores. Indica el espacio de tu evento en ${c} para que el proveedor dimensione correctamente el equipo de sonido.` },
    ],
  },
  'tecnico-sonido': {
    label: 'Técnico de Sonido y Montaje',
    keyword: 'Técnico de Sonido',
    unidad: '/jornada',
    desc: (c) => `Contratar técnico de sonido en ${c} para bodas, festivales y eventos de empresa. Sonido, iluminación y montaje de escenario. Con equipo propio o solo mano de obra..`,
    intro: (c, venues) => `Cuando el local no tiene instalación o el evento crece, el sonido deja de ser cosa del DJ. XPEAK conecta organizadores de ${c} con técnicos de sonido, iluminadores y equipos de montaje verificados: desde cubrir una boda en finca hasta montar el escenario de un festival o dar servicio en salas como ${venues.slice(0,2).join(' y ')}.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta un técnico de sonido en ${c}?`, a: `Un técnico de sonido en ${c} cobra entre ${precio} según el tamaño del evento y si aporta equipo propio. Solo mano de obra sobre la instalación del local sale más barato que un servicio con P.A., mesa e iluminación incluidos. En XPEAK cada perfil muestra su tarifa antes de que contactes.` },
      { q: `¿El técnico trae el equipo o solo lo opera?`, a: 'Depende del perfil. Hay técnicos que trabajan como mano de obra sobre el equipo del local y otros que alquilan su propio material: altavoces, mesa de mezclas, microfonía e iluminación. Cada ficha indica en sus especialidades si incluye alquiler de equipo.' },
      { q: `¿Necesito técnico de sonido si ya tengo DJ?`, a: 'Para una fiesta en un local con instalación, normalmente no. Sí lo necesitas si hay música en vivo con varios micros, si el evento es al aire libre o en finca sin instalación, si hay discursos y ceremonia además de baile, o si el aforo pide un P.A. de verdad.' },
      { q: `¿Con cuánta antelación se contrata el montaje en ${c}?`, a: 'Entre 2 y 3 meses en temporada alta. El montaje suele pedir visita previa o plano del espacio, y el equipo se reserva igual que el personal. Si vas con prisa, pide presupuesto y te contestan los que estén libres.' },
    ],
  },
  'alquiler-equipos': {
    label: 'Alquiler de Equipos',
    // keyword en plural de cosa, no de oficio: la plantilla dice "Ver todos
    // los {keyword}", "¿Buscas {keyword} en…?", "Todavía no hay {keyword}".
    keyword: 'Equipos en alquiler',
    unidad: '/día',
    desc: (c) => `Alquiler de equipo de sonido, luces y DJ en ${c}. Sonido, equipo de DJ, backline, luces, fotomatón, escenarios y mobiliario para fiestas, bodas y eventos. Para organizadores y profesionales.`,
    intro: (c, venues) => `Tanto si organizas una fiesta como si eres DJ, músico o fotógrafo y te falta material, en ${c} tienes proveedores que alquilan sonido, equipo de DJ, backline, iluminación, fotomatón, escenarios y mobiliario por día. XPEAK te conecta con empresas de alquiler y profesionales que alquilan su propio equipo, con precio visible y contacto directo, para eventos en fincas, salas o espacios como ${venues.slice(0,2).join(' y ')}.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta alquilar equipo de sonido en ${c}?`, a: `En ${c} el alquiler va de ${precio} según el material. Un par de altavoces con mesa sencilla es lo más barato; un equipo completo para boda con subwoofer, micros y luces, o una cabina de DJ con CDJs, sube bastante. El transporte y el montaje suelen cobrarse aparte.` },
      { q: `Soy DJ en ${c}, ¿puedo alquilar solo una parte del equipo?`, a: 'Sí. Es habitual alquilar solo lo que falta para un bolo concreto: un subwoofer extra, un segundo par de CDJs, un micro inalámbrico o unas luces. Contacta directamente con el proveedor y pide solo esas piezas.' },
      { q: `¿Incluye transporte y montaje en ${c}?`, a: 'Depende del proveedor. Unos entregan el material para recogerlo en su local, otros lo llevan y lo montan, y algunos incluyen técnico durante el evento. Cada ficha lo indica, igual que la fianza que piden.' },
    ],
  },
  'photo-booth': {
    label: 'Photo Booth',
    keyword: 'Photo Booth',
    unidad: '/evento',
    desc: (c) => `Alquilar photo booth en ${c} para bodas, comuniones y eventos de empresa. Impresión al instante y álbum digital. Flash Booking..`,
    intro: (c) => `Encuentra proveedores de photo booth en ${c} para tu boda, comunión o evento de empresa: cabina clásica con impresión, photo booth 360 para vídeos o espejo glamour. XPEAK conecta organizadores con proveedores verificados en ${c}.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta un photo booth en ${c}?`, a: `Un photo booth en ${c} cuesta entre ${precio} según el tipo (clásico, 360 o espejo glamour), la duración y extras como impresión ilimitada o libro de firmas.` },
      { q: `¿Qué incluye un photo booth profesional en ${c}?`, a: 'Normalmente incluye montaje y desmontaje, atrezzo temático, impresión ilimitada al instante, álbum digital y varias horas de servicio.' },
      { q: `¿Con cuánta antelación contratar un photo booth en ${c}?`, a: 'Con 3-4 meses de antelación suele ser suficiente. En temporada alta (mayo-septiembre) se recomienda reservar con 6 meses.' },
    ],
  },
  'food-truck': {
    label: 'Food Truck',
    keyword: 'Food Truck',
    unidad: '/evento',
    desc: (c) => `Alquilar food truck en ${c} para bodas, eventos de empresa, festivales y fiestas privadas. Hamburguesas, tacos, pizza, café y más. Contacto directo y precio por evento.`,
    intro: (c) => `Encuentra food trucks en ${c} para tu boda, evento de empresa o fiesta privada: hamburguesas gourmet, tacos, pizza, brasa, cocina del mundo, café o postres. XPEAK te pone en contacto directo con quien lleva el camión, sin intermediarios.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta alquilar un food truck en ${c}?`, a: `Un food truck en ${c} cuesta entre ${precio} por servicio según el menú, el número de comensales y las horas. Por persona suele estar entre 15€ y 70€. El desplazamiento puede ir aparte si el evento está lejos de su base.` },
      { q: `¿Qué necesita un food truck para montar en ${c}?`, a: 'Acceso para el vehículo, una zona llana de unos 4x3 metros y toma de corriente o espacio para su generador. Si el evento es en una finca o un recinto privado, confirma antes que admite vehículos de cocina.' },
      { q: '¿Con cuánta antelación debo reservar un food truck?', a: 'Para bodas y fines de semana de mayo a septiembre, de 3 a 6 meses. Para un evento de empresa entre semana suele bastar con unas semanas. Con una sola solicitud preguntas a varios food trucks a la vez.' },
    ],
  },
  promotores: {
    label: 'Promotor',
    keyword: 'Promotor y RRPP',
    unidad: '/noche',
    desc: (c) => {
      if (c === 'A Coruña') return 'Promotor y RRPP en A Coruña para discotecas, festivales y eventos privados. Gestión de listas VIP, captación de público y relaciones públicas. Perfiles verificados..';
      return `Contratar promotor o RRPP en ${c} para clubs, festivales y eventos. Gestión de listas VIP, captación de público y relaciones públicas. Flash Booking..`;
    },
    intro: (c, venues) => {
      if (c === 'A Coruña') return `A Coruña tiene una escena de ocio nocturno consolidada. XPEAK conecta discotecas, promotoras y organizadores con promotores y RRPP verificados en A Coruña: gestión de listas VIP, captación de público y coordinación de puerta.`;
      return `Encuentra promotores y relaciones públicas profesionales en ${c} para clubs nocturnos, festivales y eventos. XPEAK conecta salas y organizadores con promotores verificados: gestión de listas VIP, captación de público, street marketing y coordinación de prensa.`;
    },
    faqs: (c, precio) => [
      { q: `¿Cuánto cobra un promotor en ${c}?`, a: `Un promotor o RRPP en ${c} cobra entre ${precio} por noche según el volumen de trabajo y su red de contactos. Algunos trabajan a comisión por entrada vendida; otros cobran tarifa fija.` },
      { q: `¿Qué hace exactamente un promotor de eventos en ${c}?`, a: 'Gestiona la lista VIP, capta público objetivo, hace difusión en redes y en su red de contactos, coordina con la puerta y en algunos casos gestiona relaciones con prensa y medios locales.' },
      { q: '¿El promotor puede gestionar el marketing en redes sociales?', a: 'Depende del perfil. En XPEAK algunos promotores incluyen gestión de Instagram y contenido en su servicio. Consulta directamente con cada profesional qué incluye su tarifa.' },
      ...(c === 'A Coruña' ? [{ q: '¿Hay promotores disponibles en A Coruña ahora mismo?', a: 'La oferta de promotores verificados en Galicia todavía está creciendo en XPEAK. Puedes publicar tu necesidad y contactar directamente con los perfiles disponibles; si tu evento es urgente, indica la fecha con antelación para asegurar respuesta.' }] : []),
    ],
  },
  animador: {
    label: 'Animador',
    keyword: 'Payaso y Animador de Eventos',
    unidad: '/evento',
    desc: (c) => `Contratar payaso o animador en ${c} para cumpleaños, bodas, eventos corporativos y festivales. Animación infantil, magia y circo. Flash Booking..`,
    intro: (c) => `Encuentra payasos, animadores y artistas de calle en ${c} para todo tipo de eventos. XPEAK conecta organizadores con animadores profesionales verificados en ${c}: desde animación infantil con magia y globoflexia hasta artistas de circo y mimo para eventos corporativos y festivales.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta contratar un payaso o animador en ${c}?`, a: `Un animador o payaso profesional en ${c} cuesta entre ${precio} por evento. Animación infantil básica (60 min): 150€-250€. Shows de circo o animación adultos: 300€-600€.` },
      { q: `¿Qué servicios incluye un animador infantil en ${c}?`, a: 'Los animadores infantiles en XPEAK suelen incluir magia, globoflexia, juegos y cuentacuentos. Algunos ofrecen también pintacaras y talleres de manualidades. Consulta el perfil de cada profesional para ver qué incluye su show.' },
      { q: `¿Puedo contratar un animador para una boda en ${c}?`, a: 'Sí. Muchos animadores en XPEAK tienen experiencia en bodas, tanto para entretener a los niños durante el banquete como para dinamizar al público adulto con juegos, humor o espectáculos de circo.' },
      { q: '¿Hay animadores disponibles para eventos corporativos?', a: 'Sí. Artistas de circo, zanqueros, mimos y animadores de team building son muy demandados en eventos de empresa. Si vas con prisa, pide presupuesto y te contestan los que estén libres.' },
    ],
  },
  'locales-eventos': {
    label: 'Local para eventos',
    keyword: 'Local para eventos',
    unidad: '/evento',
    desc: (c) => `Alquiler de locales y fincas para eventos en ${c}: discotecas, salas privadas, terrazas y fincas para bodas, cumpleaños y despedidas. Contacto directo con quien gestiona el espacio.`,
    intro: (c, venues) => `Encuentra locales y fincas para tu evento en ${c}: desde salas privadas y bares para un cumpleaños o despedida, hasta discotecas para eventos con más aforo, o fincas para una boda al aire libre. XPEAK conecta organizadores con espacios verificados en ${c}, con precio orientativo y contacto directo, en salas del estilo de ${venues.slice(0,2).join(' y ')}.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cuesta alquilar un local para un evento en ${c}?`, a: `Un local o sala en ${c} cuesta entre ${precio} por evento, según aforo, día de la semana y si incluye catering. Una sala pequeña para 80-100 personas suele estar en la parte baja del rango; una discoteca con aforo grande o una finca con exclusividad de todo el día, en la parte alta.` },
      { q: `¿El alquiler del local en ${c} incluye catering?`, a: 'Depende del espacio. Muchas salas y discotecas solo cobran el alquiler y dejan traer catering externo; otras, sobre todo fincas para bodas, exigen su propio servicio o una lista cerrada de proveedores. Cada ficha en XPEAK lo indica cuando el local lo especifica.' },
      { q: `¿Qué aforo tienen los locales disponibles en ${c}?`, a: `Varía mucho según el tipo de espacio: no es lo mismo un bar privado que una discoteca o una finca. Mira el aforo de cada local en el directorio de ${c} para no perder tiempo con espacios que no encajan.` },
      { q: `¿Hay que dejar fianza para reservar un local en ${c}?`, a: 'Es lo habitual: se paga una señal para bloquear la fecha. Pregunta cuánto es, si se devuelve o se descuenta del pago final y cuál es el horario límite, porque varía según licencia y zona.' },
    ],
  },
  payaso: {
    label: 'Payaso',
    keyword: 'Payaso Profesional',
    unidad: '/evento',
    desc: (c) => `Contratar payaso profesional en ${c} para cumpleaños infantiles, bodas y fiestas. Magia, globoflexia y animación. Flash Booking..`,
    intro: (c) => `Encuentra payasos profesionales en ${c} para cumpleaños, comuniones y todo tipo de celebraciones. XPEAK conecta familias y organizadores con los mejores payasos verificados en ${c} con portfolio de actuaciones y opiniones reales de clientes.`,
    faqs: (c, precio) => [
      { q: `¿Cuánto cobra un payaso en ${c}?`, a: `Un payaso profesional en ${c} cobra entre ${precio} por actuación. Shows de 60 min para cumpleaños: 150€-300€. Actuaciones con más de 2 horas o efectos especiales: desde 350€.` },
      { q: `¿A partir de qué edad es adecuado un payaso para niños en ${c}?`, a: 'Los payasos en XPEAK adaptan su show a la edad del público. Para niños de 3-5 años: globoflexia y cuentacuentos. Para 6-12 años: magia, juegos participativos y humor. Especifícalo al hacer la reserva.' },
      { q: '¿El payaso lleva su propio material?', a: 'Sí. Todos los animadores en XPEAK llevan su propio material: disfraces, globos, efectos mágicos y música. Solo necesitas un espacio mínimo de 3x3m para el show.' },
    ],
  },
};

export const ProfGrid = ({ profs, detalle = false }: { profs: Prof[]; detalle?: boolean }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '28px 16px' }}>
    {profs.map(p => {
      const f3d = ficha3dDe(p.id, p.tier, p.photo_url, undefined, { url: p.f3dUrl, foto: p.f3dFoto, off: p.f3dOff });
      const foto = p.photo_url
        ? <img src={fotoOptimizada(p.photo_url, 500)} alt={p.display_name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 15%' }} loading="lazy" ref={ajustarFotoCaptura} onLoad={e => ajustarFotoCaptura(e.currentTarget)} />
        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 900, color: '#8B6A00' }}>{p.display_name.charAt(0)}</div>;
      return (
      <a key={p.id}
        href={p.slug ? `/p/${p.slug}` : `/p/${p.id}`}
        className={f3d ? 'f3d-carta' : undefined}
        style={{ textDecoration: 'none', display: 'block', background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', borderRadius: 16, overflow: f3d ? 'visible' : 'hidden', transition: 'transform 0.2s' }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.02)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}>
        {/* Cuadrado y encuadrado arriba: en 3/2 centrado los retratos salían sin cabeza (10 dic 2026). */}
        {f3d ? (
          <div style={{ aspectRatio: '1/1', position: 'relative' }}>
            <Ficha3dFoto r={f3d} nombre={p.display_name}>{foto}</Ficha3dFoto>
          </div>
        ) : (
          <div style={{ aspectRatio: '1/1', overflow: 'hidden', background: '#FFFDF7', position: 'relative' }}>{foto}</div>
        )}
        <div style={{ padding: '12px 14px' }}>
          <p style={{ fontWeight: 900, fontSize: 14, color: '#111', margin: '0 0 4px' }}>{p.display_name}</p>
          {p.city && <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 4 }}>{p.city}</p>}
          {detalle && precioValido(p.precioHora) && (
            <p style={{ fontSize: 13, fontWeight: 900, color: '#8B6A00', margin: '0 0 6px' }}>{p.precioHora} €/hora</p>
          )}
          {detalle && !!p.estilos?.length && (
            <p style={{ fontSize: 11, color: '#374151', margin: '0 0 6px' }}>{p.estilos.slice(0, 3).join(' · ')}</p>
          )}
          {p.bio && <p style={{ fontSize: 12, color: '#4b5563', margin: 0, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.bio}</p>}
        </div>
      </a>
      );
    })}
  </div>
);

/**
 * Rango de precio por categoría, no solo por ciudad.
 *
 * El precioMin/precioMax de CITIES está calibrado para DJ (60€–300€/h en
 * Madrid, correcto). Pero se aplicaba tal cual a TODAS las categorías, así que
 * /contratar-camareros/madrid anunciaba camareros a "60€–300€/hora" cuando el
 * mercado real son 12€–20€/h — un factor de 10, contradiciendo además al propio
 * blog de XPEAK, que sí da la cifra correcta. Iba también dentro del JSON-LD,
 * o sea que se le enviaba a Google, y hundía la conversión de cualquier campaña
 * de pago que aterrizara ahí.
 *
 * Cada factor reescala el rango base de la ciudad al oficio, conservando la
 * diferencia entre ciudades caras y baratas que ya estaba bien calibrada. Los
 * valores salen de tarifas de mercado en España (2026) y de la unidad que ya
 * declara cada categoría en CATEGORIES: no es lo mismo /hora que /evento.
 */
const FACTOR_PRECIO: Record<string, [number, number]> = {
  // Por hora — el camarero cobra una fracción de lo que cobra un DJ
  dj: [1, 1],
  camareros: [0.22, 0.07],   // 60→13€, 300→21€ en Madrid
  staff: [0.22, 0.07],
  azafata: [0.25, 0.08],     // 60→15€, 300→24€
  // Por evento/jornada — importe total, no tarifa horaria
  fotografo: [6, 2.5],       // 60→360€, 300→750€
  'grupo-musical': [10, 4],  // 60→600€, 300→1.200€
  'disco-movil': [6, 1.7],
  'photo-booth': [5, 1.3],
  'food-truck': [6, 5],      // por evento: 60→360€, 300→1.500€
  mago: [4, 1.3],
  animador: [3.5, 1],
  bailarin: [3, 1],
  humorista: [5, 2],
  monologo: [5, 2],
  monologos: [5, 2],
  speaker: [8, 3.3],
  promotores: [1.5, 0.4],
  vestuario: [3, 1],
  // Por servicio/persona
  maquillaje: [0.9, 0.3],    // 60→54€, 300→90€
  peluqueria: [0.7, 0.25],
  catering: [0.5, 0.15],     // por persona: 60→30€, 300→45€
  'alquiler-equipos': [2, 1],  // por día: 60→120€, 300→300€
  'tecnico-sonido': [2.5, 1],  // por jornada: 60→150€, 300→300€
  // Por evento — el precio ya es el alquiler final del local, no escala por
  // duración como un técnico por horas extra. Madrid: 60→390€, 300→2.400€.
  'locales-eventos': [6.5, 8],
};

// 26 oct 2026, decisión del usuario: "no inventes datos". Los precios salían de
// precioMin/precioMax por ciudad × FACTOR_PRECIO, cifras escritas a mano sin
// fuente. Ahora solo salen de los perfiles reales (src/lib/precioReal.ts);
// precioPara y FACTOR_PRECIO quedan sin uso en la página.
export function precioPara(categorySlug: string, city: { precioMin: string; precioMax: string }): string {
  const factor = FACTOR_PRECIO[categorySlug];
  const min = parseInt(city.precioMin, 10);
  const max = parseInt(city.precioMax, 10);
  // Sin factor conocido o sin cifras parseables, se devuelve el rango tal cual
  // en vez de inventar un número: una categoría nueva no debe publicar precios
  // fabricados solo porque falte su entrada aquí.
  if (!factor || Number.isNaN(min) || Number.isNaN(max)) {
    return `${city.precioMin}-${city.precioMax}`;
  }
  // Redondeo a 5€ para que no queden cifras de falsa precisión (13,2€).
  const r = (n: number) => Math.max(5, Math.round((n * 1) / 5) * 5);
  return `${r(min * factor[0])}€-${r(max * factor[1])}€`;
}

export function contar(valores: string[]): [string, number][] {
  const m = new Map<string, { nombre: string; n: number }>();
  for (const v of valores) {
    const k = v.trim().toLowerCase();
    if (!k) continue;
    const e = m.get(k);
    if (e) e.n++; else m.set(k, { nombre: v.trim(), n: 1 });
  }
  return [...m.values()].sort((a, b) => b.n - a.n).map(e => [e.nombre, e.n]);
}

// Madrid es la página de Google Ads y lo que se pide son cumpleaños y fiestas (7 dic 2026).
const esMadrid = (ciudad: string) => ciudad === 'Madrid';
const paraQue = (ciudad: string) => esMadrid(ciudad) ? 'tu cumpleaños, fiesta privada o boda' : 'tu boda, cumpleaños, fiesta de empresa o evento privado';
const tituloCompleto = (ciudad: string) => esMadrid(ciudad) ? 'Contratar DJ en Madrid: precios, fotos y sesiones reales' : `DJ en ${ciudad} para bodas, fiestas y empresas: precios y disponibilidad`;
const descCompleta = (ciudad: string) => esMadrid(ciudad)
  ? 'DJs y discos móviles de Madrid con foto, precio por hora y las sesiones que suben ellos mismos. Para cumpleaños, fiestas, bodas y empresas. Pedirlo es gratis.'
  : `DJs en ${ciudad} con su precio por hora, estilos y fotos. Pide presupuesto para ${paraQue(ciudad)}.`;

const esRegion = (lugar: string) => lugar === 'Andalucía' || lugar === 'Galicia';
function faqsCompletas(ciudad: string, st: EstadPrecio | null, ambito = ciudad) {
  return [
    {
      q: `¿Cuánto cuesta un DJ en ${ciudad}?`,
      a: st
        ? `Según los ${st.n} DJs de ${ambito} que publican su tarifa en XPEAK, la mitad cobra entre ${st.p25} € y ${st.p75} € la hora (de ${st.min} € a ${st.max} € en total). Para una fiesta de 4 horas son unos ${st.p25 * 4}-${st.p75 * 4} €, sin contar desplazamiento ni equipo extra.`
        : `Depende de las horas, del equipo que lleve y de la experiencia del DJ. Algunos ponen su tarifa por hora en su perfil de XPEAK y los demás te la dicen por el chat. Pedir precio es gratis.`,
    },
    ...(ciudad === 'Madrid' ? [{
      q: '¿Cuánto cuesta un DJ para una boda en Madrid?',
      a: st
        ? `Con las tarifas que publican los DJs de Madrid en XPEAK, 6 horas de fiesta salen por ${st.p25 * 6}-${st.p75 * 6} €. Si además pone la música de la ceremonia y el cóctel, suma esas horas y, a veces, un segundo equipo.`
        : 'Depende de las horas, del equipo que lleve y de los momentos que cubra: solo la fiesta, o también la ceremonia y el cóctel.',
    }] : []),
    {
      q: '¿El equipo de sonido va incluido?',
      a: 'Depende del DJ. Muchos llevan su propio equipo (altavoces, mesa y luces básicas) y otros pinchan con el equipo del local. Pregúntalo antes de cerrar: es lo que más cambia el precio.',
    },
    // «alquiler dj barcelona» y «contratación de discomóvil» llegaban aquí sin respuesta (30 dic 2026).
    ...(ciudad === 'Barcelona' ? [{
      q: '¿Puedo alquilar un DJ con sonido y luces en Barcelona?',
      a: 'Sí. Algunos DJs de Barcelona llevan su propio equipo de sonido e iluminación, y también hay discomóviles, que ya van con todo montado. Di cuánta gente va y si la fiesta es dentro o al aire libre, y pide que el precio incluya montaje y transporte.',
    }] : []),
    {
      q: '¿Con cuánta antelación tengo que reservar?',
      a: 'Para bodas y sábados de mayo a octubre, cuanto antes: los DJs más pedidos se llenan con meses. Para un cumpleaños o una fiesta entre semana suele bastar con una o dos semanas. Si es para ya, pídelo por XPEAK y se avisa al momento a los DJs de la zona.',
    },
    {
      q: esRegion(ciudad) ? `¿Los DJs se desplazan a otras provincias de ${ciudad}?` : `¿Los DJs se desplazan fuera de ${ciudad}${ciudad === 'Vigo' || ciudad.startsWith('Torrejón') || ciudad.startsWith('Santiago') ? '' : ' capital'}?`,
      a: ciudad === 'Madrid'
        ? `Muchos trabajan en toda la Comunidad: Alcalá de Henares, Torrejón, Getafe, Móstoles, Alcobendas… Pregunta si el desplazamiento va aparte, sobre todo si el evento es lejos o en una finca.`
        : esRegion(ciudad)
        ? 'Depende de cada DJ y de la fecha. Di en qué ciudad es y te contestan los que puedan ir. Pregunta si el desplazamiento va aparte.'
        : `Depende de cada DJ: algunos se mueven por los alrededores y otros solo por la ciudad. Pregunta si el desplazamiento va aparte, sobre todo si el evento es lejos o en una finca.`,
    },
    {
      q: `¿Cómo contrato un DJ en ${ciudad} con XPEAK?`,
      a: `Pulsa «Pide DJ en ${ciudad}», di la fecha y la ciudad y déjanos tu email. Se lo mandamos a los DJs ${ambito === ciudad && !esRegion(ciudad) ? `de ${ciudad}` : 'que están cerca'} y, cuando uno dice que sí, habláis por el chat de XPEAK. Pedirlo no cuesta nada.`,
    },
  ];
}

export const TIPOS_EVENTO = [
  // href (25 nov 2026): cada tipo enlaza a su página de DJ por ocasión, que tiene
  // los DJs de Madrid con precio (components/DjOcasionMadrid.tsx).
  { t: 'Bodas', href: '/boda/contratar-dj', d: 'Cuenta con 5 a 7 horas entre cóctel, banquete y baile. Pregunta si incluye micrófono para los discursos, luces para la pista y si prepara la lista de canciones contigo.' },
  { t: 'Cumpleaños y fiestas privadas', href: '/cumpleanos/contratar-dj', d: 'Suelen ser 3 o 4 horas. Dile qué música os gusta y cuánta gente viene: con eso sabe qué equipo llevar.' },
  { t: 'Empresas', href: '/evento-empresa/contratar-dj', d: 'Cenas de Navidad, inauguraciones y presentaciones. Pide factura y confirma con el local el horario de montaje.' },
  { t: 'Fiestas en casa o en finca', href: '/fiesta-privada/contratar-dj', d: 'Mira si hay enchufes cerca y si hay límite de ruido o de horario. Hay DJs con equipo compacto para espacios pequeños.' },
];

export const hrefOcasion = (href: string, ciudad: string): string | undefined => {
  if (ciudad === 'Madrid') return href === '/boda/contratar-dj' ? '#bodas' : href;
  // Mismas ocasiones que OCASIONES_BARCELONA en components/DjOcasionMadrid.tsx.
  if (ciudad === 'Barcelona' && /^\/(cumpleanos|fiesta-privada)\//.test(href)) return `${href}/barcelona`;
  // La boda en Barcelona no tiene página propia, pero sí guía con precios y zonas (30 dic 2026).
  if (ciudad === 'Barcelona' && href === '/boda/contratar-dj') return '/blog/dj-bodas-barcelona';
  return undefined;
};

// La boda en Madrid (22 dic 2026). Este texto vivía en /boda/contratar-dj, que competía con
// esta página por "dj para bodas madrid": aquella salía en la posición 83 y esta en la 22.
const BODA_MADRID = [
  { t: 'Ceremonia', d: 'Entrada, firmas y salida. Suele ir con micrófono para quien oficia y música tranquila.' },
  { t: 'Cóctel y banquete', d: 'Música de fondo para hablar, la entrada de los novios y los discursos.' },
  { t: 'Primer baile y fiesta', d: 'Entre 4 y 6 horas de pista. Es lo que más pesa en el precio.' },
  { t: 'La finca', d: 'Pregunta hasta qué hora deja poner música y si ya tiene equipo. Si queda lejos de la capital, el desplazamiento puede ir aparte.' },
];

function BloquesCompletos({ ciudad, profs, st, onPedir, ambito = ciudad, regional = false }: { ciudad: string; profs: Prof[]; st: EstadPrecio | null; onPedir: () => void; ambito?: string; regional?: boolean }) {
  const estilos = contar(profs.flatMap(p => p.estilos ?? [])).slice(0, 10);
  const zonas = contar(profs.map(p => p.city ?? '').filter(Boolean)).slice(0, 8);
  const caja = { background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' };
  return (
    <>
      {st && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-black mb-3">Cuánto cuesta un DJ en {ambito}</h2>
          <p className="text-sm sm:text-base mb-6 leading-relaxed max-w-3xl" style={{ color: '#374151' }}>
            Precios reales de los {st.n} DJs de {ambito} que publican su tarifa en XPEAK. Se actualizan solos cuando un DJ cambia la suya.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            {[
              { l: 'La mitad cobra', v: `${st.p25}-${st.p75} €/h` },
              { l: 'Precio más habitual', v: `${st.tipico} €/h` },
              { l: 'Fiesta de 4 horas', v: `${st.p25 * 4}-${st.p75 * 4} €` },
            ].map(x => (
              <div key={x.l} className="p-5 rounded-xl" style={caja}>
                <p className="text-xs uppercase tracking-widest font-bold mb-1" style={{ color: '#6b7280' }}>{x.l}</p>
                <p className="text-2xl font-black" style={{ color: '#8B6A00' }}>{x.v}</p>
              </div>
            ))}
          </div>
          <p className="text-sm leading-relaxed max-w-3xl" style={{ color: '#4b5563' }}>
            Van de {st.min} € a {st.max} € la hora. Lo que más cambia el precio: si lleva equipo propio, las horas, el desplazamiento y la experiencia.
            Para comparar con el resto de España, mira <a href="/blog/cuanto-cobra-un-dj-en-espana" style={{ color: '#8B6A00', fontWeight: 700 }}>cuánto cobra un DJ</a>.
          </p>
        </section>
      )}

      {estilos.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
          <h2 className="text-xl sm:text-2xl font-black mb-3">{regional ? `Qué música pinchan` : `DJs de ${ciudad} por estilo de música`}</h2>
          <p className="text-sm mb-5" style={{ color: '#4b5563' }}>Toca un estilo para ver solo los DJs que lo pinchan.</p>
          <div className="flex flex-wrap gap-2">
            {estilos.map(([nombre, n]) => (
              <a key={nombre} href={`/directorio/dj?${regional ? '' : `ciudad=${encodeURIComponent(ciudad)}&`}genero=${encodeURIComponent(nombre)}`}
                className="px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
                style={{ ...caja, color: '#111', textDecoration: 'none' }}>
                {regional ? <>DJ {nombre}</> : <>DJ {nombre} en {ciudad}</>} <span style={{ color: '#8B6A00' }}>({n})</span>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
        <h2 className="text-xl sm:text-2xl font-black mb-6">DJ en {ciudad} según tu evento</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TIPOS_EVENTO.map(e => (
            <div key={e.t} className="p-5 rounded-xl" style={caja}>
              <h3 className="text-base font-black mb-2">
                {/* Las páginas por ocasión son de Madrid, y dos también de Barcelona: en otra ciudad no
                    se enlazan. La de bodas es de toda España: la boda en Madrid se explica aquí mismo. */}
                {hrefOcasion(e.href, ciudad)
                  ? <a href={hrefOcasion(e.href, ciudad)} style={{ color: '#111', textDecoration: 'underline', textDecorationColor: 'rgba(139,106,0,0.4)' }}>DJ para {e.t.toLowerCase()} en {ciudad}</a>
                  : <>DJ para {e.t.toLowerCase()} en {ciudad}</>}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>{e.d}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-6">
          <button type="button" {...marcaPedir('ciudad:eventos')} onClick={onPedir}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            <Zap size={15} /> Pide DJ en {ciudad}
          </button>
        </div>
      </section>

      {ciudad === 'Madrid' && (
        <section id="bodas" className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14 scroll-mt-6">
          <h2 className="text-xl sm:text-2xl font-black mb-3">DJ para bodas en Madrid</h2>
          <p className="text-sm sm:text-base mb-6 leading-relaxed max-w-3xl" style={{ color: '#374151' }}>
            Trabajan en fincas, hoteles y salones de Madrid y alrededores.
            {st && <> Con sus tarifas, <strong>6 horas de fiesta salen por {st.p25 * 6}-{st.p75 * 6} €</strong>. Si también pone la música de la ceremonia y el cóctel, suma esas horas.</>}
            {' '}Para sábados de mayo a octubre, resérvalo con entre 6 y 12 meses.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BODA_MADRID.map(x => (
              <div key={x.t} className="p-5 rounded-xl" style={caja}>
                <h3 className="text-base font-black mb-2">{x.t}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>{x.d}</p>
              </div>
            ))}
          </div>
          <p className="text-sm mt-5" style={{ color: '#4b5563' }}>
            ¿Os casáis fuera de Madrid? Mira los <a href="/boda/contratar-dj" style={{ color: '#8B6A00', fontWeight: 700 }}>DJs para bodas en el resto de España</a>.
          </p>
        </section>
      )}

      {zonas.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
          <h2 className="text-xl sm:text-2xl font-black mb-3">{regional ? 'Desde dónde salen' : `Dónde trabajan nuestros DJs de ${ciudad}`}</h2>
          <p className="text-sm mb-5" style={{ color: '#4b5563' }}>Dónde tienen su base. Pregúntales por el desplazamiento si el evento queda lejos.</p>
          <div className="flex flex-wrap gap-2">
            {zonas.map(([z, n]) => (
              <span key={z} className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ ...caja, color: '#374151' }}>
                <MapPin size={11} className="inline mr-1" style={{ color: '#8B6A00' }} />{z} · {n} {n === 1 ? 'DJ' : 'DJs'}
              </span>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

// En ordenador, el formulario a la izquierda y el texto al lado, para no dejar medio ancho vacío.
const DOS_COLUMNAS = 'lg:grid lg:grid-cols-[28rem_1fr] lg:gap-12 lg:items-start';

export default function CityLanding() {
  const { ciudad } = useParams<{ ciudad: string }>();
  const { pathname } = useLocation();
  // Antes del return temprano: un hook nunca puede quedar detrás de él.
  // Peluquería no tiene directorio propio: comparte el de maquillaje.
  const dirPropio = pathname.split('/')[1]?.replace('contratar-', '') ?? 'dj';
  const dirSlug = useDirectorioConInventario(dirPropio === 'peluqueria' ? 'maquillaje' : dirPropio);
  const [pedir, setPedir] = useState(false);
  const [eventoAnuncio, setEventoAnuncio] = useState('');
  // Páginas de región: el botón de «pide también» abre el mismo formulario con otro servicio marcado.
  const servicioForm = servicioDePagina(dirPropio);
  const [otroServicio, setServicio] = useState<string | null>(null);
  const servicio = otroServicio ?? servicioForm;
  const pedirAqui = () => { if (!irAlFormulario()) setPedir(true); };
  // Toque antes de que cargue la app: «¿Qué celebras?» y «pide también» llegan con su evento o su servicio.
  useEffect(() => atenderToquesTempranos(sitio => {
    const [, que, valor] = sitio.split(':');
    if (que === 'evento') { void logEvent('cta_click', window.location.pathname, `anuncio celebra=${valor}`); setEventoAnuncio(valor); }
    if (que === 'servicio') { void logEvent('cta_click', window.location.pathname, `pide_tambien ${valor}`); setServicio(valor); }
    setPedir(true);
  }, sitio => sitio.startsWith('ciudad:')), []);
  // Auditoría de Ads (5 dic 2026): con tráfico de pago no se ofrecen salidas que no
  // sean pedir; y de los 34 DJs se enseñan 9 hasta que la persona pide ver más
  // (con todos, entre el botón de arriba y el siguiente había 17.000 px en el móvil).
  const [ads] = useState(esTraficoAds);
  useMedirSalida();
  const [verTodos, setVerTodos] = useState(false);
  const DJS_VISIBLES = 9;

  // Página regional de DJs: no es una ciudad de CITIES (crearía /contratar-camareros/andalucia y demás).
  const slugCiudad = ciudad?.toLowerCase() ?? '';
  const deRegion = paginaRegion(dirPropio, slugCiudad);
  const cityData: CityInfo | null = deRegion && (deRegion.regional || !CITIES[slugCiudad])
    ? { ciudad: deRegion.ciudad, slug: slugCiudad, venues: [], precioMin: '', precioMax: '' }
    : CITIES[slugCiudad] ?? null;
  if (!cityData) {
    return (
      <>
        <Helmet>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <Navigate to="/" replace />
      </>
    );
  }

  // Detect category from pathname: /contratar-dj/madrid → 'dj'
  const categorySlug = pathname.split('/')[1]?.replace('contratar-', '') ?? 'dj';
  const catData = CATEGORIES[categorySlug] ?? CATEGORIES['dj'];

  const canonicalBase = `/contratar-${categorySlug}/${cityData.slug}`;
  const { profs: profsCiudad, suggestions: profSuggestions, loaded: profsLoaded, fallo: profsFallo, region: djsRegion } = useCityProfessionals(cityData.ciudad, categorySlug, deRegion);
  // En DJs, orden comercial: Alvany 1.ª, Luceral 5.º y los de mejores fotos repartidos (lib/podio.ts).
  const professionals = categorySlug === 'dj' ? fijarDestacadosDj(profsCiudad, p => p.id, { alvanyPrimera: true }) : profsCiudad;
  const completa = !!deRegion || esPaginaCompleta(categorySlug, cityData.ciudad);
  // Desde el 31 dic 2026 se puede pedir en todas las páginas de oficio, no solo en las de DJ completas: su
  // botón principal era «Publicar oferta» y llevaba al registro de empresa (117 visitas en 30 días, 0
  // formularios). Los oficios que el formulario no sabe repartir llevan al directorio, a pedir a uno concreto.
  const sePide = completa || !!servicioForm;
  const propios = deRegion ? professionals.filter(p => esDeCiudad({ zone: p.city, city_ref: p.ref }, cityData.ciudad)) : professionals;
  const deLaCiudad = propios.length;
  // Una ciudad con tarifas de sobra (Barcelona) habla de sus precios y sus estilos; si no, de los de la región.
  const conDatosPropios = !!deRegion && !deRegion.regional && !!estadisticasPrecio(propios.map(p => p.precioHora));
  const usaRegion = !!deRegion && !conDatosPropios;
  const ambito = usaRegion ? deRegion.region : cityData.ciudad;
  const conTarifa = usaRegion ? djsRegion : propios;
  // Solo tarifas reales de los perfiles de esta página (sin cuentas propias ni
  // demo): ver src/lib/precioReal.ts. Sin perfiles cargados no se pide nada.
  // En el prerender esa llamada no corre: sin respaldo, Google leía la respuesta
  // genérica del precio y el Service sin AggregateOffer (21 dic 2026). Se calcula
  // entonces con las tarifas de los mismos perfiles pintados, como en DjOcasionMadrid.
  const stBd = usePrecioReal(ROLE_MAP[categorySlug] ?? ['dj'], profsLoaded ? conTarifa.map(p => p.id) : []);
  const st = stBd ?? estadisticasPrecio(conTarifa.map(p => p.precioHora));
  const faqs = completa
    ? faqsCompletas(cityData.ciudad, st, ambito)
    : catData.faqs(cityData.ciudad, '').map(f => esPreguntaPrecio(f.q) ? { ...f, a: respuestaPrecioOficio(categorySlug, catData.keyword, cityData.ciudad, st) } : f);
  const guiaPrecio = completa ? undefined : referenciaDe(categorySlug, cityData.ciudad)?.guia;
  const dirKeyword = dirSlug === categorySlug ? catData.keyword : (CATEGORIES[dirSlug]?.keyword ?? catData.keyword);
  // El equipo se alquila, no se contrata: "Contratar Alquiler de Equipos" no
  // se dice. Esa categoría usa su label como título y "alquilar" como verbo.
  const esAlquiler = categorySlug === 'alquiler-equipos';
  const h1 = esAlquiler
    ? `${catData.label} en ${cityData.ciudad}`
    : `Contratar ${catData.keyword} en ${cityData.ciudad}`;
  const titulo = deRegion ? `${deRegion.titulo} | XPEAK` : completa ? `${tituloCompleto(cityData.ciudad)} | XPEAK` : `${h1} | XPEAK`;
  const descripcion = deRegion ? deRegion.desc : completa ? descCompleta(cityData.ciudad) : catData.desc(cityData.ciudad);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: h1,
    provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    areaServed: { '@type': deRegion?.regional ? 'AdministrativeArea' : 'City', name: cityData.ciudad },
    description: descripcion,
    url: `https://xpeak.es${canonicalBase}`,
    serviceType: esAlquiler ? catData.label : `Contratación de ${catData.keyword}`,
    termsOfService: 'El precio del profesional se consulta en su perfil y se acuerda directamente entre las partes.',
    ...(st ? { offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: st.min, highPrice: st.max, offerCount: st.n, unitText: 'hora' } } : {}),
  };

  const faqStructured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumbData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: esAlquiler ? catData.label : `Contratar ${catData.keyword}`, item: `https://xpeak.es/contratar-${categorySlug}` },
      { '@type': 'ListItem', position: 3, name: cityData.ciudad, item: `https://xpeak.es${canonicalBase}` },
    ],
  };

  // Una ciudad sin profesionales renderiza "Aún no hay": es thin content y no
  // debe indexarse. Sale también del sitemap (scripts/update-sitemap.mjs usa
  // el mismo criterio de inventario). `follow` mantiene el flujo de enlaces
  // hacia las páginas que sí tienen contenido. En cuanto entre el primer
  // profesional de la ciudad, la página vuelve a ser indexable sola.
  // Lo decide el prerender en cada build con el inventario real.
  const esIbiza = cityData.slug === 'ibiza';
  const conFoto = completa && cityData.slug === 'madrid';
  // Desde el 21 dic 2026 la primera pantalla «¿Qué celebras?» es para todos, no solo anuncios (pedido por Daniel).
  const lugarInicial = deRegion?.regional ? undefined : cityData.ciudad;
  const entradaAnuncio = conFoto;
  // Todas las que no tienen molde propio: foto de la ciudad, tira y color del oficio (31 dic 2026).
  const viva = !esIbiza && !conFoto && !deRegion;
  const tema = temaOficio(categorySlug);
  const hasInventory = professionals.length > 0;
  const otras = otrasCiudades(categorySlug, cityData.slug);
  const guias = guiasDeOficio(categorySlug, cityData.slug);
  // El formulario va antes que el texto: en el móvil era un botón que no se veía sin bajar (1 ene 2027).
  // Madrid abre con «¿Qué celebras?» y Barcelona no se toca hasta mediados de enero, que se mide.
  const formArriba = !entradaAnuncio && !!servicioForm && canonicalBase !== '/contratar-dj/barcelona';
  const intro = (
          <p className="text-sm sm:text-lg mb-8 max-w-2xl leading-relaxed" style={{ color: '#4b5563' }}>
            {deRegion ? deRegion.intro : completa
              ? `Elige DJ en ${cityData.ciudad} para ${paraQue(cityData.ciudad)}. ${professionals.length ? `${professionals.length} ${professionals.length === 1 ? 'DJ' : 'DJs y discos móviles'} de ${cityData.ciudad} ` : 'DJs de la zona '}con foto, precio por hora y las sesiones y trabajos que suben ellos mismos. Dices tu fecha, pedirlo es gratis y habláis por el chat de XPEAK.`
              : catData.intro(cityData.ciudad, cityData.venues)}
          </p>
  );

  const invitacion = (
    <>
      <h2 className="text-xl sm:text-3xl font-black mb-3">¿Buscas {catData.keyword} en {cityData.ciudad}?</h2>
      <p className="text-sm mb-6" style={{ color: viva ? '#fff' : '#5b6472' }}>
        {completa
          ? `Te contestan ${deRegion ? 'los DJs que puedan ir' : `DJs de ${cityData.ciudad}`} y habláis por el chat de XPEAK.`
          : sePide
          ? 'Di qué día es y te contestan los que tengan la fecha libre. Es gratis y sin registro.'
          : 'Mira sus fichas y pide presupuesto a quien más te guste. Es gratis y sin registro.'}
      </p>
      {sePide ? (
        <button type="button" {...marcaPedir('ciudad:cierre')} onClick={pedirAqui}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105"
          style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
          <Zap size={15} /> {completa ? `Pide DJ en ${cityData.ciudad}` : 'Pedir presupuesto'}
        </button>
      ) : (
      <a href={`/directorio/${dirSlug}`}
        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105"
        style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
        Ver fichas y pedir <ArrowRight size={15} />
      </a>
      )}
    </>
  );

  return (
    <>
      <Helmet>
        <title>{titulo}</title>
        {/* El noindex de las ciudades sin profesionales lo pone SOLO el prerender
            (prerender-content.mjs). Aquí no: si la consulta fallaba mientras Google
            pintaba la página, se marcaba noindex una ciudad con DJs (22 dic 2026). */}
        <meta name="description" content={descripcion} />
        <link rel="canonical" href={`https://xpeak.es${canonicalBase}`} />
        <meta property="og:title" content={completa ? titulo : `${h1} | XPEAK`} />
        <meta property="og:description" content={descripcion} />
        <meta property="og:url" content={`https://xpeak.es${canonicalBase}`} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbData)}</script>
      </Helmet>

      <div className={`min-h-screen ${sePide ? 'pb-24 sm:pb-0' : ''} ${viva ? 'ciudad-viva' : ''}`} style={{ ...(viva ? { '--cv': tema.fuerte, '--cv-suave': tema.suave } as CSSProperties : {}), background: viva ? `linear-gradient(180deg,${tema.ola} 0,${tema.ola} 1100px,#FFFFFF 2400px)` : deRegion ? TEMA_REGION[cityData.slug].fondo : esIbiza ? 'linear-gradient(180deg,#E3F8FA 0,#E3F8FA 900px,#FFF6E3 1800px,#FFFFFF 2800px)' : '#FFFFFF', color: '#111' }}>

        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          {ads && <div id="xpeaky-cabecera" className="min-h-12 flex items-center" />}
          <div className="flex items-center gap-3 sm:gap-4">
            <a href="/blog" className="text-xs font-bold hidden sm:block transition-opacity hover:opacity-70" style={{ color: '#374151' }}>Blog</a>
            <a href="/precios" className="text-xs font-bold hidden sm:block transition-opacity hover:opacity-70" style={{ color: '#374151' }}>Precios</a>
            {/* En las páginas donde se puede pedir (DJ), el botón de arriba es pedir:
                "Unirse" es para profesionales y competía con el objetivo de la página. */}
            {sePide ? (
              <button type="button" {...marcaPedir('ciudad:arriba')} onClick={pedirAqui}
                className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                {completa ? 'Pedir DJ' : 'Pedir presupuesto'}
              </button>
            ) : (
            <a href={`/directorio/${dirSlug}`}
              className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Ver fichas
            </a>
            )}
          </div>
        </nav>

        {viva && <PortadaCiudad slug={cityData.slug} oficio={categorySlug} titulo={h1} />}
        {esIbiza && <PortadaIbiza titulo={h1} />}
        {deRegion && <PortadaRegion slug={cityData.slug} titulo={h1} lema={deRegion.lema} baja={entradaAnuncio} />}
        {conFoto && !entradaAnuncio && <PortadaFiesta>{h1}</PortadaFiesta>}

        <section className={`max-w-5xl mx-auto px-4 sm:px-6 ${esIbiza ? 'pt-4 pb-6' : entradaAnuncio ? 'pb-10' : deRegion ? 'pt-6 pb-10' : conFoto ? 'relative z-10 -mt-5 pb-12 sm:pb-16' : 'pt-6 sm:pt-8 pb-6'}`}>
          {!conFoto && !formArriba && intro}
          {entradaAnuncio && <EntradaAnuncio ciudad={cityData.ciudad} djs={professionals} onElegir={ev => { setEventoAnuncio(ev); setPedir(true); }} />}
          {entradaAnuncio && !ads && <div className="mt-8">{intro}</div>}
          {completa && !entradaAnuncio && (
            <div className={`mb-3 ${formArriba ? DOS_COLUMNAS : ''}`}>
              <div>
              <ParticularRequestModal enLinea onClose={() => {}} inicial={{ service: 'DJ', location: lugarInicial }} />
              <a href="#djs"
                className="inline-flex items-center gap-2 mt-4 px-6 py-3 rounded-xl font-bold text-sm"
                style={{ background: '#FFFFFF', border: '1.5px solid #2563EB', color: '#2563EB' }}>
                {st ? 'Ver los DJs y sus precios' : 'Ver los DJs'} <ArrowRight size={14} />
              </a>
              </div>
              {formArriba && <div className="mt-6 lg:mt-2">{intro}</div>}
            </div>
          )}
          {completa ? (
            ads ? (
              null
            ) : (
            <p className="text-xs" style={{ color: '#4b5563' }}>
              ¿Eres sala o empresa? <a href="/auth?mode=register&role=empresario" style={{ color: '#8B6A00', fontWeight: 700 }}>Publica una oferta</a>
            </p>
            )
          ) : (
          <>
          {sePide && (
            <div className={`mb-5 ${DOS_COLUMNAS}`}>
              <ParticularRequestModal key={canonicalBase} enLinea onClose={() => {}} inicial={{ service: servicioForm!, location: cityData.ciudad }} />
              <div className="mt-6 lg:mt-2">{intro}</div>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <a href={`/directorio/${dirSlug}`}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={sePide ? { background: '#FFFFFF', border: '1.5px solid #2563EB', color: '#2563EB' } : { background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              {sePide ? 'Ver fichas' : 'Ver fichas y pedir presupuesto'} <ArrowRight size={14} />
            </a>
          </div>
          {!sePide && <p className="text-xs mt-3" style={{ color: '#4b5563' }}>Gratis y sin registro.</p>}
          {!ads && (
          <p className="text-xs mt-3" style={{ color: '#4b5563' }}>
            ¿Eres sala o empresa? <a href="/auth?mode=register&role=empresario" style={{ color: '#8B6A00', fontWeight: 700 }}>Publica una oferta</a>
          </p>
          )}
          </>
          )}
        </section>

        {viva && <TiraOficio slug={cityData.slug} oficio={categorySlug} />}
        {esIbiza && <TiraCalas />}
        {deRegion && <TiraRegion slug={cityData.slug} />}
        {deRegion && <PideTambien slug={cityData.slug} onPedir={s => { setServicio(s); setPedir(true); }} />}

        {/* Seasonal banner — only for cities with seasonal data */}
        {cityData.seasonal && !deRegion && (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-4">
            <div className="rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3"
              style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.08), rgba(212,175,55,0.04))', border: '1px solid rgba(212,175,55,0.25)' }}>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-sm font-black px-2.5 py-1 rounded-lg" style={{ background: 'rgba(212,175,55,0.15)', color: '#8B6A00' }}>
                  {cityData.seasonal.badge}
                </span>
                <span className="text-xs font-bold" style={{ color: '#8B6A00' }}>{cityData.seasonal.months}</span>
              </div>
              <p className="text-xs leading-relaxed flex-1" style={{ color: '#4b5563' }}>
                {cityData.seasonal.highlight}
              </p>
            </div>
            {/* Seasonal keyword chips */}
            <div className="flex flex-wrap gap-2 mt-3">
              {cityData.seasonal.keywords.map(k => (
                <span key={k} className="text-xs px-2.5 py-1 rounded-full font-bold"
                  style={{ background: 'rgba(212,175,55,0.06)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.15)' }}>
                  {k}
                </span>
              ))}
            </div>
          </section>
        )}

        <section className="border-y" style={{ borderColor: 'rgba(122,98,22,0.14)', background: viva ? tema.suave : '#FBF6E8' }}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              st
                ? { label: `Precio por hora en ${ambito}`, value: valorPrecio(st), icon: <Star size={16} />, tono: '#8B6A00' }
                : { label: guiaPrecio ? 'Precio orientativo' : `Precio ${catData.keyword} en ${cityData.ciudad}`, value: completa ? 'Te lo dicen por el chat' : valorPrecioOficio(categorySlug, cityData.ciudad, st), icon: <Star size={16} />, tono: '#8B6A00' },
              // "Flash Booking" no le dice nada a quien busca un DJ para su fiesta.
              completa
                ? { label: 'Cómo funciona', value: 'Te contestan los DJs libres', icon: <Zap size={16} />, tono: '#2563EB' }
                : { label: 'Cómo funciona', value: sePide ? 'Te contestan los que están libres' : 'Eliges a uno y le escribes', icon: <Zap size={16} />, tono: '#2563EB' },
              { label: 'Contrato', value: 'Opcional', icon: <Shield size={16} />, tono: '#059669' },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${s.tono}1A`, color: s.tono }}>
                  {s.icon}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest font-bold mb-0.5" style={{ color: '#6b7280' }}>{s.label}</p>
                  <p className="text-sm font-black">{s.value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {deRegion && <PropioRegion pagina={deRegion} slug={cityData.slug} />}
        {completa && <BloquesCompletos ciudad={cityData.ciudad} ambito={ambito} regional={usaRegion} profs={conDatosPropios ? propios : professionals} st={st} onPedir={pedirAqui} />}


        {profsFallo && (
          <p className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 text-sm" style={{ color: '#4b5563' }}>
            No hemos podido cargar los profesionales.{' '}
            <button type="button" onClick={() => window.location.reload()} className="font-bold underline py-3" style={{ color: '#8B6A00' }}>Reintentar</button>
          </p>
        )}

        {/* Profesionales reales de Supabase */}
        {profsLoaded && (
          <section id="djs" className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
            {professionals.length > 0 ? (
              <>
                <h2 className="text-xl sm:text-2xl font-black mb-2">
                  {deRegion && deLaCiudad < professionals.length && !deRegion?.regional ? `${professionals.length} DJs para tu fiesta en ${cityData.ciudad}` : completa ? (professionals.length === 1 ? `El DJ de ${cityData.ciudad} en XPEAK` : `Los ${professionals.length} DJs de ${cityData.ciudad} en XPEAK`) : `${catData.keyword} en ${cityData.ciudad}`}
                </h2>
                <p className="text-sm mb-6" style={{ color: '#5b6472' }}>
                  {deRegion && !deRegion?.regional && deLaCiudad < professionals.length
                    ? `${deLaCiudad ? `Primero los de ${cityData.ciudad} y después los de cerca.` : `Tienen su base en ${deRegion.cerca.join(', ').replace(/, ([^,]*)$/, ' y $1')}.`} Te contestan los que puedan ir.`
                    : professionals.length === 1 ? 'Toca su ficha para ver sus fotos y sus trabajos.' : 'Toca una ficha para ver sus fotos y sus trabajos.'}
                </p>
                <ProfGrid profs={completa && !verTodos ? professionals.slice(0, DJS_VISIBLES) : professionals} detalle={completa} />
                {completa && !verTodos && professionals.length > DJS_VISIBLES && (
                  <div className="text-center mt-6">
                    <button type="button" onClick={() => setVerTodos(true)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm"
                      style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', color: '#111' }}>
                      Ver los {professionals.length - DJS_VISIBLES} DJs restantes <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="rounded-2xl p-6 mb-8 text-center" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                  <p className="text-base font-black mb-1">Todavía no hay {catData.keyword} en {cityData.ciudad}</p>
                  <p className="text-sm" style={{ color: '#5b6472' }}>
                    Cuestión de tiempo.
                  </p>
                </div>
                {profSuggestions.length > 0 && (
                  <>
                    <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: '#6b7280' }}>
                      Sugerencias · Disponibles en toda España
                    </p>
                    <ProfGrid profs={profSuggestions} />
                  </>
                )}
              </>
            )}
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <a href={`/directorio/${dirSlug}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 12, fontWeight: 700, fontSize: 13, background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', color: '#111', textDecoration: 'none' }}>
                Ver todos los {dirKeyword} <ArrowRight size={13} />
              </a>
            </div>
          </section>
        )}

        {esIbiza && <AtardecerIbiza />}
        {deRegion && <CierreRegion slug={cityData.slug} />}
        {deRegion && !ads && <EnlacesRegion region={deRegion.region} slug={cityData.slug} />}

        <BloqueDesplazan slug={categorySlug} ciudad={deRegion?.regional ? undefined : cityData.ciudad} />

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
          <h2 className="text-xl sm:text-2xl font-black mb-6 sm:mb-8">{esAlquiler ? `Cómo alquilar equipo en ${cityData.ciudad} con XPEAK` : `Cómo contratar ${catData.keyword} en ${cityData.ciudad} con XPEAK`}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {(completa ? [
              { step: '01', title: 'Pide DJ', body: `Di qué día es y en qué parte de ${cityData.ciudad}. Sin registro ni contraseña.` },
              { step: '02', title: 'Confirma tu email', body: 'Te llega un correo con un botón. Al pulsarlo se lo mandamos a los DJs de la zona.' },
              { step: '03', title: 'Habla con el DJ', body: 'Cuando uno dice que sí, te escribimos y habláis por el chat de XPEAK para cerrar precio y detalles.' },
            ] : sePide ? [
              { step: '01', title: 'Pide presupuesto', body: `Di qué día es y en qué parte de ${cityData.ciudad}. Sin registro ni contraseña.` },
              { step: '02', title: 'Confirma tu email', body: 'Te llega un correo con un botón. Al pulsarlo se lo mandamos a los profesionales de la zona.' },
              { step: '03', title: 'Habla y decide', body: 'Cuando uno dice que sí, te escribimos y habláis por el chat de XPEAK para cerrar precio y detalles.' },
            ] : [
              { step: '01', title: 'Mira sus fichas', body: 'Fotos, trabajos y, si lo publica, lo que cobra.' },
              { step: '02', title: 'Pide presupuesto', body: `Di qué día es y en qué parte de ${cityData.ciudad}. Sin registro ni contraseña.` },
              { step: '03', title: 'Habla y decide', body: 'Confirmas tu email, te contesta por el chat de XPEAK y cerráis precio y detalles.' },
            ]).map(s => (
              <div key={s.step} className="cv-caja p-5 rounded-xl" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                <p className="text-3xl font-black mb-3" style={{ color: 'rgba(184,148,30,0.45)' }}>{s.step}</p>
                <p className="text-sm font-bold mb-1.5">{s.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: '#4b5563' }}>{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
          <h2 className="text-xl sm:text-2xl font-black mb-6 sm:mb-8">Preguntas frecuentes: {catData.keyword} en {cityData.ciudad}</h2>
          <div className="space-y-4">
            {faqs.map(faq => (
              <div key={faq.q} className="cv-caja cv-pregunta p-5 rounded-xl" style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                <p className="text-sm font-bold mb-2">{faq.q}</p>
                <p className="text-xs leading-relaxed" style={{ color: '#5b6472' }}>{faq.a}</p>
                {esPreguntaPrecio(faq.q) && !st && guiaPrecio && (
                  <Link to={guiaPrecio} className="inline-block mt-2 text-xs font-bold underline underline-offset-4" style={{ color: '#8B6A00' }}>De dónde sale este precio</Link>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Otros oficios: primero los que tienen profesionales en la ciudad y después el resto, a su
            página de toda España. Antes todos iban a la ciudad, aunque estuviera vacía (1 ene 2027). */}
        {!deRegion?.regional && CITIES[cityData.slug] && [
          { titulo: `Otros profesionales en ${cityData.ciudad}`, aqui: true },
          { titulo: 'Más profesionales en toda España', aqui: false },
        ].map(g => ({ ...g, oficios: Object.keys(CATEGORIES).filter(slug => slug !== categorySlug && slug !== 'monologos' && tieneOferta(slug, cityData.slug) === g.aqui) }))
          .filter(g => g.oficios.length > 0).map(g => <section key={g.titulo} className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-14">
          <h2 className="text-xl sm:text-2xl font-black mb-6">{g.titulo}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {g.oficios.map(slug => (
                <a key={slug} href={g.aqui ? `/contratar-${slug}/${cityData.slug}` : `/contratar-${slug}`}
                  className="cv-enlace flex items-center gap-2 p-4 rounded-xl font-bold text-sm transition-all hover:scale-105"
                  style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' }}>
                  {CATEGORIES[slug].keyword}
                </a>
              ))}
          </div>
        </section>)}

        {/* El mismo oficio en otras ciudades con profesionales (22 dic 2026): cada página de
            ciudad recibe enlaces de sus hermanas, y quien busca cerca tiene a dónde ir. */}
        {!ads && otras.length > 0 && <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-14">
          <h2 className="text-xl sm:text-2xl font-black mb-5">{esAlquiler ? catData.label : catData.keyword} en otras ciudades</h2>
          <div className="flex flex-wrap gap-2">
            {otras.map(c => (
              <a key={c.slug} href={`/contratar-${categorySlug}/${c.slug}`} className="cv-enlace px-4 py-2.5 rounded-xl text-sm font-bold"
                style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', color: '#111' }}>
                {esAlquiler ? catData.label : catData.keyword} en {c.name}
              </a>
            ))}
          </div>
        </section>}

        {!ads && guias.length > 0 && <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 sm:pb-14">
          <h2 className="text-xl sm:text-2xl font-black mb-5">Antes de contratar</h2>
          <EnlacesChips enlaces={guias} />
        </section>}

        {viva ? <CierreOficio oficio={categorySlug}>{invitacion}</CierreOficio> : (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20 text-center">
          <div className="rounded-2xl p-7 sm:p-10" style={{ background: 'linear-gradient(135deg,#FFFDF7,#FBF3DD)', border: '1px solid rgba(212,175,55,0.35)' }}>
            {invitacion}
          </div>
        </section>)}

        <FooterPublic />
      </div>
      {sePide && !pedir && <BarraPedirMovil texto={completa ? `Pide DJ en ${cityData.ciudad}` : 'Pedir presupuesto'} nota={completa ? undefined : NOTA_OFICIOS} onPedir={pedirAqui} />}
      {pedir && (
        <Suspense fallback={null}>
          <ParticularRequestModal onClose={() => { setPedir(false); setEventoAnuncio(''); setServicio(null); }} inicial={{ service: servicio, location: lugarInicial, eventType: eventoAnuncio || undefined }} />
        </Suspense>
      )}
    </>
  );
}
