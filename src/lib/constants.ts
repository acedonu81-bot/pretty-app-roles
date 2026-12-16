/** Zonas geográficas disponibles en la plataforma (España) */
export const ZONES = [
  'Todas',
  'Madrid Centro', 'Malasaña', 'Salamanca', 'Chueca', 'Chamberí', 'Lavapiés', 'La Latina',
  'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga', 'Ibiza', 'Palma de Mallorca',
  'Zaragoza', 'Murcia', 'Alicante', 'Granada',
];

/** Traducciones de roles internos al español para mostrar al usuario */
// Etiquetas INTERNAS (dashboard y panel admin). No se usan en páginas
// públicas ni en el SEO: ahí se dice "camareros" a propósito, porque es lo que
// la gente escribe en Google ("camareros para boda Madrid") y lo que usan los
// competidores. Dentro se nombra el oficio como se llama en el sector — sala y
// barra — que es lo que reconoce un profesional formado.
export const ROLE_ES: Record<string, string> = {
  dj:            'DJ / Artista / Música en Vivo',
  staff:         'Sala & Barra',
  azafata:       'Azafata',
  event_manager: 'Coordinador/a de eventos',
  promotor:      'Promotor & Maestro de Ceremonias',
  camarero:      'Sala & Barra',
  catering:      'Catering / Cocina',
  makeup:        'Maquillaje / Estilismo',
  peluqueria:    'Peluquería a Domicilio',
  media:         'Media / Fotografía',
  tecnico:       'Técnico de Sonido y Montaje',
  alquiler:      'Alquiler de Equipos',
  limpieza:      'Servicio de Limpieza',
  navidad:       'Especial Navidad',
  local_eventos: 'Locales para eventos',
  'grupo-musical': 'Grupo Musical',
  'disco-movil': 'Disco Móvil',
  mago:          'Mago & Ilusionista',
  humorista:     'Humorista & Cómico',
  monologo:      'Monólogo & Stand-Up',
  animador:      'Payaso & Animador',
  bailarin:      'Bailarín & Danza',
  speaker:       'Speaker & Presentador',
  vestuario:     'Estilista & Vestuario',
  'photo-booth': 'Photo Booth',
  'food-truck':  'Food Truck',
  design:        'Diseño & Visuales',
  empresario:    'Organizador',
  pending:       'Pendiente de elegir oficio',
};

/**
 * Roles de BD que son el mismo rol de cara al usuario.
 *
 * 'camarero' es legacy (opción retirada de los selectores) y equivale a
 * 'staff'; 'makeup' y 'peluqueria' son roles distintos en BD por SEO/registro
 * pero comparten un único directorio. El mapa estaba duplicado a mano en el
 * directorio, el prerender y el panel de empresario, cada uno con su criterio,
 * así que un perfil podía salir en una vista y desaparecer en otra. Fuente
 * única: expandRole() para consultar, canonicalRole() para agrupar.
 */
export const ROLE_ALIASES: Record<string, string[]> = {
  staff: ['staff', 'camarero'],
  makeup: ['makeup', 'peluqueria'],
};

/** dbRole -> todos los roles de BD que debe traer una consulta de ese rol. */
export const expandRole = (dbRole: string): string[] => ROLE_ALIASES[dbRole] ?? [dbRole];

/** rol de BD de un perfil -> rol canónico bajo el que se agrupa y se muestra. */
export const canonicalRole = (role: string | null | undefined): string | null => {
  if (!role) return null;
  for (const [canon, variants] of Object.entries(ROLE_ALIASES)) {
    if (variants.includes(role)) return canon;
  }
  return role;
};

/**
 * Cómo llama cada rol a "un trabajo conseguido" — un DJ tiene "bolos", una
 * azafata o un fotógrafo tienen "eventos" o "encargos", no "bolos". Usado en
 * el popup de social-proof de la landing y en cualquier copy que celebre una
 * contratación cerrada.
 */
export const JOB_WORD: Record<string, string> = {
  dj: 'bolo',
  staff: 'evento',
  camarero: 'evento',
  azafata: 'evento',
  event_manager: 'evento',
  promotor: 'evento',
  catering: 'encargo',
  makeup: 'encargo',
  peluqueria: 'encargo',
  media: 'encargo',
  tecnico: 'montaje',
  alquiler: 'alquiler',
  limpieza: 'servicio',
  navidad: 'actuacion',
  local_eventos: 'reserva',
  'grupo-musical': 'bolo',
  'disco-movil': 'evento',
  humorista: 'actuación',
  animador: 'evento',
  payaso: 'actuación',
  vestuario: 'encargo',
  'photo-booth': 'evento',
  'food-truck': 'evento',
  bailarin: 'actuación',
  mago: 'actuación',
  speaker: 'evento',
};

export const jobWord = (role: string | null | undefined): string =>
  (role && JOB_WORD[canonicalRole(role) ?? role]) || 'trabajo';

/**
 * Etiqueta de rol tal como se guarda en event_requests.roles_needed (texto
 * libre del formulario de oferta, ej. "DJ / Artista") → slug real de
 * profiles.role. Única fuente: antes vivía duplicada dentro de
 * EventRequestsSection — ver reference_listas_duplicadas_a_mano.
 */
export const ROL_UI_A_SLUG: Record<string, string> = {
  'DJ / Artista': 'dj',
  'Fotógrafo': 'media',
  'Camarero / Staff': 'staff',
  'Maquilladora': 'makeup',
  'Grupo musical': 'grupo-musical',
  'Disco móvil': 'disco-movil',
  'Animador': 'animador',
  'Promotor / RRPP': 'promotor',
  'Photo Booth': 'photo-booth',
  'Catering': 'catering',
  'Food truck': 'food-truck',
  // Mismas etiquetas que flash_rol_ui_a_roles() en BD (aviso de peticiones):
  // si se cambia el texto aquí, cambiarlo también allí.
  'Técnico de sonido': 'tecnico',
  'Alquiler de equipos': 'alquiler',
};

/** Zona por defecto cuando el usuario no ha configurado su ciudad */
export const DEFAULT_ZONE = 'Madrid Centro';

/** Estilos musicales de DJ — mismo catálogo que el selector de género en ProfileView (rol 'dj') */
export const DJ_GENRES = ['Tech House','Deep House','House','Afro House','Organic House','Funky House','Tribal House','Progressive House','Latin House','Techno Flamenco','Flamenco House','Techno','Melodic Techno','Minimal','Hard Techno','Industrial','Dub Techno','Trance','Progressive Trance','Psytrance','Drum & Bass','Dubstep','Jungle','UK Garage','Breakbeat','Reggaetón','Dembow','Moombahton','Dancehall','R&B','Hip Hop','Trap','Afrobeats','Amapiano','Todo tipo de música','Comercial','Top 40','Hits actuales','Remember','Pop Rock','Pachanga','Disco','Nu-Disco','Funk','Electro','Synthwave','Ambient','Downtempo','Chillout','Hardstyle','Hardcore','EDM'];

/**
 * Etiquetas (especialidades, estilos, repertorio) que puede elegir cada rol.
 *
 * Vivia dentro de ProfileView, asi que el buscador de organizadores ofrecia
 * DJ_GENRES a todo el mundo: quien buscaba musica en vivo solo veia generos de
 * cabina y no encontraba a una cantante por "acustico" o "voz y guitarra".
 * Se comparte aqui para que el perfil y el buscador usen las mismas.
 */
// Catálogo de "Alquiler de Equipos", agrupado para que el selector de la
// ficha no sea una lista de 90 chips. Se guarda en profiles.rental_equipment,
// NO en genres: un DJ que además alquila conserva sus géneros aparte.
export const ALQUILER_TAG_GROUPS: { label: string; items: string[] }[] = [
  { label: 'Packs', items: ['Equipo completo (pack)','Pack fiesta pequeña (hasta 50 pax)','Pack boda (100-200 pax)','Pack concierto / festival'] },
  { label: 'Potencia', items: ['Hasta 1.000 W','1.000 - 3.000 W','3.000 - 10.000 W','Más de 10.000 W'] },
  { label: 'Sonido', items: ['Altavoces / P.A.','Line array','Subwoofers','Monitores de escenario','Etapas de potencia','Mesas de mezclas analógicas','Mesas de mezclas digitales','Procesadores / crossover','Microfonía inalámbrica','Microfonía de cable','Micros de diadema / solapa','Sistemas in-ear','DI boxes','Cableado y multipar'] },
  { label: 'DJ', items: ['Equipo de DJ','Controladoras','CDJs / reproductores','Mesas de mezclas DJ','Platos de vinilo','Cabina / booth de DJ','Auriculares DJ'] },
  { label: 'Músicos', items: ['Backline','Amplificadores de guitarra','Amplificadores de bajo','Baterías acústicas','Baterías electrónicas','Percusión','Teclados / pianos digitales','Pianos de cola / verticales','Guitarras y bajos','Atriles y soportes','Tarimas para banda'] },
  { label: 'Iluminación', items: ['Iluminación','Focos PAR / LED','Cabezas móviles','Barras LED','Uplighting / luz ambiente','Seguidores (cañón)','Luz negra / UV','Estroboscopios','Guirnaldas y luces decorativas','Letras luminosas','Bolas de espejo','Láser','Mesas de iluminación DMX'] },
  { label: 'Efectos', items: ['Máquinas de humo','Humo bajo / nube','Hazers (neblina)','Chispas frías','Confeti / CO2','Cañones de CO2','Máquina de pompas / burbujas','Nieve artificial','Pirotecnia fría','Ventiladores de efecto'] },
  { label: 'Imagen y vídeo', items: ['Pantallas LED','Proyectores','Pantallas de proyección','Televisores / monitores','Streaming','Cámaras de vídeo','Mezcladores de vídeo'] },
  { label: 'Foto y animación', items: ['Fotomatón / photo booth','Plataforma 360','Espejo mágico','Cámaras y objetivos','Flashes y focos de foto','Fondos y photocall','Drones','Karaoke'] },
  { label: 'Escenario y espacio', items: ['Escenarios / tarimas','Estructuras / truss','Pistas de baile','Pistas de baile LED','Carpas','Mobiliario de eventos','Barras móviles','Menaje y cocina','Calefactores','Climatización','Generadores','Baños portátiles'] },
  { label: 'Servicio', items: ['Con transporte','Con montaje','Con técnico','Recogida en local','Fianza','Para DJs y músicos','Para fotógrafos','Bodas','Eventos corporativos','Festivales','Fiestas privadas'] },
];

/** Unidad de la tarifa de un perfil: el equipo se alquila por día, el food
 *  truck cobra un precio cerrado por evento y el resto cobra por hora. Solo
 *  cuenta el oficio PRINCIPAL: un DJ que además alquila sigue publicando su
 *  caché por hora. */
export const unidadTarifa = (role: string | null | undefined, corta = false): string =>
  role === 'alquiler' ? '/día' : role === 'food-truck' ? '/evento' : (corta ? '/h' : '/hora');

/** Oficios cuyo precio no se multiplica por las horas del evento. */
export const tarifaCerrada = (role: string | null | undefined): boolean =>
  role === 'alquiler' || role === 'food-truck';

export const ALQUILER_TAGS = ALQUILER_TAG_GROUPS.flatMap(g => g.items);

export const ROLE_TAGS: Record<string, { label: string; tags: string[] }> = {
    dj:        { label: 'Géneros musicales',    tags: DJ_GENRES },
    // Musica en vivo: repertorio y formato, NO los generos de cabina de un DJ.
    // Una cantante que se registro con el rol equivocado acabo etiquetada como
    // "Remember, Comercial, Chillout" porque era lo unico que le encajaba
    // minimamente de la lista de DJ (caso Aurora, 2 sep 2026).
    'grupo-musical': { label: 'Repertorio y formato', tags: ['Pop español','Pop internacional','Rock','Versiones','Acústico','Voz y guitarra','Jazz','Bossa nova','Soul','Funk en vivo','Flamenco','Rumba','Copla','Boleros','Baladas','Música clásica','Góspel','Country','Indie','Cantautor','Ceremonia','Cóctel','Banda completa','Dúo','Trío','Mariachi','Tuna','Serenatas'] },
    azafata:    { label: 'Especialidades', tags: ['Azafata de congresos','Azafata de imagen','Ferias y stands','Protocolo','Acreditaciones','Recepción','Bienvenida','Sala VIP','Promoción','Azafata de eventos deportivos','Traducción / idiomas','Reparto de merchandising'] },
    catering:   { label: 'Especialidades', tags: ['Catering de bodas','Cóctel','Banquete','Show cooking','Finger food','Barbacoa / brasa','Paellas','Cocina mediterránea','Cocina internacional','Menú vegano','Sin gluten','Servicio de barra','Postres y repostería'] },
    humorista:  { label: 'Estilos', tags: ['Monólogo','Stand-up','Humor blanco','Humor negro','Improvisación','Humor musical','Parodia','Presentación de eventos','Humor corporativo','Bodas','Despedidas','Clubs de comedia'] },
    mago:       { label: 'Especialidades', tags: ['Magia de cerca','Magia de escenario','Mentalismo','Magia infantil','Magia cómica','Ilusionismo','Cartomagia','Magia de bodas','Walking magic','Grandes ilusiones'] },
    animador:   { label: 'Especialidades', tags: ['Animación infantil','Fiestas de cumpleaños','Hinchables','Castillos hinchables','Toro mecánico','Batucada','Pintacaras','Globoflexia','Talleres','Juegos','Espectáculo infantil','Bodas','Comuniones','Parques','Hoteles'] },
    payaso:     { label: 'Especialidades', tags: ['Payaso clásico','Clown','Circo','Malabares','Zancos','Espectáculo infantil','Cumpleaños','Comuniones','Ferias','Teatro de calle'] },
    speaker:    { label: 'Especialidades', tags: ['Presentador de eventos','Maestro de ceremonias','Locución','Speaker corporativo','Conferencias','Galas','Bodas','Deportivo','Voz en off','Presentación en inglés'] },
    vestuario:  { label: 'Servicios', tags: ['Estilismo','Vestuario de escena','Asesoría de imagen','Personal shopper','Alquiler de vestuario','Caracterización','Sastrería','Vestuario de novia','Producción de moda','Pasarela'] },
    // Especialidades reales por las que un cliente pregunta al contratar. Un
    // camarero que solo pone "camarero" compite por precio; uno que declara
    // "sumiller" o "coctelería de autor" compite por perfil. Ordenadas de lo
    // general a lo especialista, que es como las busca quien contrata.
    camarero:   { label: 'Especialidades', tags: ['Camarero/a de sala','Barra','Coctelería','Bartender','Coctelería de autor','Flair','Sumiller','Vinos','Barista','Café de especialidad','Servicio de bodas','Banquetes','Protocolo y servicio de gala','Emplatado','Show cooking','Catering','Bottle service','Terraza','Barra libre','Ayudante de cocina','Office','Carnet de manipulador','Idiomas: EN/FR'] },
    'disco-movil': { label: 'Equipo y servicio', tags: ['Sonido profesional','Iluminación','Luces LED y robóticas','Máquina de humo','Pantalla / visuales','Microfonía','DJ incluido','Animación','Karaoke','Bodas','Comuniones','Fiestas de pueblo','Verbenas','Cumpleaños','Fiestas privadas','Eventos corporativos'] },
    'photo-booth': { label: 'Servicios', tags: ['Photocall','Cabina de fotos','Espejo mágico','360 booth','Impresión al momento','Atrezzo','GIFs','Libro de firmas','Bodas','Eventos corporativos'] },
    'food-truck': { label: 'Cocina y servicio', tags: ['Hamburguesas gourmet','Pizza','Tacos / mexicano','Barbacoa / brasa','Bocadillos y sándwiches','Cocina argentina','Cocina asiática','Vegano / vegetariano','Sin gluten','Postres y crepes','Helados','Café / coffee truck','Barra móvil y cócteles','Cerveza artesana','Bodas','Eventos corporativos','Festivales','Fiestas privadas'] },
    // staff recoge perfiles muy distintos (azafatas, RRPP y camareros), así que
    // lleva también las especialidades de barra y sala: la mayoría de camareros
    // se dan de alta con este rol, no con 'camarero', y sin estas etiquetas no
    // podían declarar en qué son buenos.
    staff:         { label: 'Especialidades',         tags: ['Camarero/a de sala','Barra','Coctelería','Bartender','Sumiller','Barista','Servicio de bodas','Banquetes','Protocolo y servicio de gala','Azafata','RRPP','Promotor','Relaciones Públicas','Animación','Hostess','Sala VIP','Control de acceso','Taquilla','Chill-out','Bottle service','Coordinación','Carnet de manipulador','Idiomas: EN/FR'] },
    event_manager: { label: 'Áreas de coordinación', tags: ['Coordinación general','Producción de eventos','Montaje y decoración','Catering','Staff externo','Protocolo','Gestión de artistas','Logística','Presupuestos','Eventos corporativos','Bodas','Festivales','Clubbing','Outdoor'] },
    makeup:    { label: 'Servicios',             tags: ['Maquillaje nupcial','Caracterización','Maquillaje artístico','Estilismo','Nail art','Aerógrafo','Efectos especiales','Maquillaje masculino','Novias','Pasarela','Producción'] },
    peluqueria:{ label: 'Servicios',             tags: ['Peluquería a domicilio','Peinado de novia','Recogidos','Corte','Color','Extensiones','Alisado','Tratamientos capilares','Peluquería infantil','Eventos','Día a día'] },
    media:     { label: 'Especialidades',        tags: ['Fotografía de eventos','Vídeo','Reels & Contenido','Fotografía de DJ','Drone','Cobertura en directo','Fotografía de sala','Retrato','Edición de vídeo','Color grading','Motion graphics','Podcast'] },
    design:    { label: 'Especialidades',        tags: ['Diseño gráfico','VJing','Mapping','LED wall','Visuales en vivo','Cartelería','Branding','Redes sociales','Ilustración','3D','Motion design'] },
    promotor:  { label: 'Especialidades',        tags: ['Festivales','Clubs nocturnos','Eventos privados','Bodas','Corporativo','After','Terraza','Sala pequeña','Sala grande','Residencias','Giras'] },
    bailarin:  { label: 'Estilos de baile',       tags: ['Salsa','Salsa cubana','Salsa en línea','Bachata','Bachata sensual','Kizomba','Zouk','Merengue','Cha cha cha','Cumbia','Coreografía primer baile','Baile de exhibición','Danza urbana','Reguetón/Perreo intenso','Danza contemporánea'] },
    // Un técnico se contrata por lo que sabe manejar, no por "técnico" a secas:
    // quien busca sonido para una boda y quien busca montaje de escenario para
    // un festival preguntan cosas distintas. Ordenadas por área (sonido, luces,
    // montaje, vídeo) y con las marcas de mesa que se piden por nombre propio.
    tecnico:   { label: 'Especialidades',         tags: ['Técnico de sonido','Sonido en directo','Mesa de mezclas','Monitores','Microfonía','P.A. / Line array','Backline','Pruebas de sonido','Técnico de iluminación','Diseño de iluminación','Luces de espectáculo','Máquinas de humo','Montaje de escenario','Desmontaje','Estructuras / truss','Rigging','Carga y descarga','Alquiler de equipo','Técnico de vídeo','Pantallas LED','Proyección','Streaming en directo','Bodas','Festivales','Salas y clubs','Eventos corporativos'] },
    navidad:   { label: 'Personajes', tags: ['Rey Mago Melchor','Rey Mago Gaspar','Baltasar','Papá Noel','Paje real','Elfo','Mamá Noel','Cartero real','Grupo de Reyes Magos completo','Cabalgata','Pasacalles','Visita a domicilio','Eventos de empresa','Centros comerciales','Colegios y guarderías','Entrega de regalos','Vestuario incluido','Con foto con niños','Altura menos de 1,70 m','Altura 1,70 a 1,79 m','Altura 1,80 a 1,89 m','Altura 1,90 m o más'] },
    limpieza:  { label: 'Servicios', tags: ['Limpieza post-evento','Limpieza previa al evento','Limpieza durante el evento','Limpieza de locales y salas','Limpieza de fincas y jardines','Limpieza de cocinas y office','Limpieza de cristales','Recogida de residuos','Desinfección','Limpieza de moqueta y suelos','Limpieza de baños','Personal de limpieza por horas','Productos y material incluidos','Seguro de responsabilidad civil','Servicio 24 h'] },
    local_eventos: { label: 'Tipo de espacio', tags: ['Discoteca', 'Sala de fiestas', 'Bar de eventos', 'Rooftop / terraza', 'Finca', 'Casa rural', 'Salón de bodas', 'Espacio diáfano', 'Permite pernoctar', 'Zona chill-out', 'Barra libre incluida', 'Catering propio', 'DJ booth', 'Parking privado', 'Acceso adaptado'] },
  }

// Excepciones a "sin foto no se publica" (16 sep 2026), decididas a mano.
// Se listan por user_id. Copia en scripts/*.mjs (no importan TS de src/).
// Jovenesflamencos (local Córdoba) estuvo aquí del 7 al 19 oct 2026; se quitó
// a petición del usuario porque seguía saliendo en DJs sin foto.
// 16 dic 2026: Olga Verónica Rupp (maquillaje), forzada por Daniel: al principio hay que sostener el directorio con perfiles de relleno.
export const PHOTO_GATE_EXCEPTIONS: string[] = ['970e26ad-4059-49c9-9015-918d7036e72d'];
// directorio_ok (24 nov 2026): la BD lo pone a false al nivel base sin bio de 40+
// caracteres. Si la consulta no lo pidió (undefined) no se oculta a nadie por eso.
export const passesPhotoGate = (p: { photo_url?: string | null; user_id?: string | null; directorio_ok?: boolean | null; is_public?: boolean | null }): boolean =>
  (!!p.photo_url && p.directorio_ok !== false) || (!!p.user_id && PHOTO_GATE_EXCEPTIONS.includes(p.user_id) && p.is_public !== false);
// Mismo filtro para queries de Supabase en lugar de .not('photo_url', 'is', null).
// Con la lista vacía no se añade user_id.in.(): PostgREST rechaza un in() vacío.
// Lleva también is_public: los listados de dentro de la app no lo miraban y una ficha
// oculta seguía saliendo (14 dic 2026).
const FICHA_VISIBLE = 'and(photo_url.not.is.null,directorio_ok.is.true,or(is_public.is.null,is_public.eq.true))';
export const PHOTO_GATE_OR = PHOTO_GATE_EXCEPTIONS.length
  ? `${FICHA_VISIBLE},and(user_id.in.(${PHOTO_GATE_EXCEPTIONS.join(',')}),or(is_public.is.null,is_public.eq.true))`
  : FICHA_VISIBLE;

/** Atracciones con riesgo físico para quien las usa: el cliente debe pedir seguro y licencia al proveedor. */
export const ETIQUETAS_ATRACCION_RIESGO = ['Hinchables', 'Castillos hinchables', 'Toro mecánico'];
export const llevaAtraccionConRiesgo = (etiquetas: string[] | null | undefined): boolean =>
  (etiquetas ?? []).some(t => ETIQUETAS_ATRACCION_RIESGO.includes(t));
