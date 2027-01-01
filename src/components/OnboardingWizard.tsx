import { useState, useRef, useEffect } from 'react';
import { ALL_CITIES } from '@/lib/regions';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, ArrowRight, Sparkles, Music2, Briefcase, Camera, Users, Wand2, ChevronRight, Megaphone, UtensilsCrossed, Laugh, PartyPopper, PersonStanding, MicVocal, Scissors, Upload, Euro, Guitar, SlidersHorizontal, Instagram, ClipboardList, Speaker, Truck, Disc3, TreePine } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/integrations/supabase/client';
import { compressImage, MAX_RAW_IMAGE_MB } from '@/lib/image';
import { validarVideo, subirConProgreso, esImagenAdmitida, MENSAJE_HEIC, MAX_VIDEO_MB, MAX_VIDEO_S } from '@/lib/videoUpload';

// Oficios que se contratan viéndolos: el asistente ofrece subir un vídeo (opcional).
const ROLES_CON_VIDEO = ['mago', 'bailarin', 'humorista', 'speaker', 'animador'];
import NightlifeSelect from '@/components/ui/NightlifeSelect';
import { sanitizeInput } from '@/lib/contentFilter';
import { logAsistente, resumenAsistente } from '@/lib/asistenteAlta';
import { normalizarInstagram, esUsuarioInstagram } from '@/lib/instagramUsuario';
import { ciudadInicial, ciudadReal } from '@/lib/ciudadAsistente';
import { AVISO_TARIFA, TARIFA_MAX, tarifaParaGuardar, tarifaPasada } from '@/lib/tarifaHora';
import { cobrosActivos, iniciarPago, leerMiSuscripcion } from '@/lib/pagos';
import { tocaPrueba, fechaPrimerCobro } from '@/lib/mesDePrueba';
import { altaEntraPagando, telefonoValido, zonaDePago } from '@/lib/altaDePago';
import { listaVentajas, oficiosDe, NOMBRE_PLAN, type Plan } from '@/lib/ventajasPlan';
import { esBlackFriday } from '@/lib/subscriptions';
import { isNative } from '@/lib/capacitor';
import { track } from '@/lib/track';
import { NOCHE } from '@/lib/unEvento';

// Ciudades principales — lista corta a propósito para elegir en segundos
// dentro del wizard. Quien necesite un barrio/ciudad más específico lo
// ajusta luego en Mi Perfil (este selector no sustituye ese, solo evita
// que la ficha quede publicada con "España" genérico desde el minuto 1.
// Lista compartida (src/lib/regions.ts) en vez de una copia corta a mano, que
// dejaba fuera ciudades con perfiles reales. "Otra ciudad" abre campo libre.
const WIZARD_CITIES = [...ALL_CITIES, 'Otra ciudad'];

const ROLES = [
  { value: 'dj',           label: 'DJ / Artista',        desc: 'Persona que pincha o actúa en directo',       icon: Music2,         color: '#D4AF37' },
  { value: 'grupo-musical', label: 'Grupo Musical',      desc: 'Banda, orquesta o grupo de versiones', icon: Guitar,       color: '#c084fc' },
  { value: 'disco-movil',  label: 'Disco Móvil',         desc: 'Sonido, luces y DJ para fiestas',   icon: Disc3,          color: '#22d3ee' },
  { value: 'media',        label: 'Fotógrafo / Vídeo',   desc: 'Fotografía y video de eventos',     icon: Camera,         color: '#60a5fa' },
  { value: 'makeup',       label: 'Maquilladora',        desc: 'Maquillaje y estilismo',            icon: Sparkles,       color: '#f472b6' },
  { value: 'peluqueria',   label: 'Peluquería a Domicilio', desc: 'Peluquería a domicilio, eventos y día a día', icon: Scissors, color: '#fb7185' },
  { value: 'staff',        label: 'Camarero',            desc: 'Camarero y personal de sala',       icon: Users,          color: '#34d399' },
  { value: 'azafata',      label: 'Azafata',             desc: 'Azafata de imagen y atención al público', icon: Users,    color: '#f472b6' },
  { value: 'event_manager', label: 'Coordinador/a de eventos', desc: 'Coordinación y producción de eventos', icon: ClipboardList, color: '#818cf8' },
  { value: 'promotor',     label: 'Promotor / RRPP',     desc: 'Relaciones públicas y listas',      icon: Megaphone,      color: '#a78bfa' },
  { value: 'catering',     label: 'Catering / Chef',     desc: 'Cocina, barra y cócteles',          icon: UtensilsCrossed, color: '#fb923c' },
  { value: 'food-truck',   label: 'Food Truck',          desc: 'Cocina sobre ruedas para eventos',  icon: Truck,          color: '#f59e0b' },
  { value: 'mago',         label: 'Mago / Ilusionista',  desc: 'Magia de cerca y escenario',        icon: Wand2,          color: '#8b5cf6' },
  { value: 'humorista',    label: 'Humorista / Cómico',  desc: 'Monólogos y stand-up',              icon: Laugh,          color: '#f97316' },
  { value: 'animador',     label: 'Animador / Payaso',   desc: 'Animación infantil y familiar',     icon: PartyPopper,    color: '#ec4899' },
  { value: 'bailarin',     label: 'Bailarín / Danza',    desc: 'Shows, coreografías y gogós',       icon: PersonStanding, color: '#06b6d4' },
  { value: 'speaker',      label: 'Speaker / Presentador', desc: 'Maestro de ceremonias, ponente',  icon: MicVocal,       color: '#eab308' },
  { value: 'photo-booth',  label: 'Photo Booth',         desc: 'Cabinas de fotos y espejos 360',    icon: Camera,         color: '#f43f5e' },
  { value: 'tecnico',      label: 'Técnico de Sonido y Montaje', desc: 'Sonido, iluminación y montaje de escenario', icon: SlidersHorizontal, color: '#38bdf8' },
  { value: 'alquiler',     label: 'Alquiler de Equipos', desc: 'Empresas de sonido, luces, cabinas DJ, escenarios', icon: Speaker, color: '#0ea5e9' },
  { value: 'navidad',      label: 'Especial Navidad', desc: 'Reyes Magos, Baltasar, Papá Noel y pajes', icon: TreePine, color: '#dc2626' },
  { value: 'limpieza',     label: 'Servicio de Limpieza', desc: 'Limpieza antes, durante y después de eventos', icon: Sparkles, color: '#14b8a6' },
  { value: 'local_eventos', label: 'Local / Sala para Eventos', desc: 'Alquiler de espacio para eventos privados', icon: Briefcase,     color: '#a3a3a3' },
];

const EMPRESARIO_ROLE = { value: 'empresario', label: 'Busco talento: Empresario', desc: 'Sala, promotora, agencia o evento privado: busco y contrato profesionales', icon: Briefcase, color: '#D4AF37' };

// Frases de "anuncio de clasificados" en vez de ficha profesional (13 sep
// 2026): "INFO AL DM" y similares apareciendo en bios reales — remiten al
// idioma de Instagram/Wallapop en vez de contar la experiencia real, y XPEAK
// quiere leerse como directorio curado, no tablón de anuncios. No es un
// filtro perfecto (se puede rodear), pero corta los casos más obvios.
const GENERIC_AD_PATTERNS = [
  /\bal\s*dm\b/i,
  /\bpor\s*dm\b/i,
  /\binfo\s*al?\s*dm\b/i,
  /\bcontact[ae]me?\s*(por|al)?\s*(dm|privado|whats?app)\b/i,
  /\bescr[ií]beme\b/i,
  /\bdisponible\s*para\s*(todo|cualquier)/i,
  /\bbusco\s*(eventos?|trabajo|clientes?)\b/i,
];
function tieneFraseGenerica(texto: string): boolean {
  return GENERIC_AD_PATTERNS.some(re => re.test(texto));
}

const TIPS: Record<string, { title: string; tips: [string, string][] }> = {
  dj: {
    title: 'Tu perfil de DJ está listo',
    tips: [
      ['Añade tu foto', 'Sin foto no sales en el directorio'],
      ['Sube tu mix', 'Un link de SoundCloud o Mixcloud en tu ficha'],
      ['Escribe tu bio', 'Cuéntales tu estilo y dónde has actuado'],
    ],
  },
  'grupo-musical': {
    title: 'Tu perfil de Grupo Musical está listo',
    tips: [
      ['Añade una foto del grupo', 'Las salas quieren ver a todos los integrantes'],
      ['Sube un vídeo en directo', 'Un show real vende más que cualquier descripción'],
      ['Define tu repertorio', 'Versiones, estilo y duración del set'],
    ],
  },
  media: {
    title: 'Tu perfil de Fotógrafo/Vídeo está listo',
    tips: [
      ['Sube tu portfolio', 'Fotos de tus mejores eventos'],
      ['Define tu especialidad', 'Bodas, corporativo, nightlife...'],
      ['Añade tu tarifa', 'Aparece en búsquedas con precio'],
    ],
  },
  makeup: {
    title: 'Tu perfil de Maquilladora está listo',
    tips: [
      ['Añade tu foto', 'Tu mejor trabajo como portada'],
      ['Escribe tu especialidad', 'Nupcial, editorial, artístico...'],
      ['Activa disponibilidad Flash', 'Para eventos urgentes'],
    ],
  },
  peluqueria: {
    title: 'Tu perfil de Peluquería a Domicilio está listo',
    tips: [
      ['Añade tu foto', 'Tu mejor trabajo como portada'],
      ['Define tu zona', 'Para que te encuentren clientas cerca de ti'],
      ['Activa disponibilidad Flash', 'Para servicios urgentes o de última hora'],
    ],
  },
  staff: {
    title: 'Tu perfil de Staff está listo',
    tips: [
      ['Añade tu foto', 'Genera confianza con empresarios'],
      ['Define tu especialidad', 'Camarero, azafata, control de acceso...'],
      ['Activa Flash Booking', 'Aparece cuando estés libre'],
    ],
  },
  promotor: {
    title: 'Tu perfil de Promotor está listo',
    tips: [
      ['Añade tus salas habituales', 'Con qué venues trabajas'],
      ['Define tu zona', 'Ciudad y área de trabajo'],
      ['Sube tu bio', 'Cuéntales tu experiencia'],
    ],
  },
  catering: {
    title: 'Tu perfil de Catering está listo',
    tips: [
      ['Sube fotos de tus platos', 'Tu cocina es tu mejor carta de presentación'],
      ['Define tu servicio', 'Catering completo, barra, showcooking...'],
      ['Añade tu tarifa', 'Por persona o por evento'],
    ],
  },
  mago: {
    title: 'Tu perfil de Mago está listo',
    tips: [
      ['Sube un vídeo de tu show', 'La magia se vende viéndola'],
      ['Define tu formato', 'Magia de cerca, escenario, infantil...'],
      ['Añade tu tarifa', 'Por actuación o por hora'],
    ],
  },
  humorista: {
    title: 'Tu perfil de Humorista está listo',
    tips: [
      ['Sube un clip de tu monólogo', 'Que se rían antes de contratarte'],
      ['Define tu registro', 'Bodas, empresas, salas...'],
      ['Añade tu tarifa', 'Por show o por evento'],
    ],
  },
  animador: {
    title: 'Tu perfil de Animador está listo',
    tips: [
      ['Añade fotos de tus eventos', 'Los padres quieren ver tu trabajo'],
      ['Define tu especialidad', 'Cumpleaños, comuniones, bodas...'],
      ['Añade tu tarifa', 'Por hora o por pack de animación'],
    ],
  },
  bailarin: {
    title: 'Tu perfil de Bailarín está listo',
    tips: [
      ['Sube un vídeo bailando', 'El movimiento no se explica, se ve'],
      ['Define tu estilo', 'Flamenco, urbano, gogó, coreografías...'],
      ['Añade tu tarifa', 'Por show individual o compañía'],
    ],
  },
  speaker: {
    title: 'Tu perfil de Speaker está listo',
    tips: [
      ['Sube un clip presentando', 'Tu voz y presencia son tu portfolio'],
      ['Define tu formato', 'MC de bodas, galas, congresos...'],
      ['Añade tu tarifa', 'Por evento o por jornada'],
    ],
  },
  vestuario: {
    title: 'Tu perfil de Estilista está listo',
    tips: [
      ['Sube tu book', 'Looks y styling de trabajos reales'],
      ['Define tu especialidad', 'Novias, artistas, producciones...'],
      ['Añade tu tarifa', 'Por sesión o por proyecto'],
    ],
  },
  'disco-movil': {
    title: 'Tu perfil de Disco Móvil está listo',
    tips: [
      ['Sube fotos de tu montaje', 'Equipo de sonido y luces funcionando en un evento real'],
      ['Define qué incluye', 'Sonido, luces, humo, DJ, animación, karaoke...'],
      ['Añade tu tarifa', 'Precio por hora con el equipo incluido'],
    ],
  },
  'food-truck': {
    title: 'Tu perfil de Food Truck está listo',
    tips: [
      ['Sube fotos de tu food truck', 'El camión montado en un evento y tus platos'],
      ['Define tu cocina', 'Hamburguesas, tacos, pizza, café...'],
      ['Añade tu tarifa', 'Por evento o por comensal'],
    ],
  },
  'photo-booth': {
    title: 'Tu perfil de Photo Booth está listo',
    tips: [
      ['Sube fotos de tus cabinas', 'Clásica, 360, espejo glamour...'],
      ['Define tu servicio', 'Qué incluye: props, impresión, técnico'],
      ['Añade tu tarifa', 'Por evento o por horas'],
    ],
  },
  tecnico: {
    title: 'Tu perfil de Técnico está listo',
    tips: [
      ['Di qué equipo manejas', 'Mesa, P.A., luces: por marca y modelo'],
      ['Aclara si aportas material', 'Con equipo propio o solo mano de obra'],
      ['Añade tu tarifa', 'Por jornada, por montaje o por evento'],
    ],
  },
  alquiler: {
    title: 'Tu perfil de Alquiler está listo',
    tips: [
      ['Enseña tu material', 'Fotos reales del equipo, con marca y modelo'],
      ['Aclara qué incluye', 'Transporte, montaje, técnico o solo recogida'],
      ['Añade tus precios', 'Por día o por fin de semana, y la fianza'],
    ],
  },
  navidad: {
    title: 'Tu perfil de Especial Navidad está listo',
    tips: [
      ['Enseña tu personaje', 'Fotos con el vestuario completo: Rey Mago, Baltasar, Papá Noel, paje...'],
      ['Indica tu altura', 'Marca tu tramo de altura en tus etiquetas: quien contrata Reyes Magos la pide siempre'],
      ['Aclara qué incluyes', 'Vestuario, tiempo de actuación, regalos y desplazamiento'],
      ['Añade tus precios', 'Por actuación o por hora, y tus fechas libres de diciembre y enero'],
    ],
  },
  limpieza: {
    title: 'Tu perfil de Limpieza está listo',
    tips: [
      ['Enseña tu trabajo', 'Fotos de antes y después de un local o evento real'],
      ['Aclara qué incluyes', 'Personal, productos, material y recogida de residuos'],
      ['Añade tus precios', 'Por hora o por servicio, y desde cuántas horas trabajas'],
    ],
  },
  azafata: {
    title: 'Tu perfil de Azafata está listo',
    tips: [
      ['Añade tu foto', 'Una foto profesional de cuerpo entero o medio cuerpo'],
      ['Indica tus idiomas', 'Congresos y ferias piden idiomas casi siempre'],
      ['Añade tu tarifa', 'Por jornada o por evento'],
    ],
  },
  event_manager: {
    title: 'Tu perfil de Coordinador/a de eventos está listo',
    tips: [
      ['Añade tu foto', 'Sin foto no apareces en el directorio'],
      ['Cuenta qué eventos coordinas', 'Bodas, corporativos, festivales...'],
      ['Añade tu tarifa', 'Por evento o por jornada'],
    ],
  },
  local_eventos: {
    title: 'La ficha de tu local está lista',
    tips: [
      ['Sube fotos del espacio', 'Sala, barra y zona exterior si la hay'],
      ['Indica el aforo', 'Es lo primero que filtra quien organiza'],
      ['Añade tu precio', 'Por hora o por evento'],
    ],
  },
  empresario: {
    title: 'Panel de Empresario activado',
    tips: [
      ['Explora el directorio', 'Filtra profesionales por rol y ciudad'],
      ['Publica un Flash Job', 'Encuentra staff para esta noche'],
      ['Contacta directamente', 'Sin intermediarios'],
    ],
  },
};

interface Props {
  onClose: () => void;
  onNavigate: (view: string) => void;
  /** Vuelve de Stripe sin haber pagado. */
  pagoCancelado?: boolean;
}

const OnboardingWizard = ({ onClose, onNavigate, pagoCancelado = false }: Props) => {
  const { user, signOut } = useAuth();
  const profile = useProfile();
  // Pre-fill role from URL param if available
  const urlRole = new URLSearchParams(window.location.search).get('role') ?? '';
  const validRoles = [...ROLES.map(r => r.value), 'empresario'];
  const prefilledRole = validRoles.includes(urlRole) ? urlRole : (validRoles.includes(profile.role ?? '') ? profile.role ?? '' : '');
  const [step, setStep] = useState(0);
  // El aviso de cookies espera a que el alta termine, igual que en /auth: en el móvil
  // tapaba «Continuar» (28 dic 2026). Ver .aviso-cookies en index.css. Sin responder
  // no se carga nada opcional, así que retrasarlo no cambia el consentimiento.
  useEffect(() => {
    document.documentElement.dataset.asistente = 'abierto';
    return () => { delete document.documentElement.dataset.asistente; };
  }, []);
  const [selectedRole, setSelectedRole] = useState<string>(prefilledRole);
  const [saving, setSaving] = useState(false);

  // Quien ya tiene oficio guardado (lo eligió al registrarse) no lo vuelve a
  // elegir: empieza en foto y ciudad (auditoría 15 oct 2026). Se espera a que
  // el perfil termine de cargar porque al montar el rol aún es el de por
  // defecto. Solo el oficio GUARDADO cuenta: el de la URL todavía hay que
  // confirmarlo en el paso 0 para que se guarde. "Cambiar de oficio" vuelve
  // al paso 0 y desactiva el salto.
  const cambioManual = useRef(false);
  // El selector de fotos solo se abre solo si viene de pulsar "Continuar":
  // sin un toque del usuario el navegador lo bloquea y avisa por consola.
  const abrirSelectorRef = useRef(false);
  useEffect(() => {
    if (step !== 0 || profile.loading || cambioManual.current) return;
    if (!validRoles.includes(profile.role ?? '')) return;
    setSelectedRole(profile.role as string);
    setStep(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.loading, profile.role]);

  // Campos del formulario rápido. Foto, ciudad y tarifa son obligatorios
  // para continuar: dejarlos opcionales (incluso con inputs reales) seguía
  // produciendo perfiles vacíos en el directorio, así que "Guardar y
  // continuar" se bloquea hasta que los tres estén rellenos.
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [videoOk, setVideoOk] = useState(false);
  const [videoPct, setVideoPct] = useState<number | null>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    const motivo = await validarVideo(file);
    if (motivo) { logAsistente('video_error motivo=validacion'); toast.error(motivo); return; }
    setVideoPct(0);
    try {
      const ext = /\.(mov|webm)$/i.test(file.name) ? file.name.split('.').pop()!.toLowerCase() : 'mp4';
      const url = await subirConProgreso(`${user.id}/bio-video/${Date.now()}.${ext}`, file, setVideoPct);
      const ok = await profile.updateField({ bio_video_url: url } as any);
      if (ok) { setVideoOk(true); logAsistente('video_ok'); }
    } catch (err: any) { logAsistente('video_error motivo=subida'); toast.error(err.message); }
    setVideoPct(null);
  };
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  // Parte de la ciudad que dio al registrarse con correo (profiles.zone), para no
  // volver a pedirla ni bloquear el botón por ella (17 nov 2026).
  const ciudadGuardada = ciudadInicial(profile.zone, WIZARD_CITIES);
  const [city, setCity] = useState(ciudadGuardada.city);
  // 'Otra ciudad' abre un campo libre: la lista fija dejaba fuera a quien no
  // vive en una de las 19 ciudades listadas (p.ej. Benidorm) y ademas le
  // bloqueaba el boton de continuar. La BD normaliza el texto al guardarlo.
  const [customCity, setCustomCity] = useState(ciudadGuardada.customCity);
  const isOtherCity = city === 'Otra ciudad';
  const effectiveCity = isOtherCity ? customCity.trim() : city;
  // En el paso 0 solo se exige a quien ya tiene un oficio elegido.
  const ciudadObligatoria = !!selectedRole && selectedRole !== 'empresario';
  const [hourlyRate, setHourlyRate] = useState('');
  // DJ o disco móvil de Madrid o Barcelona: entra pagando y deja su teléfono (16 y 20 dic 2026).
  const [telefono, setTelefono] = useState(profile.phone ?? '');
  // Sale marcado Profesional: en las zonas de pago el primer mes es de prueba (29 dic 2026).
  const [planElegido, setPlanElegido] = useState<Plan>('starter');
  // null: aún no se sabe si ya tuvo un plan; no se promete la prueba hasta saberlo.
  const [yaTuvoPlan, setYaTuvoPlan] = useState<boolean | null>(null);
  // Con plan (o Profesional regalado) ya no se le vuelve a pedir.
  const conPlan = (!!profile.subscription_tier && profile.subscription_tier !== 'free')
    || (!!profile.redes_fundador_hasta && new Date(profile.redes_fundador_hasta) > new Date());
  const entraPagando = !conPlan && altaEntraPagando(selectedRole, effectiveCity);
  const conPrueba = entraPagando && !isNative && yaTuvoPlan === false && tocaPrueba([selectedRole], effectiveCity, false);
  useEffect(() => {
    if (!entraPagando || yaTuvoPlan !== null) return;
    leerMiSuscripcion().then(s => setYaTuvoPlan(!!s?.estado)).catch(() => {});
  }, [entraPagando, yaTuvoPlan]);
  // Embudo del alta de pago (el evento conserva el nombre de Madrid; `ciudad` las separa): cuántos llegan
  // al aviso, cuántos van al pago y, en Mi plan, cuántos vuelven pagados o cancelados.
  const vistoMadrid = useRef(false);
  const planesRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (entraPagando && !vistoMadrid.current) {
      vistoMadrid.current = true;
      track('plan_base_alta_madrid', { paso: 'visto', ciudad: zonaDePago(effectiveCity) ?? '' });
      // Los planes salen justo al elegir la ciudad: la pantalla baja sola hasta ellos.
      setTimeout(() => planesRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }), 300);
    }
  }, [entraPagando, effectiveCity]);
  // Bio obligatoria desde el alta (13 sep 2026): sin esto, 6 de los últimos
  // 10 perfiles publicados tenían bio vacía — la ficha se lee como anuncio
  // suelto ("INFO AL DM") en vez de perfil profesional curado. Mismo patrón
  // que foto/ciudad/tarifa: bloquea canContinue hasta un mínimo de 40 chars.
  const [bio, setBio] = useState(profile.bio ?? '');
  // Opcional, no bloquea canContinue — a diferencia de foto/ciudad/tarifa/bio,
  // un perfil sin Instagram sigue siendo publicable, solo pierde la señal de
  // confianza extra que ya usa el banner del dashboard (instagramOnlyMissing).
  // Parte de lo ya guardado: si vuelve al asistente tras irse sin foto, no ve el campo vacío.
  const [instagram, setInstagram] = useState(profile.instagram ?? '');
  const instagramNormalizado = normalizarInstagram(instagram);
  const instagramInvalido = instagram.trim() !== '' && !esUsuarioInstagram(instagramNormalizado);
  // Guardado al momento (17 nov 2026): Instagram y bio solo se guardaban al pulsar
  // "Guardar y continuar", que está bloqueado sin foto. De 38 altas con oficio y
  // sin foto, 0 tenían Instagram: quien lo escribía y se iba sin foto lo perdía
  // y no quedaba ninguna vía para escribirle. La ciudad, igual desde el 25 dic 2026:
  // dos DJs eligieron Madrid, se fueron al ver los planes y quedaron como "España".
  const instagramGuardado = useRef(profile.instagram ?? '');
  const bioGuardada = useRef((profile.bio ?? '').trim());
  const guardarInstagram = async () => {
    if (!instagramNormalizado || instagramInvalido || instagramNormalizado === instagramGuardado.current) return;
    if (!sanitizeInput(instagramNormalizado, 'default').clean) return;
    instagramGuardado.current = instagramNormalizado;
    setInstagram(instagramNormalizado);
    const ok = await profile.updateField({ instagram: instagramNormalizado });
    if (ok) logAsistente('instagram_ok');
    else instagramGuardado.current = '';
  };
  const ciudadEnBD = useRef(ciudadReal(profile.zone));
  const guardarCiudad = async (elegida: string) => {
    const c = ciudadReal(elegida);
    if (!c || c === ciudadEnBD.current) return;
    const antes = ciudadEnBD.current;
    ciudadEnBD.current = c;
    const ok = await profile.updateField({ zone: c });
    if (ok) logAsistente('ciudad_ok');
    else ciudadEnBD.current = antes;
  };
  const guardarBio = async () => {
    const texto = bio.trim();
    if (texto.length < 40 || texto === bioGuardada.current || tieneFraseGenerica(texto)) return;
    if (!sanitizeInput(texto, 'bio').clean) return;
    bioGuardada.current = texto;
    const ok = await profile.updateField({ bio: texto });
    if (ok) logAsistente('bio_ok');
    else bioGuardada.current = '';
  };
  // No todos los roles pueden fijar un precio de antemano (Wedding Planner,
  // Magos, artistas con caché por evento) — "a consultar" es una respuesta
  // válida, no un campo vacío por descuido.
  const [priceOnRequest, setPriceOnRequest] = useState(false);
  const tarifaAlta = !priceOnRequest && tarifaPasada(hourlyRate);
  const [savingQuick, setSavingQuick] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Medición (13 oct 2026, ver asistenteAlta.ts): un evento por paso visto y
  // otro cada vez que la app pasa a segundo plano con lo que le faltaba, así
  // se sabe dónde se queda quien no termina. El selector de fotos del móvil
  // también oculta la página: un "oculta" seguido de "foto_elegida" es eso.
  const abiertoEn = useRef(Date.now());
  const estadoRef = useRef({ paso: 0, rol: '', foto: false, ciudad: false, bio: 0 });
  estadoRef.current = { paso: step, rol: selectedRole, foto: !!photoUrl, ciudad: !!effectiveCity, bio: bio.trim().length };
  useEffect(() => {
    logAsistente(`paso=${step} rol=${selectedRole || 'ninguno'}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  useEffect(() => {
    let ocultas = 0;
    const onOculta = () => {
      if (document.visibilityState !== 'hidden' || ocultas >= 5) return;
      ocultas += 1;
      const seg = Math.round((Date.now() - abiertoEn.current) / 1000);
      logAsistente(`oculta ${resumenAsistente({ ...estadoRef.current, seg })}`);
    };
    document.addEventListener('visibilitychange', onOculta);
    return () => document.removeEventListener('visibilitychange', onOculta);
  }, []);

  // Si venía de una página que le mandó a completar el perfil (el Concurso DJ
  // guarda 'xpeak_volver_a'), al terminar vuelve allí en vez de a su ficha.
  const volverA = () => {
    try {
      const v = sessionStorage.getItem('xpeak_volver_a');
      sessionStorage.removeItem('xpeak_volver_a');
      return v && v.startsWith('/') && !v.startsWith('//') ? v : null;
    } catch { return null; }
  };

  /** Devuelve true si ha salido del panel hacia la página de la que venía. */
  const markDone = () => {
    logAsistente(`fin paso=${step} rol=${selectedRole || 'ninguno'}`);
    if (user) localStorage.setItem(`xpeak_onboarded_${user.id}`, '1');
    onClose();
    const destino = volverA();
    if (destino) { window.location.assign(destino); return true; }
    return false;
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    logAsistente(`foto_elegida tipo=${file.type || 'desconocido'} mb=${(file.size / 1048576).toFixed(1)}`);
    if (!file.type.startsWith('image/')) { logAsistente('foto_error motivo=tipo'); toast.error('Solo se permiten archivos de imagen.'); return; }
    if (file.size > MAX_RAW_IMAGE_MB * 1024 * 1024) { logAsistente('foto_error motivo=tamano'); toast.error(`Máximo ${MAX_RAW_IMAGE_MB}MB`); return; }
    setUploadingPhoto(true);
    const compressed = await compressImage(file);
    if (!esImagenAdmitida(compressed)) { logAsistente('foto_error motivo=heic'); toast.error(MENSAJE_HEIC); setUploadingPhoto(false); return; }
    const safeName = compressed.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${user.id}/photo-${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from('audio-sessions').upload(path, compressed);
    setUploadingPhoto(false);
    if (error) { logAsistente(`foto_error motivo=subida ${error.message}`); toast.error('Error al subir foto: ' + error.message); return; }
    const { data: urlData } = supabase.storage.from('audio-sessions').getPublicUrl(path);
    setPhotoUrl(urlData.publicUrl);
    // Guardar de inmediato, no esperar a handleQuickSave: si el usuario cierra
    // el wizard o no llega a pulsar el guardado conjunto, la foto queda subida
    // en Storage pero profiles.photo_url nunca se actualiza — caso real 16 sept,
    // perfil con foto en Storage pero photo_url null y updated_at sin tocar.
    const ok = await profile.updateField({ photo_url: urlData.publicUrl });
    logAsistente(ok ? 'foto_ok' : 'foto_error motivo=guardar');
    if (!ok) toast.error('La foto se subió pero no se pudo guardar en tu perfil. Inténtalo de nuevo.');
  };

  const handleQuickSave = async () => {
    // El bloqueo de teléfonos/contacto (sanitizeInput) solo se aplicaba en
    // ProfileView — este wizard escribía la bio directo a Supabase sin pasar
    // por él, así que un número de teléfono colado aquí durante el registro
    // nunca se filtraba (caso real: peluquero nuevo con el móvil en la bio).
    if (bio.trim()) {
      const { clean, reason } = sanitizeInput(bio.trim(), 'bio');
      if (!clean) { toast.error(reason); return; }
    }
    const cleanInstagram = esUsuarioInstagram(instagramNormalizado) ? instagramNormalizado : '';
    if (cleanInstagram) {
      const { clean, reason } = sanitizeInput(cleanInstagram, 'default');
      if (!clean) { toast.error(reason); return; }
    }
    setSavingQuick(true);
    const updates: Record<string, unknown> = {};
    if (photoUrl) updates.photo_url = photoUrl;
    if (effectiveCity) updates.zone = effectiveCity;
    if (entraPagando) updates.phone = telefono.replace(/[\s\-.()]/g, '');
    if (bio.trim()) updates.bio = bio.trim();
    if (cleanInstagram) updates.instagram = cleanInstagram;
    if (priceOnRequest) {
      updates.hourly_rate = null;
    } else {
      // Fuera de rango no se manda: la tarifa es opcional y no puede frenar el alta (31 dic 2026).
      const rate = tarifaParaGuardar(hourlyRate);
      if (rate !== null) updates.hourly_rate = rate;
      else if (tarifaPasada(hourlyRate)) logAsistente('tarifa_pasada');
    }
    if (Object.keys(updates).length > 0) {
      const ok = await profile.updateField(updates);
      // No dar por completado el onboarding si los datos no llegaron a guardarse:
      // markDone() escribe en localStorage y el wizard no vuelve a aparecer.
      if (!ok) { logAsistente('guardado_error'); setSavingQuick(false); return; }
    }
    setSavingQuick(false);
    // Madrid y Barcelona: tras guardar, directo al pago de Profesional.
    if (entraPagando && cobrosActivos()) {
      track('plan_base_alta_madrid', { paso: 'ir_a_pago', plan: planElegido, ciudad: zonaDePago(effectiveCity) ?? '' });
      // Sin marcarlo como hecho: si no paga, al volver sigue en esta pantalla (22 dic 2026).
      await iniciarPago(planElegido, 'mensual', conPrueba);
      return;
    }
    if (markDone()) return;
    onNavigate(selectedRole === 'empresario' ? 'empresario' : 'profile');
  };

  const handleRoleConfirm = async () => {
    if (!selectedRole) return;
    setSaving(true);
    const ok = await profile.updateField({ role: selectedRole });
    setSaving(false);
    // Si el guardado falla (perfil aún sin hidratar, RLS, red), NO avanzar:
    // updateField ya muestra el motivo, y seguir adelante marcaba el onboarding
    // como hecho dejando el rol en 'pending' para siempre, sin volver a
    // ofrecer el wizard para corregirlo.
    if (!ok) { logAsistente(`rol_error rol=${selectedRole}`); return; }
    abrirSelectorRef.current = true;
    setStep(1);
  };

  // Abre el selector de foto solo con llegar al step 1 (26 sep 2026): antes
  // "Añade tu foto" y "Guardar y continuar" eran dos botones sin relación
  // visible, y una parte de los registros se quedaba mirando el botón de
  // avanzar en gris ("Sube tu foto para continuar") sin pulsar el de arriba.
  // El timeout deja que termine la animación de entrada del step antes de
  // que el selector nativo del sistema tape el modal.
  useEffect(() => {
    if (step !== 1 || selectedRole === 'empresario' || photoUrl || !abrirSelectorRef.current) return;
    const timer = setTimeout(() => fileInputRef.current?.click(), 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, selectedRole]);

  // Refuerzo si cierra el selector sin elegir nada (26 sep 2026): el evento
  // 'cancel' del input no dispara handlePhotoUpload, así que sin esto el
  // usuario volvía al wizard exactamente donde estaba, sin ninguna pista de
  // por qué "Guardar y continuar" seguía bloqueado. 'cancel' lo soportan
  // Chrome/Safari/Firefox actuales; en el resto simplemente no se muestra el
  // aviso extra, pero el botón dorado resaltado y su texto siguen ahí.
  // Depende de `step`: el <input type="file"> vive dentro del bloque del
  // step 1 (no existe en el DOM en step 0), así que sin esta dependencia el
  // efecto se ejecutaba una sola vez al montar el wizard con
  // fileInputRef.current todavía en null y el listener nunca llegaba a
  // engancharse — verificado en vivo, el evento 'cancel' pasaba de largo.
  useEffect(() => {
    const input = fileInputRef.current;
    if (!input) return;
    const onCancel = () => {
      logAsistente('foto_cancelada');
      if (!photoUrl) toast.error('Necesitas una foto para aparecer en el directorio.');
    };
    input.addEventListener('cancel', onCancel);
    return () => input.removeEventListener('cancel', onCancel);
  }, [photoUrl, step]);

  // Empresario que además ofrece servicios (23 sep 2026, caso Vulcano Grill:
  // food truck registrado como organizador, con foto y bio completas pero
  // invisible — los perfiles de empresario no salen en el directorio). Si
  // marca un servicio, se le crea también el perfil profesional en la misma
  // cuenta y se le lleva a completarlo; el de organizador se queda.
  const [ofreceServicio, setOfreceServicio] = useState('');
  const [creandoServicio, setCreandoServicio] = useState(false);

  const goToProfile = async () => {
    if (selectedRole === 'empresario' && ofreceServicio && user) {
      setCreandoServicio(true);
      const { data: nuevo, error } = await supabase
        .from('profiles')
        .insert({
          user_id: user.id,
          display_name: profile.display_name || 'Mi perfil',
          role: ofreceServicio,
          zone: profile.zone || 'España',
          hourly_rate: 0,
          is_primary: false,
          category: 'professional',
          subscription_tier: profile.subscription_tier,
          validation_status: 'approved',
        } as any)
        .select('id')
        .single();
      setCreandoServicio(false);
      if (error || !nuevo) { toast.error('No se pudo crear tu perfil de servicios: ' + (error?.message ?? '')); return; }
      await profile.switchProfile((nuevo as { id: string }).id);
      toast.success('Completa tu perfil para aparecer en el directorio. Tu cuenta de organizador sigue en Ajustes → Mis perfiles.');
      if (markDone()) return;
      onNavigate('profile');
      return;
    }
    if (markDone()) return;
    onNavigate(selectedRole === 'empresario' ? 'empresario' : 'profile');
  };

  // Sin TIPS propio para un oficio, antes caía en TIPS['dj'] y una azafata o
  // un local veían "Tu perfil de DJ está listo" + "Sube tu mix" al acabar el
  // alta (29 sep 2026). Mejor un texto neutro que uno de otro oficio.
  const roleData = TIPS[selectedRole] ?? {
    title: 'Tu perfil está listo',
    tips: [
      ['Añade tu foto', 'Sin foto no apareces en el directorio'],
      ['Escribe tu bio', 'Cuenta qué haces y dónde has trabajado'],
      ['Añade tu tarifa', 'Por hora o por evento'],
    ] as [string, string][],
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-2xl overflow-hidden flex flex-col"
        style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 24px 64px rgba(0,0,0,0.3)', maxHeight: '90vh' }}
      >
        {/* Progress bar */}
        <div className="h-1 w-full flex-shrink-0" style={{ background: 'rgba(0,0,0,0.06)' }}>
          <motion.div className="h-full" animate={{ width: step === 0 ? '50%' : '100%' }}
            transition={{ duration: 0.4 }}
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)' }} />
        </div>

        {/* El botón principal vive en un footer fijo fuera del área con
            scroll: antes estaba al final de cada paso y en móvil, con
            formularios largos (foto+ciudad+tarifa), quedaba fuera de la
            pantalla — el usuario rellenaba todo y no lo encontraba sin hacer
            scroll extra dentro del propio modal. Así queda siempre a la vista. */}
        <div className="p-7 overflow-y-auto flex-1">
          <AnimatePresence mode="wait">

            {/* Step 0 — Elegir rol */}
            {step === 0 && (
              <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center mb-6">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)' }}>
                    <Sparkles size={26} style={{ color: '#D4AF37' }} />
                  </div>
                  <h2 className="text-xl font-black mb-1" style={{ fontFamily: 'Syne, sans-serif', color: '#111' }}>
                    ¡Bienvenido/a a XPEAK!
                  </h2>
                  <p className="text-sm" style={{ color: '#333' }}>
                    ¿Cuál es tu perfil?
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3 max-h-[42vh] overflow-y-auto pr-1">
                  {ROLES.map(({ value, label, desc, icon: Icon, color }) => {
                    const active = selectedRole === value;
                    return (
                      <button key={value} onClick={() => setSelectedRole(value)}
                        className="flex flex-col items-start gap-2 p-3 rounded-xl text-left transition-all"
                        style={{
                          background: active ? `${color}15` : 'rgba(0,0,0,0.02)',
                          border: `1.5px solid ${active ? color : 'rgba(0,0,0,0.07)'}`,
                          boxShadow: active ? `0 0 0 3px ${color}20` : 'none',
                        }}>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ background: active ? `${color}25` : 'rgba(0,0,0,0.05)' }}>
                          <Icon size={15} style={{ color: active ? color : '#333' }} />
                        </div>
                        <div>
                          <p className="text-xs font-black leading-tight" style={{ color: active ? '#111' : '#222' }}>{label}</p>
                          <p className="text-xs leading-tight mt-0.5" style={{ color: '#777' }}>{desc}</p>
                        </div>
                        {active && <CheckCircle size={12} style={{ color, alignSelf: 'flex-end', marginTop: -4 }} />}
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const { value, label, desc, icon: Icon, color } = EMPRESARIO_ROLE;
                  const active = selectedRole === value;
                  return (
                    <button onClick={() => setSelectedRole(value)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all mb-5"
                      style={{
                        background: active ? `${color}15` : 'rgba(0,0,0,0.02)',
                        border: `1.5px solid ${active ? color : 'rgba(0,0,0,0.07)'}`,
                        boxShadow: active ? `0 0 0 3px ${color}20` : 'none',
                      }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: active ? `${color}25` : 'rgba(0,0,0,0.05)' }}>
                        <Icon size={15} style={{ color: active ? color : '#333' }} />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-black leading-tight" style={{ color: active ? '#111' : '#222' }}>{label}</p>
                        <p className="text-xs leading-tight mt-0.5" style={{ color: '#777' }}>{desc}</p>
                      </div>
                      {active && <CheckCircle size={12} style={{ color }} />}
                    </button>
                  );
                })()}
              </motion.div>
            )}

            {/* Step 1 — Formulario rápido (foto/ciudad/tarifa) para roles de
                profesional; el empresario no tiene tarifa/hora así que
                mantiene los tips de texto originales. */}
            {step === 1 && selectedRole !== 'empresario' && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center mb-5">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
                    style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                    <CheckCircle size={22} style={{ color: '#22c55e' }} />
                  </div>
                  <h2 className="text-lg font-black mb-1" style={{ fontFamily: 'Syne, sans-serif', color: '#111' }}>
                    {entraPagando && cobrosActivos() ? 'Completa tu ficha' : roleData.title}
                  </h2>
                  {/* Que se paga se dice antes de rellenar nada (26 dic 2026): el texto
                      prometía «aparecer ya» a quien no iba a salir sin plan. */}
                  <p className="text-xs" style={{ color: '#333' }}>
                    {!cobrosActivos() || conPlan || (selectedRole !== 'dj' && selectedRole !== 'disco-movil') || (effectiveCity && !entraPagando)
                      ? 'Foto y ciudad para aparecer ya en el directorio. El resto puedes completarlo después.'
                      : entraPagando
                        ? `En ${zonaDePago(effectiveCity)} tu ficha se publica al activar un plan, desde 6,99 €/mes y sin permanencia.`
                        : 'En Madrid, Barcelona y Andalucía la ficha se publica al activar un plan, desde 6,99 €/mes y sin permanencia. En el resto de España se publica sin plan.'}
                  </p>
                  <button type="button" onClick={() => { cambioManual.current = true; setStep(0); }}
                    className="mt-1 min-h-[40px] px-2 text-xs font-semibold underline" style={{ color: '#8B6A00' }}>
                    ¿No es tu oficio? Cambiar
                  </button>
                </div>

                <div className="flex flex-col gap-3 mb-5">
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  {/* Instagram arriba y guardado al momento (17 nov 2026): ver
                      guardarInstagram. Acepta @usuario o el enlace pegado. */}
                  <div className="px-1">
                    <p className="text-xs font-bold mb-1.5" style={{ color: '#222' }}>Tu Instagram <span className="font-normal" style={{ color: '#888' }}>(opcional)</span></p>
                    <div className="relative">
                      <Instagram size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#888' }} />
                      <input
                        id="asistente-instagram"
                        type="text"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        onBlur={guardarInstagram}
                        placeholder="tu_usuario o enlace"
                        maxLength={120}
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className="w-full pl-9 pr-4 py-3 rounded-xl text-xs font-semibold outline-none"
                        style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.1)', color: '#111' }}
                      />
                    </div>
                    {instagramInvalido ? (
                      <p className="text-[0.75rem] mt-1 font-semibold" style={{ color: '#dc2626' }}>
                        Solo el usuario, sin espacios (por ejemplo tu_usuario), o pega el enlace de tu perfil
                      </p>
                    ) : (
                      <p className="text-xs mt-1" style={{ color: '#333' }}>Da confianza a quien te contrate</p>
                    )}
                  </div>

                  {/* Sin foto, este botón se distingue del resto de campos
                      (opcionales, estilo dorado tenue de abajo) porque es el
                      único paso que de verdad bloquea "Guardar y continuar"
                      (ver canContinue más abajo). Antes tenía el mismo estilo
                      sutil que Instagram/bio y el usuario no distinguía cuál
                      era obligatorio — se quedaba con el botón de avanzar en
                      gris sin entender por qué (26 sep 2026: 3 de los últimos
                      5 registros con 2 eventos de analítica en total, es
                      decir, cerraron el wizard sin llegar a pulsar aquí).
                      El pulso de sombra (26 sep 2026) sube y baja de
                      intensidad en bucle mientras falta la foto — refuerza el
                      "toca aquí" sin depender de que el usuario note un borde
                      estático. Se para en cuanto hay foto: animate={false}
                      con framer-motion no reinicia el bucle, solo congela el
                      último frame en el estado final (verde, foto subida). */}
                  <motion.button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploadingPhoto}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl"
                    animate={photoUrl
                      ? { boxShadow: '0 0 0 0 rgba(34,197,94,0)' }
                      : { boxShadow: ['0 0 0 2px rgba(212,175,55,0.15)', '0 0 22px 4px rgba(212,175,55,0.55)', '0 0 0 2px rgba(212,175,55,0.15)'] }}
                    transition={photoUrl ? { duration: 0.3 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    style={photoUrl
                      ? { background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.25)' }
                      : { background: 'rgba(212,175,55,0.1)', border: '1.5px solid #D4AF37' }}>
                    {photoUrl ? (
                      <img src={photoUrl} alt="Tu foto" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: '#D4AF37' }}>
                        <Upload size={16} style={{ color: '#000' }} />
                      </div>
                    )}
                    <div className="text-left">
                      <p className="text-xs font-bold" style={{ color: '#222' }}>
                        {uploadingPhoto ? 'Subiendo...' : photoUrl ? 'Foto subida ✓' : 'Toca aquí para añadir tu foto (obligatoria)'}
                      </p>
                      <p className="text-xs" style={{ color: '#333' }}>Sin foto no sales en el directorio</p>
                    </div>
                  </motion.button>

                  {ROLES_CON_VIDEO.includes(selectedRole) && (
                    <>
                      <input ref={videoInputRef} type="file" accept="video/mp4,video/quicktime,video/webm" className="hidden" onChange={handleVideoUpload} />
                      <button type="button" onClick={() => videoInputRef.current?.click()} disabled={videoPct !== null}
                        className="w-full px-4 py-3 rounded-xl text-left"
                        style={{ background: videoOk ? 'rgba(34,197,94,0.1)' : 'rgba(212,175,55,0.08)', border: `1.5px solid ${videoOk ? '#22c55e' : 'rgba(212,175,55,0.45)'}` }}>
                        <p className="text-sm font-black" style={{ color: '#111' }}>
                          {videoPct !== null ? `Subiendo vídeo… ${videoPct}%` : videoOk ? 'Vídeo subido ✓' : 'Sube un vídeo de tu show (opcional)'}
                        </p>
                        <p className="text-xs" style={{ color: '#333' }}>Lo eliges de tu móvil · máximo {MAX_VIDEO_S} s y {MAX_VIDEO_MB} MB. Puedes hacerlo luego.</p>
                      </button>
                    </>
                  )}

                  <div className="px-1">
                    <p className="text-xs font-bold mb-1.5" style={{ color: '#222' }}>Tu ciudad</p>
                    <NightlifeSelect
                      value={city}
                      onChange={c => { setCity(c); if (c !== 'Otra ciudad') void guardarCiudad(c); }}
                      options={WIZARD_CITIES.map(c => ({ value: c, label: c }))}
                      placeholder="Elige tu ciudad"
                    />
                    {isOtherCity && (
                      <input
                        type="text"
                        value={customCity}
                        onChange={e => setCustomCity(e.target.value)}
                        onBlur={() => void guardarCiudad(customCity)}
                        placeholder="Escribe tu ciudad"
                        maxLength={60}
                        className="w-full mt-2 px-3 py-2 rounded-lg text-[0.85rem]"
                        style={{ border: '1px solid rgba(10,9,8,0.15)', background: '#fff', color: '#222' }}
                      />
                    )}
                  </div>

                  {entraPagando && (
                    <div className="px-1" ref={planesRef}>
                      {pagoCancelado && (
                        <p role="status" className="text-xs font-bold mb-2" style={{ color: '#8B6A00' }}>No has completado el pago. No se te ha cobrado nada.</p>
                      )}
                      <p className="text-xs font-bold mb-1.5" style={{ color: '#222' }}>Elige tu plan <span className="font-normal" style={{ color: '#555' }}>(sin permanencia, IVA incluido)</span></p>
                      <p className="text-xs font-bold mb-2" style={{ color: '#065f46' }}>Con un solo evento de {NOCHE.total} € pagas el año entero, en cualquiera de los dos. Y te sobra.</p>
                      <div className="space-y-2">
                        {([['starter', '6,99'], ['business', '14,99']] as [Plan, string][]).map(([plan, precio]) => {
                          const activo = planElegido === plan;
                          const ventajas = listaVentajas(plan, oficiosDe([selectedRole]), { cobros: true }).slice(0, plan === 'starter' ? 5 : 6);
                          return (
                            <button key={plan} type="button" onClick={() => setPlanElegido(plan)} aria-pressed={activo}
                              className="w-full text-left rounded-xl p-3 transition-all"
                              style={{ background: activo ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.03)', border: activo ? '2px solid #B8941E' : '1px solid rgba(0,0,0,0.12)' }}>
                              <div className="flex items-baseline justify-between mb-1.5">
                                <span className="text-sm font-black" style={{ color: '#111' }}>{NOMBRE_PLAN[plan]}</span>
                                <span className="text-sm font-black" style={{ color: '#111' }}>{precio} €<span className="text-xs font-semibold" style={{ color: '#555' }}>/mes</span></span>
                              </div>
                              {conPrueba && (
                                <p className="mb-1.5 rounded-lg px-2 py-1 text-xs font-bold" style={{ background: '#D1FAE5', color: '#065f46' }}>
                                  Un mes de prueba. Hoy pagas 0 €; el {fechaPrimerCobro()} empieza la cuota de {precio} €/mes. Si cancelas antes, no se cobra nada.
                                </p>
                              )}
                              <ul className="space-y-1">
                                {ventajas.map(v => (
                                  <li key={v} className="flex gap-1.5 text-[0.75rem] leading-snug" style={{ color: '#222' }}>
                                    <CheckCircle size={13} className="flex-shrink-0 mt-0.5" style={{ color: '#16a34a' }} />{v}
                                  </li>
                                ))}
                              </ul>
                            </button>
                          );
                        })}
                      </div>
                      <a href="/precios" target="_blank" rel="noopener noreferrer" className="inline-block mt-1.5 text-xs font-bold underline" style={{ color: '#222' }}
                        onClick={() => track('plan_base_alta_ver_planes', { origen: 'madrid_alta' })}>
                        Ver todo lo que incluye cada plan, y el pago anual
                      </a>
                    </div>
                  )}

                  {entraPagando && (
                    <div className="px-1">
                      <p className="text-xs font-bold mb-1.5" style={{ color: '#222' }}>Tu teléfono</p>
                      <input
                        type="tel"
                        value={telefono}
                        onChange={e => setTelefono(e.target.value)}
                        placeholder="+34 600 000 000"
                        maxLength={20}
                        className="w-full px-3 py-3 rounded-xl text-xs font-semibold outline-none"
                        style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.1)', color: '#111' }}
                      />
                      <p className="text-[0.7rem] mt-1" style={{ color: '#555' }}>Solo lo vemos nosotros, para avisarte de trabajos. No se publica en tu perfil.</p>
                    </div>
                  )}

                  <div className="px-1">
                    <p className="text-xs font-bold mb-1.5" style={{ color: '#222' }}>{selectedRole === 'alquiler' ? 'Tu precio por día' : selectedRole === 'food-truck' ? 'Tu precio por evento (desde)' : 'Tu tarifa por hora'} <span className="font-normal" style={{ color: '#888' }}>(opcional)</span></p>
                    <div className="relative">
                      <Euro size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#888' }} />
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max={TARIFA_MAX}
                        aria-label="Tu tarifa"
                        aria-invalid={tarifaAlta}
                        disabled={priceOnRequest}
                        value={hourlyRate}
                        onChange={(e) => setHourlyRate(e.target.value)}
                        placeholder="Ej. 80"
                        className="w-full pl-9 pr-4 py-3 rounded-xl text-xs font-semibold outline-none disabled:opacity-40"
                        style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.1)', color: '#111' }}
                      />
                    </div>
                    {tarifaAlta && (
                      <p role="alert" className="text-[0.75rem] mt-1 font-semibold" style={{ color: '#dc2626' }}>
                        {AVISO_TARIFA} Puedes seguir: si no lo cambias, saldrá {profile.hourly_rate ? `«desde ${profile.hourly_rate} €/h»` : '«A consultar»'}.
                      </p>
                    )}
                    {/* La cuenta nace con 40 €/h si se entra con Google: que no se publique sin saberlo (1 ene 2027). */}
                    {!priceOnRequest && !hourlyRate && !!profile.hourly_rate && !['alquiler', 'food-truck'].includes(selectedRole) && (
                      <p className="text-xs mt-1" style={{ color: '#333' }}>Si lo dejas vacío, en tu ficha saldrá «desde {profile.hourly_rate} €/h».</p>
                    )}
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                      <input type="checkbox" checked={priceOnRequest}
                        onChange={(e) => setPriceOnRequest(e.target.checked)}
                        className="w-3.5 h-3.5 accent-current" style={{ accentColor: '#D4AF37' }} />
                      <span className="text-xs font-semibold" style={{ color: '#333' }}>
                        Mi precio varía según el evento: mostrar "A consultar"
                      </span>
                    </label>
                  </div>

                  <div className="px-1">
                    <p className="text-xs font-bold mb-1.5" style={{ color: '#222' }}>Cuéntanos sobre ti <span className="font-normal" style={{ color: '#888' }}>(opcional)</span></p>
                    <textarea
                      id="asistente-bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      onBlur={guardarBio}
                      placeholder="Tu experiencia, estilo y qué te hace diferente. Evita solo 'contáctame por DM': cuenta algo real de tu trabajo."
                      rows={3}
                      maxLength={600}
                      className="w-full px-3 py-2.5 rounded-xl text-xs outline-none resize-none"
                      style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.1)', color: '#111' }}
                    />
                    {/* Arranques de frase (16 oct 2026): de 13 altas del anuncio, 12
                        con foto y solo 5 con bio. Sigue siendo opcional; esto solo
                        quita el miedo al campo en blanco. Cada toque añade el inicio
                        y la persona lo termina. */}
                    {bio.trim().length < 40 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {[
                          effectiveCity ? `Trabajo en bodas, fiestas y eventos de ${effectiveCity}. ` : 'Trabajo en bodas, fiestas y eventos. ',
                          'Mi estilo: ',
                          'He trabajado en ',
                        ].map((inicio, i) => (
                          <button key={inicio} type="button"
                            onClick={() => {
                              logAsistente(`bio_arranque n=${i + 1}`);
                              setBio(prev => (prev.trim() ? prev.trimEnd() + ' ' : '') + inicio);
                              document.getElementById('asistente-bio')?.focus();
                            }}
                            className="px-2.5 py-1.5 rounded-full text-[0.75rem] font-semibold"
                            style={{ background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.35)', color: '#5c4a12' }}>
                            + {inicio.trim().replace(/[.:]$/, '').slice(0, 34)}
                          </button>
                        ))}
                      </div>
                    )}
                    {tieneFraseGenerica(bio) && (
                      <p className="text-[0.75rem] mt-1 font-semibold" style={{ color: '#dc2626' }}>
                        Evita frases tipo "info al DM" o "busco eventos": cuenta tu experiencia real
                      </p>
                    )}
                  </div>
                </div>

              </motion.div>
            )}

            {step === 1 && selectedRole === 'empresario' && (
              <motion.div key="s1-org" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center mb-5">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
                    style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                    <CheckCircle size={22} style={{ color: '#22c55e' }} />
                  </div>
                  <h2 className="text-lg font-black mb-1" style={{ fontFamily: 'Syne, sans-serif', color: '#111' }}>
                    {roleData.title}
                  </h2>
                  <p className="text-xs" style={{ color: '#333' }}>3 pasos para destacar desde el primer día</p>
                </div>

                <div className="flex flex-col gap-2 mb-5">
                  {roleData.tips.map(([title, desc], i) => (
                    <div key={title} className="flex items-center gap-3 px-4 py-3 rounded-xl"
                      style={{ background: 'rgba(212,175,55,0.05)', border: '1px solid rgba(212,175,55,0.12)' }}>
                      <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-black"
                        style={{ background: '#D4AF37', color: '#000' }}>{i + 1}</div>
                      <div>
                        <p className="text-xs font-bold" style={{ color: '#222' }}>{title}</p>
                        <p className="text-xs" style={{ color: '#333' }}>{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl px-4 py-3.5 mb-4" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)' }}>
                  <p className="text-xs font-black mb-1" style={{ color: '#111' }}>¿También ofreces servicios para eventos?</p>
                  <p className="text-xs mb-2.5" style={{ color: '#444' }}>
                    Food truck, catering, sala, música… Como organizador no apareces en el directorio. Si ofreces algo, crea también tu perfil profesional para que te encuentren.
                  </p>
                  <select
                    value={ofreceServicio}
                    onChange={e => setOfreceServicio(e.target.value)}
                    aria-label="Servicio que ofreces"
                    className="nightlife-input !py-2.5 text-sm w-full">
                    <option value="">No, solo busco profesionales</option>
                    {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer fijo con el botón principal — siempre visible, fuera del
            área con scroll (ver comentario junto al overflow-y-auto arriba). */}
        <div className="p-7 pt-4 flex-shrink-0" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
          {step === 0 && (
            <button onClick={handleRoleConfirm} disabled={!selectedRole || saving}
              className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all"
              style={{
                background: selectedRole ? 'linear-gradient(135deg,#D4AF37,#B8941E)' : 'rgba(0,0,0,0.08)',
                color: selectedRole ? '#000' : '#333',
                cursor: selectedRole ? 'pointer' : 'not-allowed',
              }}>
              {saving ? 'Guardando...' : 'Continuar'} <ArrowRight size={15} />
            </button>
          )}
          {step === 1 && selectedRole !== 'empresario' && (() => {
            // Solo foto y ciudad bloquean (26 sep 2026): son las dos cosas
            // que el directorio exige de verdad para mostrar el perfil (ver
            // DirectoryView.tsx .not('photo_url', 'is', null) y búsqueda por
            // zona). Tarifa/Instagram/bio pasan a opcionales aquí — medido en
            // los últimos 30 días, 27% de las altas se atascaba justo en la
            // tarifa y otro 15% en la bio de 40 caracteres, ya con foto y
            // ciudad puestas: perfiles que ya estaban comprometidos se
            // perdían por fricción en el tramo final. Bio sigue filtrando
            // frase genérica/teléfono si se escribe algo (no en blanco).
            const bioTooGeneric = bio.trim().length > 0 && tieneFraseGenerica(bio);
            const telefonoOk = !entraPagando || telefonoValido(telefono);
            const canContinue = !!photoUrl && !!effectiveCity && !bioTooGeneric && telefonoOk;
            const missingLabel = !photoUrl ? 'Sube tu foto para continuar'
              : !effectiveCity ? 'Elige tu ciudad para continuar'
              : !telefonoOk ? 'Escribe tu teléfono para continuar'
              : bioTooGeneric ? 'Cuenta tu experiencia real, no un anuncio genérico'
              : 'Guardar y continuar';
            return (
              <button onClick={handleQuickSave} disabled={savingQuick || uploadingPhoto || !canContinue}
                className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                style={{
                  background: canContinue ? 'linear-gradient(135deg,#D4AF37,#B8941E)' : 'rgba(0,0,0,0.15)',
                  color: canContinue ? '#000' : '#666',
                  cursor: canContinue ? 'pointer' : 'not-allowed',
                }}>
                {savingQuick ? 'Guardando...' : (canContinue && entraPagando && cobrosActivos() ? (conPrueba ? 'Guardar y empezar mi mes de prueba' : `Guardar y pagar ${NOMBRE_PLAN[planElegido]}`) : missingLabel)} <ChevronRight size={15} />
              </button>
            );
          })()}
          {step === 1 && selectedRole === 'empresario' && (
            <button onClick={goToProfile} disabled={creandoServicio}
              className="w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
              {creandoServicio ? 'Creando perfil...'
                : ofreceServicio ? 'Crear también mi perfil profesional'
                : 'Completar mi perfil'} <ChevronRight size={15} />
            </button>
          )}
          {/* Nota de plan (24 nov 2026): sin paso nuevo, el alta ya pierde gente en este
              tramo. Solo informa de con qué empieza y cuándo se empieza a pagar. */}
          {step === 1 && selectedRole !== 'empresario' && cobrosActivos() && (
            <p className="text-center text-xs leading-snug mt-2" style={{ color: '#4b5563' }}>
              {/* Solo DJs y discos móviles necesitan plan para contestar (31 dic 2026). */}
              {entraPagando ? `En ${zonaDePago(effectiveCity)}, DJs y discos móviles entran con un plan. Al guardar te llevamos al pago seguro de Stripe${conPrueba ? ' para poner tu tarjeta: hoy no se cobra nada' : ''}; cancelas cuando quieras.` : 'Empiezas con el nivel base: perfil y 6 fotos. No pagas nada ahora; ' + (selectedRole === 'dj' || selectedRole === 'disco-movil' ? 'para apuntarte a ofertas y contestar a clientes necesitas un plan (Profesional, desde 6,99 €/mes).' : 'contestas a clientes y te apuntas a ofertas sin plan.')}{' '}
              {esBlackFriday() && !isNative && <strong>Black Friday hasta el 30 nov: 35 % menos el primer año del plan anual.{' '}</strong>}
              {!entraPagando && (
                <a href="/precios" target="_blank" rel="noopener noreferrer" className="font-bold underline"
                  onClick={() => track('plan_base_alta_ver_planes')}>
                  Ver planes
                </a>
              )}
            </p>
          )}
          {/* Quien no quiere pagar no entra al panel, pero no se queda encerrado. */}
          {step === 1 && entraPagando && (
            <button type="button" onClick={() => { void signOut(); }}
              className="w-full mt-1 min-h-[44px] text-sm font-semibold" style={{ color: '#4b5563' }}>
              Ahora no, cerrar sesión
            </button>
          )}
          {/* Salida en todos los pasos (auditoría 15 oct 2026): el asistente
              tapa todo el panel y solo el paso final del organizador tenía
              "Lo haré después"; quien no quería subir foto ahora no podía ni
              mirar el panel. El aviso de perfil incompleto sigue ahí. */}
          {/* Sin salida para DJ y disco móvil de Madrid o Barcelona (16 dic 2026), ni para ningún
              profesional mientras no elija ciudad (25 dic 2026, Daniel: sí o sí). El organizador
              no la da aquí, y quien aún no tiene oficio puede salir. */}
          {!entraPagando && (selectedRole === 'empresario' || (step === 0 && !ciudadObligatoria) || !!ciudadReal(effectiveCity)) && (
            <button type="button" onClick={markDone}
              className="w-full mt-1 min-h-[44px] text-sm font-semibold"
              style={{ color: '#4b5563' }}>
              Lo haré después
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default OnboardingWizard;
