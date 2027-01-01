import { useState, useRef, useEffect } from 'react';
import TarjetaReferidos from '@/components/dashboard/TarjetaReferidos';
import { cobrosActivos } from '@/lib/pagos';
import { Trash2, Camera, Star, Radio, ChevronDown, X, Download, ShoppingBag, Plus, Package, Tag, Image as ImageIcon, Music, Shirt, Sparkles, Copy, Check, Share2 } from 'lucide-react';
import NightlifeSelect from '@/components/ui/NightlifeSelect';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import AudioUpload from '@/components/dashboard/AudioUpload';
import TrayectoriaEditor from '@/components/dashboard/TrayectoriaEditor';
import ProductionsUpload from '@/components/dashboard/ProductionsUpload';
import { compressImage, MAX_RAW_IMAGE_MB } from '@/lib/image';
import PortfolioUpload from '@/components/dashboard/PortfolioUpload';
import MisCondicionesSection from './profile/MisCondicionesSection';
import LocalEventosExtraFields from '@/components/dashboard/LocalEventosExtraFields';
import { sanitizeInput } from '@/lib/contentFilter';
import { AVISO_TARIFA, tarifaPasada } from '@/lib/tarifaHora';
import { extractTiktokHandle, facebookRuta } from '@/lib/social';
import { DJ_GENRES, ROLE_TAGS, ALQUILER_TAG_GROUPS } from '@/lib/constants';
import { computeProfileCompleteness } from '@/hooks/useProfileCompleteness';
import TarjetaHazDirecto from '@/components/directo/TarjetaHazDirecto';
import Ficha3dPropia from '@/components/dashboard/Ficha3dPropia';

const ProfileView = ({ onNavigate }: { onNavigate?: (view: string) => void } = {}) => {
  const { user } = useAuth();
  const profile = useProfile();
  const [deleting, setDeleting] = useState(false);
  const [deleteStep, setDeleteStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [localName, setLocalName] = useState<string | null>(null);
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [showMore, setShowMore] = useState(false); // "Más detalles (opcional)" plegado por defecto
  const [rider, setRider] = useState<string | null>(null);
  const [riderError, setRiderError] = useState<string | null>(null);
  const [bio, setBio] = useState<string | null>(null);
  const [instagram, setInstagram] = useState<string | null>(null);
  const [tiktok, setTiktok] = useState<string | null>(null);
  const [facebook, setFacebook] = useState<string | null>(null);
  const [googleReviewUrl, setGoogleReviewUrl] = useState<string | null>(null);
  const [hourlyRate, setHourlyRate] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [selectedLangs, setSelectedLangs] = useState<string[] | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[] | null>(null);
  const [roleOpen, setRoleOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [sideStats, setSideStats] = useState<{ bookings: number | null; messages: number | null }>({ bookings: null, messages: null });
  const [copied, setCopied] = useState(false);
  const [referralCopied, setReferralCopied] = useState(false);
  const [referralIsNew] = useState(() => !localStorage.getItem('xpeak_referral_seen'));
  const [rewardedReferrals, setRewardedReferrals] = useState<number | null>(null);
  const [offersClasses, setOffersClasses] = useState<boolean | null>(null);
  const [classStyles, setClassStyles] = useState<string[] | null>(null);
  const [rentalEquipment, setRentalEquipment] = useState<string[] | null>(null);
  const [customEquipment, setCustomEquipment] = useState('');
  const [classPrice, setClassPrice] = useState<string | null>(null);
  const [seekingPartner, setSeekingPartner] = useState<boolean | null>(null);
  const [danceLevel, setDanceLevel] = useState<string | null>(null);
  const [danceRole, setDanceRole] = useState<string | null>(null);
  const [venueCapacity, setVenueCapacity] = useState<number | null>(null);
  const [allowsOvernight, setAllowsOvernight] = useState<boolean | null>(null);
  const [pricePerHour, setPricePerHour] = useState<number | null>(null);
  const [pricePerEvent, setPricePerEvent] = useState<number | null>(null);
  const [distanceFromMadridKm, setDistanceFromMadridKm] = useState<number | null>(null);

  const rawPhoto = profile.photo_url;
  const photoUrl = rawPhoto && rawPhoto.trim().length > 5 && !rawPhoto.endsWith("''") ? rawPhoto : null;

  // Profile completeness — lógica compartida con el banner del dashboard
  // (useProfileCompleteness), ver comentario ahí sobre mantenerla en sync
  // con la copia server-side de profile-incomplete-reminder.
  const completenessSteps = computeProfileCompleteness(profile);

  // Cada paso pendiente de "Perfil completo" lleva al campo donde se resuelve
  // (7 dic 2026: en Clarity un DJ tocaba "Mix / Audio" y no pasaba nada).
  const irAPaso = (label: string) => {
    const destino: Record<string, string> = {
      'Bio': 'ps-bio', 'Ciudad': 'ps-ciudad', 'Instagram': 'ps-instagram',
      'Mix / Audio': 'ps-audio', 'Portfolio': 'ps-portfolio', 'Especialidad': profile.role === 'dj' ? 'ps-estilos' : 'ps-mas',
    };
    if (label === 'Especialidad') setShowMore(true);
    const id = destino[label];
    window.setTimeout(() => {
      if (!id) { window.scrollTo({ top: 0, behavior: 'smooth' }); photoRef.current?.click?.(); return; }
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, label === 'Especialidad' ? 60 : 0);
  };

  const EU_LANGS = ['Español','Inglés','Francés','Italiano','Alemán','Portugués','Neerlandés','Polaco','Catalán','Euskera','Gallego'];
  // Provincia → ciudades. Flujo de 2 pasos (más ordenado que una lista larga).
  // Incluye Galicia completa (A Coruña, Lugo, Ourense, Pontevedra).
  const PROVINCIAS: Record<string, string[]> = {
    'A Coruña': ['A Coruña','Santiago de Compostela','Ferrol','Narón','Oleiros','Carballo'],
    'Álava': ['Vitoria-Gasteiz'],
    'Albacete': ['Albacete','Hellín','Villarrobledo'],
    'Alicante': ['Alicante','Elche','Torrevieja','Orihuela','Benidorm','Denia','Calpe','Jávea'],
    'Almería': ['Almería','Roquetas de Mar','El Ejido'],
    'Asturias': ['Oviedo','Gijón','Avilés','Langreo'],
    'Ávila': ['Ávila'],
    'Badajoz': ['Badajoz','Mérida','Don Benito'],
    'Baleares': ['Palma de Mallorca','Ibiza','Manacor','Mahón','Formentera'],
    'Barcelona': ['Barcelona','Badalona','Hospitalet de Llobregat','Terrassa','Sabadell','Mataró','Sitges','Manresa','Vilanova i la Geltrú'],
    'Bizkaia': ['Bilbao','Barakaldo','Getxo'],
    'Burgos': ['Burgos','Miranda de Ebro'],
    'Cáceres': ['Cáceres','Plasencia'],
    'Cádiz': ['Cádiz','Jerez de la Frontera','Algeciras','San Fernando','El Puerto de Santa María'],
    'Cantabria': ['Santander','Torrelavega'],
    'Castellón': ['Castellón de la Plana','Vila-real','Benicàssim'],
    'Ciudad Real': ['Ciudad Real','Puertollano'],
    'Córdoba': ['Córdoba','Lucena'],
    'Cuenca': ['Cuenca'],
    'Gipuzkoa': ['San Sebastián','Irún'],
    'Girona': ['Girona','Figueres','Lloret de Mar','Blanes'],
    'Granada': ['Granada','Motril'],
    'Guadalajara': ['Guadalajara'],
    'Huelva': ['Huelva'],
    'Huesca': ['Huesca','Jaca'],
    'Jaén': ['Jaén','Linares','Úbeda'],
    'León': ['León','Ponferrada'],
    'Lleida': ['Lleida'],
    'Lugo': ['Lugo','Monforte de Lemos','Viveiro'],
    'Madrid': ['Madrid','Móstoles','Alcalá de Henares','Alcobendas','Fuenlabrada','Leganés','Getafe','Alcorcón','Pozuelo de Alarcón','Las Rozas','Majadahonda'],
    'Málaga': ['Málaga','Marbella','Fuengirola','Torremolinos','Benalmádena','Estepona','Mijas'],
    'Murcia': ['Murcia','Cartagena','Lorca','Molina de Segura'],
    'Navarra': ['Pamplona','Tudela'],
    'Ourense': ['Ourense','O Barco de Valdeorras','Verín'],
    'Palencia': ['Palencia'],
    'Las Palmas': ['Las Palmas de Gran Canaria','Telde','Maspalomas'],
    'Pontevedra': ['Vigo','Pontevedra','Vilagarcía de Arousa','Sanxenxo','Marín'],
    'La Rioja': ['Logroño','Calahorra'],
    'Salamanca': ['Salamanca'],
    'Santa Cruz de Tenerife': ['Santa Cruz de Tenerife','San Cristóbal de La Laguna','Adeje','Arona'],
    'Segovia': ['Segovia'],
    'Sevilla': ['Sevilla','Dos Hermanas','Alcalá de Guadaíra','Utrera'],
    'Soria': ['Soria'],
    'Tarragona': ['Tarragona','Reus','Salou','Cambrils'],
    'Teruel': ['Teruel'],
    'Toledo': ['Toledo','Talavera de la Reina'],
    'Valencia': ['Valencia','Gandia','Torrent','Paterna','Sagunto'],
    'Valladolid': ['Valladolid'],
    'Zamora': ['Zamora'],
    'Zaragoza': ['Zaragoza','Calatayud'],
  };
  const PROVINCE_LIST = Object.keys(PROVINCIAS).sort((a, b) => a.localeCompare(b, 'es'));
  // Provincia actual: derivada de la ciudad ya guardada (para editar) o del estado.
  const savedCity = (city || profile.zone?.replace(', España', '') || '').trim();
  const provinceOfSaved = PROVINCE_LIST.find(p => PROVINCIAS[p].includes(savedCity)) ?? '';

;

  const DANCE_CLASS_STYLES = ['Salsa','Bachata','Kizomba','Zouk','Merengue','Baile de boda / primer baile','Danza urbana'];

  const roleTagConfig = ROLE_TAGS[profile.role ?? ''];
  const [selectedGenres, setSelectedGenres] = useState<string[] | null>(null);
  const [genreOpen, setGenreOpen] = useState(false);
  const [customTag, setCustomTag] = useState('');
  const addCustomTag = () => {
    const t = customTag.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (t && !activeGenres.some((g: string) => g.toLowerCase() === t.toLowerCase())) setSelectedGenres([...activeGenres, t]);
    setCustomTag('');
  };
  const activeGenres = selectedGenres ?? profile.genres ?? [];
  const toggleGenre = (g: string) => {
    const next = activeGenres.includes(g) ? activeGenres.filter((x: string) => x !== g) : [...activeGenres, g];
    setSelectedGenres(next);
  };
  const activeLangs = selectedLangs ?? profile.languages ?? [];
  const toggleLang = (lang: string) => {
    const current = activeLangs;
    const next = current.includes(lang) ? current.filter(l => l !== lang) : [...current, lang];
    setSelectedLangs(next);
  };

  const ROLE_OPTIONS: { value: string; label: string }[] = [
    { value: 'dj',            label: 'DJ / Artista (pinchas o actúas tú)' },
    { value: 'staff',         label: 'Sala & Barra' },
    { value: 'azafata',       label: 'Azafata' },
    { value: 'event_manager', label: 'Coordinador/a de eventos' },
    { value: 'promotor',      label: 'Promotor' },
    { value: 'catering',      label: 'Catering / Cocina' },
    { value: 'food-truck',    label: 'Food Truck' },
    { value: 'disco-movil',   label: 'Disco Móvil' },
    { value: 'photo-booth',   label: 'Photo Booth' },
    { value: 'makeup',        label: 'Maquillaje' },
    { value: 'peluqueria',    label: 'Peluquería a Domicilio' },
    // La etiqueta debe ser la MISMA que la del directorio ("Media & Contenido"),
    // o el usuario no relaciona lo que marca aqui con donde acaba apareciendo.
    // Un DJ leia "Foto & Video" y lo marcaba pensando que subia fotos de sus
    // sesiones, no que se ofrecia como fotografo contratable (caso real:
    // Sairo, 7 sep 2026, aparecia en el directorio de Media siendo DJ).
    { value: 'media',         label: 'Media & Contenido (te contratan como fotógrafo/videógrafo)' },
    { value: 'empresario',    label: 'Empresario / Sala' },
    { value: 'bailarin',      label: 'Bailarín / Danza' },
    { value: 'mago',          label: 'Mago & Ilusionista' },
    { value: 'humorista',     label: 'Humorista & Monólogos' },
    { value: 'animador',      label: 'Payaso / Animador' },
    { value: 'speaker',       label: 'Speaker / Presentador' },
    { value: 'vestuario',     label: 'Estilista / Vestuario' },
    { value: 'design',        label: 'Diseño & Visuales' },
    { value: 'tecnico',       label: 'Técnico de Sonido y Montaje' },
    { value: 'alquiler',      label: 'Alquiler de Equipos (alquilas tu material)' },
    { value: 'limpieza',      label: 'Servicio de Limpieza' },
    { value: 'navidad',       label: 'Especial Navidad' },
  ];
  const activeRoles = (selectedRoles ?? (profile.roles?.length ? profile.roles : (profile.role ? [profile.role] : [])))
    .filter(r => r && r !== 'pending');
  // Anadir un oficio no es un ajuste menor: mete el perfil en otro directorio,
  // le hace competir con esos profesionales y le llegaran peticiones de un
  // servicio que quiza no ofrece. Antes se activaba con un clic silencioso, asi
  // que se pide confirmacion explicita. Quitar un oficio no pregunta: nadie
  // acaba en una categoria que no queria por desmarcar.
  const [roleToConfirm, setRoleToConfirm] = useState<string | null>(null);

  const applyRole = (r: string) => {
    let next: string[];
    if (activeRoles.includes(r)) {
      next = activeRoles.filter(x => x !== r);
    } else if (r === 'empresario') {
      // Empresario busca y contrata, no le contratan: no puede convivir con
      // oficios de profesional o aparecería como buscable en su propio
      // directorio (caso real: MAGIG DREAMS, 12 sep 2026, roles=['empresario',
      // 'mago','humorista'] salia listado en /magos siendo una empresa).
      next = [r];
    } else {
      next = [...activeRoles.filter(x => x !== 'empresario'), r];
    }
    if (next.length === 0) return;
    setSelectedRoles(next);
  };

  const toggleRole = (r: string) => {
    if (!activeRoles.includes(r)) { setRoleToConfirm(r); return; }
    applyRole(r);
  };
  useEffect(() => {
    if (!referralIsNew) return;
    const t = setTimeout(() => localStorage.setItem('xpeak_referral_seen', '1'), 4000);
    return () => clearTimeout(t);
  }, [referralIsNew]);

  useEffect(() => {
    if (!user) return;
    supabase.from('referrals' as any)
      .select('id', { count: 'exact', head: true })
      .eq('inviter_user_id', user.id)
      .eq('rewarded', true)
      .then(({ count }) => setRewardedReferrals(typeof count === 'number' ? count : null));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [bookingsRes, convsRes] = await Promise.all([
        // El empresario es `created_by`, nunca `professional_user_id`: contando
        // solo esa columna su tarjeta mostraba 0 bookings aunque hubiera
        // contratado decenas. Mismo criterio que SettingsView.
        // El .or() contaba DOS veces el autorregistro (mismo uuid en las dos
        // columnas); es_autorregistro=false lo deja fuera para todos los roles.
        supabase.from('flash_bookings' as any).select('id', { count: 'exact', head: true }).or(`professional_user_id.eq.${user.id},created_by.eq.${user.id}`).eq('es_autorregistro', false),
        supabase.from('conversations').select('id').or(`participant_a.eq.${user.id},participant_b.eq.${user.id}`).limit(50),
      ]);
      const convIds = ((convsRes.data ?? []) as { id: string }[]).map(c => c.id);
      let msgCount = 0;
      if (convIds.length > 0) {
        const { count } = await supabase.from('messages').select('id', { count: 'exact', head: true }).in('conversation_id', convIds).neq('sender_id', user.id);
        msgCount = count ?? 0;
      }
      setSideStats({ bookings: bookingsRes.count ?? 0, messages: msgCount });
    })();
  }, [user]);

  const photoRef = useRef<HTMLInputElement>(null);

  const displayName = localName ?? profile.display_name;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith('image/')) { toast.error('Solo se permiten archivos de imagen.'); return; }
    const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (/hei[cf]/i.test(file.type)) { toast.error('Esa foto está en formato HEIC. Elige otra en JPG o PNG, o en el iPhone usa Ajustes > Cámara > Formatos > Más compatible.'); return; }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) { toast.error('Formato no permitido. Usa JPG, PNG, WebP o GIF.'); return; }
    if (file.size > MAX_RAW_IMAGE_MB * 1024 * 1024) { toast.error(`Máximo ${MAX_RAW_IMAGE_MB}MB`); return; }

    const compressed = await compressImage(file);
    const safeName = compressed.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${user.id}/photo-${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from('audio-sessions').upload(path, compressed);
    if (error) { toast.error('Error al subir foto: ' + error.message); return; }
    const { data: urlData } = supabase.storage.from('audio-sessions').getPublicUrl(path);
    const newUrl = urlData.publicUrl;
    await profile.updateField({ photo_url: newUrl });
    toast.success('Foto de perfil actualizada.');
  };

  const handleSave = async (silent = false) => {
    if (!user || saving || profile.loading) return;
    // El campo Instagram admite "@usuario": se quita la @ inicial antes de filtrar
    // (la @ está bloqueada en cualquier otro texto).
    // Facebook se guarda solo si es un enlace o una página de Facebook válidos.
    // Con el guardado automático no se molesta mientras se escribe: se espera.
    const fbRuta = facebook !== null && facebook.trim() ? facebookRuta(facebook) : null;
    const fbMal = facebook !== null && !!facebook.trim() && !fbRuta;
    if (fbMal && !silent) { toast.error('Pega el enlace de tu página de Facebook (facebook.com/...) o solo su nombre.'); return; }
    // Tarifa por encima del tope: la BD rechazaría el guardado entero (31 dic 2026).
    const tarifaMal = hourlyRate !== null && tarifaPasada(hourlyRate);
    if (tarifaMal && !silent) { toast.error(AVISO_TARIFA); return; }
    // El equipo técnico lleva cifras (focales, resoluciones, vatios) y es más
    // largo: tiene su propio filtro, que solo bloquea un teléfono de verdad.
    if (rider) {
      const { clean, reason } = sanitizeInput(rider, 'equipo');
      if (!clean) { setRiderError(reason ?? 'Texto no permitido.'); setShowMore(true); toast.error(reason); return; }
    }
    setRiderError(null);
    const toCheck = [localName, bio, instagram?.replace(/^\s*@/, ''),
      tiktok ? extractTiktokHandle(tiktok) : null,
      fbRuta && !fbRuta.startsWith('profile.php') ? fbRuta : null].filter(Boolean) as string[];
    for (const val of toCheck) {
      const { clean, reason } = sanitizeInput(val);
      if (!clean) { toast.error(reason); return; }
    }
    const updates: Record<string, unknown> = {};
    if (localName !== null) updates.display_name = localName;
    if (city) updates.zone = city;
    if (hourlyRate !== null && !tarifaMal) updates.hourly_rate = parseInt(hourlyRate) || 0;
    if (rider !== null) updates.specialty = rider;
    if (bio !== null) updates.bio = bio;
    if (instagram !== null) updates.instagram = instagram.trim().replace(/^@/, '') || null;
    if (tiktok !== null) updates.tiktok = extractTiktokHandle(tiktok) || null;
    if (facebook !== null && !fbMal) updates.facebook = fbRuta;
    if (googleReviewUrl !== null) updates.google_review_url = googleReviewUrl.trim() || null;
    if (selectedLangs !== null) updates.languages = selectedLangs;
    if (selectedGenres !== null) updates.genres = selectedGenres;
    // `role` (el oficio principal: el que sale en la ficha, la tarjeta y el
    // SEO) NO puede salir de selectedRoles[0]: ese array esta ordenado por
    // orden de clic, asi que desmarcar y remarcar los oficios en otro orden
    // convertia a un DJ en fotografo sin que el tocara nada mas. Solo cambia
    // si el oficio principal actual deja de estar seleccionado, y entonces se
    // conserva el primero que siga activo.
    if (selectedRoles !== null) {
      updates.roles = selectedRoles;
      if (!selectedRoles.includes(profile.role)) updates.role = selectedRoles[0];
    }
    if (offersClasses !== null) updates.offers_classes = offersClasses;
    if (classStyles !== null) updates.class_styles = classStyles;
    if (rentalEquipment !== null) updates.rental_equipment = rentalEquipment;
    if (classPrice !== null) updates.class_price = classPrice.trim() === '' ? null : parseInt(classPrice) || 0;
    if (seekingPartner !== null) updates.seeking_dance_partner = seekingPartner;
    if (danceLevel !== null) updates.dance_level = danceLevel;
    if (danceRole !== null) updates.dance_role = danceRole;
    if (venueCapacity !== null) updates.venue_capacity = venueCapacity;
    if (allowsOvernight !== null) updates.allows_overnight = allowsOvernight;
    if (pricePerHour !== null) updates.price_per_hour = pricePerHour;
    if (pricePerEvent !== null) updates.price_per_event = pricePerEvent;
    if (distanceFromMadridKm !== null) updates.distance_from_madrid_km = distanceFromMadridKm;
    // is_flash_active is saved immediately on toggle — skip here
    if (Object.keys(updates).length > 0) {
      setSaving(true);
      const ok = await profile.updateField(updates);
      setSaving(false);
      if (!ok) return;
    }
    if (silent) setAutoSavedAt(Date.now()); else toast.success('Perfil guardado.');
  };

  // Guardado automático: quien edita y se va sin pulsar "Guardar" perdía los
  // cambios. Se guarda solo 1,2 s después de dejar de escribir. El botón sigue
  // ahí por si se prefiere pulsarlo.
  const [autoSavedAt, setAutoSavedAt] = useState<number | null>(null);
  const snapshot = JSON.stringify([localName, city, rider, bio, instagram, tiktok, facebook, googleReviewUrl, hourlyRate, selectedLangs, selectedRoles, selectedGenres, offersClasses, classStyles, rentalEquipment, classPrice, seekingPartner, danceLevel, danceRole, venueCapacity, allowsOvernight, pricePerHour, pricePerEvent, distanceFromMadridKm]);
  const lastSnapshot = useRef(snapshot);
  const saveRef = useRef(handleSave);
  saveRef.current = handleSave;
  useEffect(() => {
    if (profile.loading || snapshot === lastSnapshot.current) return;
    const t = setTimeout(async () => {
      lastSnapshot.current = snapshot;
      await saveRef.current(true);
    }, 1200);
    return () => clearTimeout(t);
  }, [snapshot, profile.loading]);

  const handleDeleteMedia = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      const { data: files } = await supabase.storage.from('audio-sessions').list(user.id);
      if (files && files.length > 0) {
        const paths = files.map(f => `${user.id}/${f.name}`);
        await supabase.storage.from('audio-sessions').remove(paths);
      }
      const { data: sessionFiles } = await supabase.storage.from('audio-sessions').list(user.id + '/sessions');
      if (sessionFiles && sessionFiles.length > 0) {
        const sPaths = sessionFiles.map(f => `${user.id}/sessions/${f.name}`);
        await supabase.storage.from('audio-sessions').remove(sPaths);
      }
      await profile.updateField({ photo_url: '' });
      toast.success('Contenido multimedia eliminado permanentemente.');
    } catch {
      toast.error('Error al eliminar contenido.');
    } finally {
      setDeleting(false);
    }
  };

  const initials = displayName ? displayName.charAt(0).toUpperCase() : 'X';

  // El equipo técnico es lo primero que un cliente mira en estos oficios: va
  // siempre visible, no dentro de "Añadir más detalles" (26 nov 2026: una
  // fotógrafa no encontraba dónde cambiar su equipo ni en móvil ni en PC).
  const equipoArriba = ['media', 'dj', 'rookie', 'disco-movil'].includes(profile.role);
  const equipoBloque = (
            <div className="mb-3">
              {(() => {
                const isMusical = profile.role === 'dj';
                const label = isMusical ? 'Rider Técnico' : profile.role === 'makeup' ? 'Marcas / Productos' : profile.role === 'peluqueria' ? 'Servicios / Técnicas' : profile.role === 'media' ? 'Equipo técnico' : profile.role === 'event_manager' ? 'Servicios de coordinación' : (profile.role === 'staff' || profile.role === 'camarero') ? 'Servicios y equipamiento' : 'Especialidad';
                const placeholder = isMusical
                  ? 'Ej: Pioneer CDJ-3000 + DJM-900NXS2. Mesa propia (si no hay Pioneer). 2 enchufes cerca de la cabina. Monitoreo lateral obligatorio.'
                  : profile.role === 'media' ? 'Ej: Sony A7 III + DJI Ronin SC. Entrego en 48h. Incluye edición y color grading.'
                  : profile.role === 'makeup' ? 'Ej: MAC, NARS, Charlotte Tilbury. Traigo maletín completo. Necesito mesa con espejo y luz natural.'
                  : profile.role === 'peluqueria' ? 'Ej: Peluquería a domicilio. Corte, color, peinados de novia y recogidos. Traigo todo el material necesario.'
                  : profile.role === 'event_manager' ? 'Ej: Coordinación integral de eventos. Gestión de artistas, catering, montaje y protocolo. Disponible en toda España.'
                  : (profile.role === 'staff' || profile.role === 'camarero')
                    ? 'Ej: Camarero de sala y barra. Coctelería básica. Traje propio. Inglés fluido. Experiencia en bodas de 200+ invitados.'
                  : profile.role === 'catering'
                    ? 'Ej: Catering para bodas y eventos de empresa. Menú cerrado o buffet. Opciones veganas y sin gluten. Personal de sala incluido.'
                  : profile.role === 'disco-movil'
                    ? 'Ej: Disco móvil con equipo propio de sonido y luces, DJ incluido. Montaje en 1 hora, solo necesitamos una toma de corriente. Bodas, comuniones y fiestas de pueblo.'
                  : profile.role === 'food-truck'
                    ? 'Ej: Food truck de hamburguesas gourmet. Servimos hasta 200 comensales. Generador propio, solo necesitamos acceso para el camión y 4x3 m de espacio.'
                  : 'Describe tu especialidad y requisitos...';
                const PRESETS: Record<string, string[]> = {
                  dj:     ['CDJ-3000 + DJM-900NXS2', 'Mesa propia', '2 enchufes', 'Monitor lateral', 'Rider estándar Pioneer', 'Necesita backline', 'Acepta Serato', 'Acepta Traktor'],
                  rookie: ['CDJ-3000 + DJM-900NXS2', 'Mesa propia', '2 enchufes', 'Monitor lateral', 'Controlador propio'],
                  makeup: ['Traigo maletín', 'Necesita espejo con luz', 'Solo marcas premium', 'Acepta prueba previa', 'Trabaja en equipo'],
                  peluqueria: ['Peluquería a domicilio', 'Peinado de novia', 'Traigo todo el material', 'Acepta prueba previa', 'Corte y color'],
                  media:  ['Cámara Sony A7', 'Drone DJI', 'Entrega 48h', 'Incluye edición', 'Raw disponible', 'Drone incluido'],
                  // 'camarero' es el rol legacy equivalente a staff: sin esta
                  // entrada, esos perfiles no veian ningun chip ni ejemplo y
                  // rellenaban el campo con texto libre de motivacion.
                  staff:         ['Traje propio', 'Acreditación de sala', 'Idiomas: EN/FR', 'Experiencia VIP', 'Uniforme de sala'],
                  camarero:      ['Traje propio', 'Acreditación de sala', 'Idiomas: EN/FR', 'Experiencia VIP', 'Uniforme de sala', 'Coctelería'],
                  catering:      ['Menú cerrado', 'Buffet', 'Cocina en directo', 'Opciones veganas', 'Personal incluido'],
                  'disco-movil': ['Equipo propio completo', 'Luces incluidas', 'DJ incluido', 'Microfonía inalámbrica', 'Necesita toma de corriente', 'Montaje en 1 hora', 'Hasta 200 invitados', 'Más de 300 invitados'],
                  'food-truck':  ['Hamburguesas', 'Pizza', 'Cocina mexicana', 'Cocina asiática', 'Cocina italiana', 'Brasas y BBQ', 'Postres y helados', 'Bebidas y cócteles', 'Vegano', 'Sin gluten', 'Halal', 'Generador propio', 'Necesita toma de corriente', 'Hasta 100 comensales', 'Más de 200 comensales', 'Registro sanitario al día'],
                  event_manager: ['Coordinación integral', 'Presupuesto detallado', 'Gestión de proveedores', 'On-site el día del evento', 'Experiencia en bodas', 'Experiencia en festivales'],
                };
                const presets = PRESETS[profile.role ?? ''] ?? [];
                const currentRider = rider ?? profile.specialty ?? '';
                const addPreset = (chip: string) => {
                  const cur = rider ?? profile.specialty ?? '';
                  const sep = cur.trim() ? '. ' : '';
                  setRider(cur.trim() + sep + chip);
                };
                return (
                  <>
                    <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">{label}</label>
                    <p className="text-xs text-muted-foreground mt-0.5 mb-2">
                      {profile.role === 'empresario'
                        ? 'Describe tu tipo de sala, aforo y eventos que organizas. Ayuda a los profesionales a entender tu negocio.'
                        : 'Los empresarios y técnicos de sonido verán esto. Sé específico: ahorra emails.'}
                    </p>
                    {presets.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {presets.map(chip => (
                          <button key={chip} type="button" onClick={() => addPreset(chip)}
                            className="text-xs font-bold px-2 py-1 rounded-lg transition-all hover:scale-105"
                            style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)', color: 'rgba(212,175,55,0.7)' }}>
                            + {chip}
                          </button>
                        ))}
                      </div>
                    )}
                    <textarea
                      rows={3}
                      value={currentRider}
                      onChange={e => { setRider(e.target.value); setRiderError(null); }}
                      placeholder={placeholder}
                      maxLength={1000}
                      aria-invalid={!!riderError}
                      className="nightlife-input mt-1 text-base sm:text-sm resize-y w-full"
                    />
                    {riderError && <p className="text-xs font-bold mt-1" style={{ color: '#B91C1C' }} role="alert">{riderError}</p>}
                  </>
                );
              })()}
            </div>
  );

  // Los estilos de un DJ salen en su tarjeta y son el filtro del directorio: a la vista, no
  // dentro de "Añadir más detalles" (30 dic 2026: 6 de los 10 DJs de Barcelona no los tenían).
  const generosArriba = profile.role === 'dj';
  // Lo único que le queda a un DJ en el plegable es el equipo que alquila.
  const hayMasDetalles = !generosArriba || activeRoles.includes('alquiler');
  const generosBloque = roleTagConfig && (
                <div className="mb-3" id="ps-estilos">
                  <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">{roleTagConfig.label}</label>

                  {/* Selected chips */}
                  {activeGenres.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2 mb-2">
                      {activeGenres.map(g => (
                        <span key={g} className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg"
                          style={{ background: 'rgba(226,190,80,0.12)', border: '1px solid rgba(226,190,80,0.35)', color: '#E2BE50' }}>
                          {g}
                          <button type="button" onClick={() => toggleGenre(g)} className="ml-0.5 opacity-60 hover:opacity-100 transition-opacity">
                            <X size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Dropdown trigger */}
                  <button
                    type="button"
                    onClick={() => setGenreOpen(v => !v)}
                    className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm transition-all"
                    style={{
                      background: 'rgba(0,0,0,0.03)',
                      border: '1px solid rgba(0,0,0,0.08)',
                      color: '#222',
                    }}
                  >
                    <span>{activeGenres.length > 0 ? `${activeGenres.length} seleccionado${activeGenres.length > 1 ? 's' : ''}` : 'Seleccionar...'}</span>
                    <ChevronDown size={14} className="transition-transform duration-200" style={{ transform: genreOpen ? 'rotate(180deg)' : 'none' }} />
                  </button>

                  {/* Dropdown panel */}
                  {genreOpen && (() => {
                    const isDJ = profile.role === 'dj';
                    const DJ_GROUPS: { label: string; items: string[] }[] = [
                      { label: 'House', items: ['Tech House','Deep House','House','Afro House','Organic House','Funky House','Tribal House','Progressive House','Latin House'] },
                      { label: 'Techno', items: ['Techno','Melodic Techno','Minimal','Hard Techno','Industrial','Dub Techno'] },
                      { label: 'Flamenco & Fusión', items: ['Techno Flamenco','Flamenco House'] },
                      { label: 'Trance & Psy', items: ['Trance','Progressive Trance','Psytrance'] },
                      { label: 'Bass Music', items: ['Drum & Bass','Dubstep','Jungle','UK Garage','Breakbeat'] },
                      { label: 'Urban & Latino', items: ['Reggaetón','Dembow','Moombahton','Dancehall','R&B','Hip Hop','Trap','Afrobeats','Amapiano'] },
                      { label: 'Comercial & Fiesta', items: ['Todo tipo de música','Comercial','Top 40','Hits actuales','Remember','Pop Rock','Pachanga'] },
                      { label: 'Disco & Funk', items: ['Disco','Nu-Disco','Funk','Electro','Synthwave'] },
                      { label: 'Chill & Ambiental', items: ['Ambient','Downtempo','Chillout'] },
                      { label: 'Hard & Rave', items: ['Hardstyle','Hardcore','EDM'] },
                    ];
                    const availableTags = new Set(roleTagConfig.tags);
                    const groups = isDJ ? DJ_GROUPS.map(g => ({ ...g, items: g.items.filter(i => availableTags.has(i)) })).filter(g => g.items.length > 0) : null;
                    return (
                    <div className="mt-1 rounded-xl overflow-hidden animate-[fadeIn_0.15s_ease]"
                      style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
                      <div className="p-3 max-h-64 overflow-y-auto space-y-3"
                        style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(212,175,55,0.3) transparent' }}>
                        {groups ? groups.map(group => (
                          <div key={group.label}>
                            <p className="text-[0.75rem] font-black uppercase tracking-widest mb-1.5" style={{ color: 'rgba(212,175,55,0.45)' }}>{group.label}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {group.items.map(g => (
                                <button key={g} type="button" onClick={() => toggleGenre(g)}
                                  className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-all hover:scale-105"
                                  style={{
                                    background: activeGenres.includes(g) ? 'rgba(212,175,55,0.15)' : 'rgba(0,0,0,0.04)',
                                    border: `1px solid ${activeGenres.includes(g) ? 'rgba(212,175,55,0.5)' : 'rgba(0,0,0,0.08)'}`,
                                    color: activeGenres.includes(g) ? '#8A6D0F' : '#333',
                                  }}>
                                  {g}
                                </button>
                              ))}
                            </div>
                          </div>
                        )) : roleTagConfig.tags.map(g => (
                          <button key={g} type="button" onClick={() => toggleGenre(g)}
                            className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-all hover:scale-105"
                            style={{
                              background: activeGenres.includes(g) ? 'rgba(226,190,80,0.15)' : 'rgba(0,0,0,0.05)',
                              border: `1px solid ${activeGenres.includes(g) ? 'rgba(226,190,80,0.4)' : 'rgba(0,0,0,0.06)'}`,
                              color: activeGenres.includes(g) ? '#E2BE50' : '#333',
                            }}>
                            {g}
                          </button>
                        ))}
                      </div>
                      {/* Hueco libre: lo que no esté en la lista lo escribe el propio profesional. */}
                      <div className="flex items-center gap-2 px-3 py-2" style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                        <input
                          type="text"
                          value={customTag}
                          onChange={e => setCustomTag(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomTag(); } }}
                          maxLength={40}
                          placeholder="¿Algo que no está en la lista? Escríbelo"
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-base sm:text-xs"
                          style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)', color: '#222' }}
                        />
                        <button type="button" onClick={addCustomTag} disabled={!customTag.trim()}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all disabled:opacity-40"
                          style={{ background: 'rgba(212,175,55,0.1)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.2)' }}>
                          Añadir
                        </button>
                      </div>
                      <div className="flex items-center justify-between px-3 py-2" style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                        <span className="text-xs text-muted-foreground">{activeGenres.length} seleccionados</span>
                        <button type="button" onClick={() => setGenreOpen(false)}
                          className="text-xs font-bold px-3 py-1 rounded-lg transition-all"
                          style={{ background: 'rgba(212,175,55,0.1)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.2)' }}>
                          Cerrar
                        </button>
                      </div>
                    </div>
                    );
                  })()}
                </div>
  );

  return (
    <div className="animate-[fadeIn_0.4s_ease]">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Mi <span className="text-gradient">Perfil</span></h2>
          <p className="text-base text-muted-foreground">
            {profile.role === 'empresario' ? 'Gestiona tu información de empresa.' : 'Así te ven los empresarios.'}
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto flex-shrink-0">
          <button onClick={() => handleSave()} disabled={saving || profile.loading}
            className="px-4 py-2 rounded-lg font-bold text-sm flex-1 sm:flex-none disabled:opacity-60"
            style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            {profile.loading ? 'Cargando...' : (saving ? 'Guardando...' : 'Guardar')}
          </button>
          {autoSavedAt && !saving && <span className="self-center text-xs font-bold" style={{ color: '#059669' }} role="status">Guardado</span>}
        </div>
      </div>
      <TarjetaHazDirecto role={profile.role} enDirecto={profile.is_live} onIr={() => onNavigate?.('directo')} />
      {/* Ficha 3D: interruptor visible arriba del todo (solo DJ con ficha o Premium) */}
      <Ficha3dPropia />

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
        <div className="flex flex-col gap-4">
          <div className="glass-panel p-5 text-center">
            <div className="relative cursor-pointer group mx-auto w-20 h-20 mb-3" onClick={() => photoRef.current?.click()}>
              <div className="w-20 h-20 rounded-lg overflow-hidden flex items-center justify-center text-2xl font-bold"
                style={{ background: photoUrl ? undefined : 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                {photoUrl
                  ? <img src={photoUrl} alt="Foto" className="w-full h-full object-cover" crossOrigin="anonymous" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  : initials}
              </div>
              <div className="absolute inset-0 rounded-lg flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera size={20} className="text-white" />
              </div>
            </div>
            <input ref={photoRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />

            <button type="button" className="font-bold text-base hover:underline cursor-pointer"
              title="Cambiar el nombre"
              onClick={() => {
                document.getElementById('ps-nombre')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                window.setTimeout(() => document.getElementById('ps-nombre-input')?.focus({ preventScroll: true }), 350);
              }}>{displayName || 'Sin nombre'}</button>
            <p className="text-xs text-muted-foreground mt-2 mb-1">Sin valoraciones aún</p>
          </div>
          {/* — Completitud del perfil — */}
          {completenessSteps.percent < 100 && (
            <div className="glass-panel p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[0.75rem] font-bold uppercase tracking-widest" style={{ color: 'rgba(212,175,55,0.7)' }}>Perfil completo</span>
                <span className="text-sm font-black" style={{ color: completenessSteps.percent >= 80 ? '#22c55e' : completenessSteps.percent >= 50 ? '#D4AF37' : '#ff5f56' }}>
                  {completenessSteps.percent}%
                </span>
              </div>
              {(() => {
                const faltaBloqueante = completenessSteps.steps.some(s => s.bloqueante && !s.done);
                if (faltaBloqueante && profile.role !== 'empresario') {
                  return (
                    <p className="text-[0.75rem] font-bold mb-3" style={{ color: '#dc2626' }}>
                      Con esto sin rellenar, tu perfil no aparece en el directorio. No es una mejora, es lo mínimo para que te encuentren.
                    </p>
                  );
                }
                return (
                  <p className="text-[0.75rem] text-muted-foreground mb-3">
                    {profile.role === 'empresario'
                      ? 'Un perfil completo da confianza a los profesionales que reciben tus solicitudes: foto, bio y ciudad ayudan a que te respondan.'
                      : 'Los perfiles más completos aparecen antes en el directorio: bio y portfolio suman posición real.'}
                  </p>
                );
              })()}
              <div className="w-full h-1.5 rounded-full mb-3" style={{ background: 'rgba(0,0,0,0.05)' }}>
                <div className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${completenessSteps.percent}%`,
                    background: completenessSteps.percent >= 80 ? '#22c55e' : completenessSteps.percent >= 50 ? 'linear-gradient(90deg,#D4AF37,#B8941E)' : '#ff5f56',
                  }} />
              </div>
              <div className="flex flex-col gap-1.5">
                {completenessSteps.steps.filter(s => !s.done).slice(0, 3).map(s => (
                  <button key={s.label} type="button" onClick={() => irAPaso(s.label)}
                    className="flex items-start gap-2 text-left w-full rounded-md -mx-1 px-1 py-0.5 hover:bg-black/5 cursor-pointer"
                    aria-label={`${s.label}: ir a completarlo`}>
                    <div className="w-3.5 h-3.5 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center"
                      style={s.bloqueante
                        ? { background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.35)' }
                        : { background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.09)' }}>
                      <div className="w-1 h-1 rounded-full" style={{ background: s.bloqueante ? '#dc2626' : 'rgba(0,0,0,0.1)' }} />
                    </div>
                    <div>
                      <p className="text-[0.75rem] font-bold leading-tight" style={s.bloqueante ? { color: '#dc2626' } : undefined}>{s.label}</p>
                      <p className="text-[0.75rem] text-muted-foreground leading-tight">{s.hint}</p>
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-[0.75rem] font-bold mt-3 pt-2.5" style={{ color: '#8A6D0F', borderTop: '1px solid rgba(212,175,55,0.15)' }}>
                {profile.role === 'empresario'
                  ? 'Un perfil completo consigue más respuestas de profesionales'
                  : 'Los perfiles completos salen primero en el directorio'}
              </p>
            </div>
          )}

          <div className="glass-panel p-4">
            {([
              ['Bookings', sideStats.bookings === null ? '—' : String(sideStats.bookings)],
              // `score` no existe en el perfil cargado: esto renderizaba siempre
              // un "0" con aspecto de dato real. Sin tracking de visitas, guion.
              ['Visitas perfil', '—'],
              ['Mensajes recibidos', sideStats.messages === null ? '—' : String(sideStats.messages)],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="flex justify-between py-1.5 text-sm" style={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                <span className="text-muted-foreground">{k}</span>
                <span className="font-semibold" style={{ color: v === '0' || v === '—' ? '#333' : 'inherit' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* — Compartir perfil — (el empresario no tiene enlace público) */}
          {user && profile.role !== 'empresario' && (
            <div className="glass-panel p-4">
              <div className="flex items-center gap-2 mb-3">
                <Share2 size={13} style={{ color: '#8A6D0F' }} />
                <span className="text-[0.75rem] font-bold uppercase tracking-widest" style={{ color: 'rgba(212,175,55,0.7)' }}>Comparte tu perfil</span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 px-3 py-2 rounded-lg text-[0.75rem] font-mono truncate"
                  style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', color: '#3d3d4e' }}>
                  xpeak.es/p/{user.id.slice(0, 8)}…
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const url = `https://xpeak.es/p/${user.id}`;
                    await navigator.clipboard.writeText(url);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="px-3 py-2 rounded-lg flex items-center gap-1.5 text-[0.75rem] font-bold flex-shrink-0 transition-all"
                  style={{
                    background: copied ? 'rgba(34,197,94,0.12)' : 'rgba(212,175,55,0.08)',
                    border: `1px solid ${copied ? 'rgba(34,197,94,0.3)' : 'rgba(212,175,55,0.2)'}`,
                    color: copied ? '#22c55e' : '#D4AF37',
                  }}>
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
              <div className="flex gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Mi perfil en XPEAK: https://xpeak.es/p/${user.id}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[0.75rem] font-bold transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(37,211,102,0.08)', border: '1px solid rgba(37,211,102,0.2)', color: '#25D366' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const url = `https://xpeak.es/p/${user.id}`;
                    if (navigator.share) {
                      navigator.share({ title: `${displayName || 'Mi perfil'} en XPEAK`, url });
                    } else {
                      navigator.clipboard.writeText(url).then(() => {
                        toast.success('Enlace copiado al portapapeles');
                      }).catch(() => {
                        toast.info(url);
                      });
                    }
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[0.75rem] font-bold transition-all hover:scale-[1.02]"
                  style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.25)', color: '#8A6D0F' }}>
                  <Copy size={13} />
                  Copiar enlace
                </button>
              </div>
            </div>
          )}

          {/* — Invita y paga menos (con cobros) — */}
          {user && profile.role !== 'empresario' && cobrosActivos() && (
            <TarjetaReferidos suscrito={profile.subscription_tier === 'starter' || profile.subscription_tier === 'business'} />
          )}
          {/* — Invita y gana prioridad (sin cobros: sistema antiguo hasta el lanzamiento) — */}
          {user && profile.role !== 'empresario' && !cobrosActivos() && (
            <div className="glass-panel p-4" style={referralIsNew ? { border: '1px solid rgba(37,99,235,0.35)', boxShadow: '0 0 0 1px rgba(37,99,235,0.08)' } : undefined}>
              <div className="flex items-center gap-2 mb-1">
                <Star size={13} style={{ color: '#2563eb' }} />
                <span className="text-[0.75rem] font-bold uppercase tracking-widest" style={{ color: '#2563eb' }}>Invita y gana prioridad</span>
                {referralIsNew && (
                  <span className="px-1.5 py-0.5 rounded-full text-[0.75rem] font-black uppercase" style={{ background: '#2563eb', color: '#fff' }}>
                    Nuevo
                  </span>
                )}
                {/* Solo se muestra con datos reales (>0) — con 0 invitados
                    completados, mostrar "0" desanimaría en vez de animar. */}
                {!!rewardedReferrals && rewardedReferrals > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 rounded-full text-[0.75rem] font-black" style={{ background: 'rgba(34,197,94,0.12)', color: '#22c55e' }}>
                    {rewardedReferrals} {rewardedReferrals === 1 ? 'invitado' : 'invitados'}
                  </span>
                )}
              </div>
              <p className="text-[0.75rem] mb-3" style={{ color: '#3d3d4e' }}>
                Cada profesional que invites y complete su perfil te da <strong style={{ color: 'inherit' }}>+6 meses</strong> de badge azul de prioridad: apareces antes en el directorio.
              </p>
              <div className="flex items-center gap-2">
                <div className="flex-1 px-3 py-2 rounded-lg text-[0.75rem] font-mono truncate"
                  style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', color: '#3d3d4e' }}>
                  xpeak.es/auth?ref={(profile as any).referral_code || '···'}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const code = (profile as any).referral_code;
                    if (!code) return;
                    await navigator.clipboard.writeText(`https://xpeak.es/auth?mode=register&ref=${code}`);
                    setReferralCopied(true);
                    setTimeout(() => setReferralCopied(false), 2000);
                  }}
                  disabled={!(profile as any).referral_code}
                  className="px-3 py-2 rounded-lg flex items-center gap-1.5 text-[0.75rem] font-bold flex-shrink-0 transition-all disabled:opacity-40"
                  style={{
                    background: referralCopied ? 'rgba(34,197,94,0.12)' : 'rgba(37,99,235,0.08)',
                    border: `1px solid ${referralCopied ? 'rgba(34,197,94,0.3)' : 'rgba(37,99,235,0.2)'}`,
                    color: referralCopied ? '#22c55e' : '#2563eb',
                  }}>
                  {referralCopied ? <Check size={12} /> : <Copy size={12} />}
                  {referralCopied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>
          )}

          {/* Disponibilidad — toggle prominente en columna izquierda */}
          {profile.role !== 'empresario' && (
            <button
              type="button"
              disabled={savingAvailability}
              onClick={async () => {
                const current = isAvailable ?? profile.is_flash_active ?? false;
                const next = !current;
                setIsAvailable(next);
                setSavingAvailability(true);
                const ok = await profile.updateField({ is_flash_active: next });
                setSavingAvailability(false);
                if (ok) {
                  toast.success(next ? '¡Disponible! Los empresarios ya te ven en Flash Booking.' : 'Disponibilidad desactivada.');
                } else {
                  setIsAvailable(current); // revert on error
                }
              }}
              className="glass-panel p-4 w-full text-left transition-all hover:scale-[1.01]"
              style={{
                border: `1px solid ${(isAvailable ?? profile.is_flash_active) ? 'rgba(34,197,94,0.35)' : 'rgba(0,0,0,0.05)'}`,
                background: (isAvailable ?? profile.is_flash_active) ? 'rgba(34,197,94,0.06)' : 'rgba(255,255,255,0.02)',
                opacity: savingAvailability ? 0.7 : 1,
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Radio size={15} style={{ color: (isAvailable ?? profile.is_flash_active) ? '#22c55e' : '#333' }} />
                  <div>
                    <p className="text-sm font-bold" style={{ color: (isAvailable ?? profile.is_flash_active) ? '#22c55e' : '#333' }}>
                      {savingAvailability ? 'Guardando...' : (isAvailable ?? profile.is_flash_active) ? 'Disponible ahora' : 'No disponible'}
                    </p>
                    <p className="text-[0.75rem] text-muted-foreground">Visible en Flash Booking y directorio</p>
                  </div>
                </div>
                <div className="relative w-10 h-5 rounded-full flex-shrink-0"
                  style={{ background: (isAvailable ?? profile.is_flash_active) ? '#22c55e' : 'rgba(0,0,0,0.08)' }}>
                  <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-200"
                    style={{ left: (isAvailable ?? profile.is_flash_active) ? '22px' : '2px', boxShadow: '0 1px 3px rgba(0,0,0,0.4)' }} />
                </div>
              </div>
            </button>
          )}

        </div>

        <div className="flex flex-col gap-4">
          <div className="glass-panel p-5">
            <h4 className="text-base font-bold mb-4">Información</h4>

            {/* — Identidad — */}
            <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(212,175,55,0.4)' }}>Identidad</p>
            <div className="mb-3" id="ps-nombre">
              <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                {profile.role === 'empresario' ? 'Nombre de la empresa o sala'
                  : (profile.role === 'dj') ? 'Nombre artístico' : 'Nombre profesional'}
              </label>
              <input id="ps-nombre-input" type="text" value={displayName} onChange={e => setLocalName(e.target.value)} className="nightlife-input mt-1 text-base" />
            </div>
            <div className="mb-3">
              <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                style={{ color: (!profile.role || profile.role === 'pending') ? '#D4AF37' : '#333' }}>
                Rol
                {(!profile.role || profile.role === 'pending') && (
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded" style={{ background: 'rgba(212,175,55,0.15)', color: '#8A6D0F' }}>Elige tu especialidad</span>
                )}
              </label>
              <p className="text-[0.75rem] text-muted-foreground mb-1.5">Puedes elegir varias: aparecerás en el directorio de cada una.</p>

              {activeRoles.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {activeRoles.map(r => (
                    <span key={r} className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg"
                      style={{ background: 'rgba(226,190,80,0.12)', border: '1px solid rgba(226,190,80,0.35)', color: '#E2BE50' }}>
                      {ROLE_OPTIONS.find(o => o.value === r)?.label ?? r}
                      {activeRoles.length > 1 && (
                        <button type="button" onClick={() => toggleRole(r)} className="ml-0.5 opacity-60 hover:opacity-100 transition-opacity">
                          <X size={10} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setRoleOpen(v => !v)}
                className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm transition-all"
                style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)', color: '#222' }}
              >
                <span>Añadir otro rol...</span>
                <ChevronDown size={14} className="transition-transform duration-200" style={{ transform: roleOpen ? 'rotate(180deg)' : 'none' }} />
              </button>

              {roleOpen && (
                <div className="mt-2 p-2 rounded-lg flex flex-wrap gap-1.5" style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.06)' }}>
                  {ROLE_OPTIONS.map(o => {
                    const active = activeRoles.includes(o.value);
                    return (
                      <button key={o.value} type="button" onClick={() => toggleRole(o.value)}
                        className="text-xs font-bold px-2.5 py-1.5 rounded-lg transition-all"
                        style={active
                          ? { background: 'rgba(226,190,80,0.15)', border: '1px solid rgba(226,190,80,0.4)', color: '#8A6D0F' }
                          : { background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.06)', color: '#444' }}>
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {roleToConfirm && (
                <div className="mt-2 p-3 rounded-lg" style={{ background: 'rgba(226,190,80,0.08)', border: '1px solid rgba(226,190,80,0.35)' }}>
                  <p className="text-xs font-bold mb-1" style={{ color: '#8A6D0F' }}>
                    {roleToConfirm === 'alquiler'
                      ? '¿Alquilas tu propio equipo (sonido, luces, cabina DJ, escenario...)?'
                      : roleToConfirm === 'dj'
                        ? '¿Pinchas o actúas tú en directo?'
                        : `¿Te contratan como ${ROLE_OPTIONS.find(o => o.value === roleToConfirm)?.label ?? roleToConfirm}?`}
                  </p>
                  {/* El directorio de Artistas es de personas que actúan. Una
                      empresa de sonido marcaba DJ porque "da servicio de DJ" y
                      salía entre los DJs (caso real: Eventos Pro-Sound, 13 oct
                      2026, roles=['alquiler','dj']). */}
                  {roleToConfirm === 'dj' && ['alquiler', 'tecnico'].some(r => activeRoles.includes(r)) && (
                    <p className="text-xs font-bold mb-1.5" style={{ color: '#B42318' }}>
                      Si eres una empresa de sonido, luces o alquiler, no lo marques: el directorio
                      de DJs es solo para artistas. Tu empresa ya aparece en {activeRoles.includes('alquiler') ? 'Alquiler de Equipos' : 'Técnicos de Sonido'}.
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mb-2.5">
                    Aparecerás en ese directorio y los clientes te pedirán ese servicio.
                    Si solo es algo que haces para ti, no lo marques.
                  </p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setRoleToConfirm(null)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all"
                      style={{ background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.08)', color: '#3d3d4e' }}>
                      Cancelar
                    </button>
                    <button type="button" onClick={() => { applyRole(roleToConfirm); setRoleToConfirm(null); }}
                      className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all"
                      style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                      Sí, añadir
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="mb-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div id="ps-ciudad">
                <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Provincia</label>
                <NightlifeSelect
                  className="mt-1"
                  value={province || provinceOfSaved}
                  onChange={(p) => { setProvince(p); setCity(''); }}
                  options={PROVINCE_LIST.map(p => ({ value: p, label: p }))}
                  placeholder="Elige provincia"
                  active={!!(province || provinceOfSaved)}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Ciudad</label>
                <NightlifeSelect
                  className="mt-1"
                  value={city || savedCity}
                  onChange={setCity}
                  options={(PROVINCIAS[province || provinceOfSaved] ?? []).map(c => ({ value: c, label: c }))}
                  placeholder={(province || provinceOfSaved) ? 'Elige ciudad' : 'Elige provincia primero'}
                  active={!!(city || savedCity)}
                />
              </div>
            </div>
            {profile.role !== 'empresario' && (
              <div className="mb-3">
                <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                  {profile.role === 'alquiler' ? 'Precio de alquiler por día' : profile.role === 'food-truck' ? 'Precio por evento (desde)' : 'Caché / Tarifa por hora'}
                  <span className="ml-2 normal-case tracking-normal font-normal" style={{ color: '#333' }}> · se ve en tu ficha
                  </span>
                </label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">€</span>
                  <input
                    type="number"
                    min={0}
                    value={hourlyRate ?? profile.hourly_rate ?? ''}
                    onChange={e => setHourlyRate(e.target.value)}
                    placeholder="Ej: 120"
                    className="nightlife-input !pl-8 text-base"
                  />
                </div>
                <p className="text-xs mt-1.5" style={{ color: '#333' }}>
                  ¿Tu precio varía según el evento? Apaga «Mostrar tarifa en mi ficha» en Ajustes → Privacidad y saldrá «A consultar».
                </p>
              </div>
            )}
            {/* — Mis condiciones — Va FUERA del plegable de "más detalles" a
                propósito: es lo que convierte la ficha en un pliego que escribe
                el profesional en vez de una tarifa suelta que otro negocia.
                Esconderlo tras un desplegable lo convertiría en un campo más. */}
            {/* Solo para roles que trabajan por horas y turnos. A un DJ,
                "Office / fregado" o "mínimo de horas" no le dicen nada — le
                contratan por bolo, no por jornada. */}
            {['staff', 'camarero', 'azafata', 'catering', 'event_manager'].includes(profile.role) && (
              <div className="mt-6 pt-6" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <MisCondicionesSection profile={profile} onSaved={profile.refresh} />
              </div>
            )}

            {generosArriba && <div className="mt-5">{generosBloque}</div>}
            {equipoArriba && <div className="mt-5">{equipoBloque}</div>}

            {/* — Más detalles (opcional): todo lo secundario plegado para que la
                ficha no abrume. Lo esencial (foto, nombre, ciudad, precio, bio)
                queda siempre visible arriba. — */}
            {hayMasDetalles && <button type="button" onClick={() => setShowMore(s => !s)}
              className="mt-5 w-full flex items-center justify-between py-3 px-1 transition-all"
              style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
              <span className="text-sm font-bold" style={{ color: '#8A6D0F' }}>
                {showMore ? 'Ocultar detalles' : 'Añadir más detalles (opcional)'}
              </span>
              <ChevronDown size={16} style={{ color: '#8A6D0F', transform: showMore ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>}
            {hayMasDetalles && !showMore && (
              <p className="text-xs text-muted-foreground mb-2 px-1">
                {['staff','camarero','azafata','catering'].includes(profile.role)
                  ? 'Tus especialidades (coctelería, sumiller, barista, protocolo…), equipamiento y más. Opcional.'
                  : generosArriba ? 'El equipo que alquilas. Opcional.'
                  : 'Géneros, clases, rider técnico y más. Opcional: puedes completarlo luego.'}
              </p>
            )}
            <div id="ps-mas" style={{ display: showMore && hayMasDetalles ? 'block' : 'none' }}>
            {/* — Habilidades — */}
            <div className="mt-2 mb-3">
              <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(212,175,55,0.4)' }}>Habilidades</p>
            </div>
            {!generosArriba && generosBloque}
            {/* Equipo en alquiler: sale si 'alquiler' es oficio principal O
                secundario (un DJ que alquila su equipo). Va en rental_equipment,
                separado de genres, para no mezclar géneros con altavoces. */}
            {activeRoles.includes('alquiler') && (() => {
              const equipo = rentalEquipment ?? profile.rental_equipment ?? [];
              const toggle = (t: string) => setRentalEquipment(equipo.includes(t) ? equipo.filter(x => x !== t) : [...equipo, t]);
              const conocidos = new Set(ALQUILER_TAG_GROUPS.flatMap(g => g.items));
              const propios = equipo.filter(t => !conocidos.has(t));
              const addCustom = () => {
                const t = customEquipment.trim().replace(/\s+/g, ' ').slice(0, 40);
                if (t && !equipo.some(g => g.toLowerCase() === t.toLowerCase())) setRentalEquipment([...equipo, t]);
                setCustomEquipment('');
              };
              const chip = (t: string) => {
                const active = equipo.includes(t);
                return (
                  <button key={t} type="button" onClick={() => toggle(t)}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-all hover:scale-105"
                    style={{
                      background: active ? 'rgba(226,190,80,0.15)' : 'rgba(0,0,0,0.05)',
                      border: `1px solid ${active ? 'rgba(226,190,80,0.4)' : 'rgba(0,0,0,0.06)'}`,
                      color: active ? '#8A6D0F' : '#333',
                    }}>
                    {t}
                  </button>
                );
              };
              return (
                <div className="mt-5 mb-3" style={{ borderTop: '1px solid rgba(0,0,0,0.04)', paddingTop: '1.25rem' }}>
                  <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-1" style={{ color: '#8B6A00' }}>Equipo que alquilo</p>
                  <p className="text-xs text-muted-foreground mb-3">Marca lo que tienes para alquilar. Es lo que verán quienes busquen equipo.{equipo.length > 0 ? ` ${equipo.length} marcado${equipo.length > 1 ? 's' : ''}.` : ''}</p>
                  <div className="space-y-3">
                    {ALQUILER_TAG_GROUPS.map(g => (
                      <div key={g.label}>
                        <p className="text-[0.75rem] font-black uppercase tracking-widest mb-1.5" style={{ color: '#8B6A00' }}>{g.label}</p>
                        <div className="flex flex-wrap gap-1.5">{g.items.map(chip)}</div>
                      </div>
                    ))}
                    {propios.length > 0 && (
                      <div>
                        <p className="text-[0.75rem] font-black uppercase tracking-widest mb-1.5" style={{ color: '#8B6A00' }}>Añadido por ti</p>
                        <div className="flex flex-wrap gap-1.5">{propios.map(chip)}</div>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={customEquipment}
                        onChange={e => setCustomEquipment(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
                        maxLength={40}
                        placeholder="¿Algo que no está en la lista? Escríbelo"
                        className="flex-1 min-w-0 px-2.5 py-2 rounded-lg text-base sm:text-sm"
                        style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)', color: '#222' }}
                      />
                      <button type="button" onClick={addCustom} disabled={!customEquipment.trim()}
                        className="text-xs font-bold px-3 py-2 rounded-lg transition-all disabled:opacity-40"
                        style={{ background: 'rgba(212,175,55,0.1)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.2)' }}>
                        Añadir
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
            {profile.role === 'bailarin' && (
              <div className="mt-5 mb-3" style={{ borderTop: '1px solid rgba(0,0,0,0.04)', paddingTop: '1.25rem' }}>
                <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(212,175,55,0.4)' }}>Clases particulares</p>
                <label className="flex items-center gap-2.5 mb-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={offersClasses ?? profile.offers_classes ?? false}
                    onChange={e => setOffersClasses(e.target.checked)}
                    className="w-4 h-4 accent-[#D4AF37]"
                  />
                  <span className="text-sm font-semibold" style={{ color: '#222' }}>Doy clases particulares de baile</span>
                </label>
                {(offersClasses ?? profile.offers_classes) && (
                  <>
                    <div className="mb-3">
                      <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Estilos que enseño</label>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {DANCE_CLASS_STYLES.map(s => {
                          const active = (classStyles ?? profile.class_styles ?? []).includes(s);
                          return (
                            <button key={s} type="button"
                              onClick={() => {
                                const current = classStyles ?? profile.class_styles ?? [];
                                setClassStyles(active ? current.filter(x => x !== s) : [...current, s]);
                              }}
                              className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-all hover:scale-105"
                              style={{
                                background: active ? 'rgba(226,190,80,0.15)' : 'rgba(0,0,0,0.05)',
                                border: `1px solid ${active ? 'rgba(226,190,80,0.4)' : 'rgba(0,0,0,0.06)'}`,
                                color: active ? '#E2BE50' : '#333',
                              }}>
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Precio clase (€/hora)</label>
                      <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">€</span>
                        <input
                          type="number"
                          min={0}
                          value={classPrice ?? profile.class_price ?? ''}
                          onChange={e => setClassPrice(e.target.value)}
                          placeholder="Ej: 30"
                          className="nightlife-input !pl-8 text-base"
                        />
                      </div>
                    </div>
                  </>
                )}
                <div className="mt-5" style={{ borderTop: '1px solid rgba(0,0,0,0.04)', paddingTop: '1.25rem' }}>
                  <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(212,175,55,0.4)' }}>Buscar pareja de baile</p>
                  <label className="flex items-center gap-2.5 mb-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={seekingPartner ?? profile.seeking_dance_partner ?? false}
                      onChange={e => setSeekingPartner(e.target.checked)}
                      className="w-4 h-4 accent-[#D4AF37]"
                    />
                    <span className="text-sm font-semibold" style={{ color: '#222' }}>Busco pareja de baile fija</span>
                  </label>
                  {(seekingPartner ?? profile.seeking_dance_partner) && (
                    <div className="mb-3">
                      <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Tu rol al bailar</label>
                      <p className="text-[0.75rem] mt-1" style={{ color: 'rgba(10,9,8,0.5)' }}>
                        Elige lo que TÚ bailas. En tu tarjeta se mostrará a quién buscas:
                        si eres leader, buscas follower (y al revés).
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {[{ v: 'lead', l: 'Leader' }, { v: 'follow', l: 'Follower' }, { v: 'ambos', l: 'Ambos' }].map(r => {
                          const active = (danceRole ?? profile.dance_role) === r.v;
                          return (
                            <button key={r.v} type="button" onClick={() => setDanceRole(r.v)}
                              className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-all hover:scale-105"
                              style={{
                                background: active ? 'rgba(226,190,80,0.15)' : 'rgba(0,0,0,0.05)',
                                border: `1px solid ${active ? 'rgba(226,190,80,0.4)' : 'rgba(0,0,0,0.06)'}`,
                                color: active ? '#E2BE50' : '#333',
                              }}>
                              {r.l}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {(seekingPartner ?? profile.seeking_dance_partner) && (
                    <div className="mb-1">
                      <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Nivel</label>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {['Principiante', 'Intermedio', 'Avanzado'].map(lvl => {
                          const active = (danceLevel ?? profile.dance_level) === lvl;
                          return (
                            <button key={lvl} type="button" onClick={() => setDanceLevel(lvl)}
                              className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-all hover:scale-105"
                              style={{
                                background: active ? 'rgba(226,190,80,0.15)' : 'rgba(0,0,0,0.05)',
                                border: `1px solid ${active ? 'rgba(226,190,80,0.4)' : 'rgba(0,0,0,0.06)'}`,
                                color: active ? '#E2BE50' : '#333',
                              }}>
                              {lvl}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            {!equipoArriba && equipoBloque}
            </div>{/* fin colapsable "Más detalles" */}
            {/* — Sobre ti — */}
            <div className="mt-5 mb-3" style={{ borderTop: '1px solid rgba(0,0,0,0.04)', paddingTop: '1.25rem' }}>
              <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(212,175,55,0.4)' }}>Sobre ti</p>
            </div>
            <div className="mb-3" id="ps-bio">
              <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Bio</label>
              <textarea rows={2} value={bio ?? profile.bio ?? ''}
                onChange={e => setBio(e.target.value)}
                placeholder={profile.role === 'empresario' ? 'Describe tu sala, el tipo de eventos que organizas y tu ambiente...' : 'Describe tu experiencia y estilo...'}
                className="nightlife-input mt-1 text-base resize-y" />
            </div>
            <div className="mb-3" id="ps-instagram">
              <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Instagram</label>
              <p className="text-xs text-muted-foreground mb-1">Ayuda a validar que eres real y da más confianza a quien te contrate.</p>
              <input value={instagram ?? profile.instagram ?? ''}
                onChange={e => setInstagram(e.target.value)}
                placeholder="tu_usuario (sin @)"
                className="nightlife-input mt-1 text-base" />
              <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider mt-3 block">TikTok</label>
              <input value={tiktok ?? profile.tiktok ?? ''}
                onChange={e => setTiktok(e.target.value)}
                placeholder="tu_usuario (sin @)"
                className="nightlife-input mt-1 text-base" />
              <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider mt-3 block">Facebook</label>
              <input value={facebook ?? (profile.facebook ? `facebook.com/${profile.facebook}` : '')}
                onChange={e => setFacebook(e.target.value)}
                placeholder="facebook.com/tu_pagina"
                className="nightlife-input mt-1 text-base" />
              {facebook !== null && !!facebook.trim() && !facebookRuta(facebook) && (
                <p className="mt-1 text-xs" style={{ color: '#b45309' }}>Pega el enlace de tu página de Facebook (facebook.com/...) o solo su nombre.</p>
              )}
              {profile.role !== 'empresario' && profile.redes_lanzado && (() => {
                const fin = profile.redes_fundador_hasta ? new Date(profile.redes_fundador_hasta) : null;
                const finTxt = fin ? fin.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }) : '';
                const fundadorVigente = !!fin && fin.getTime() > Date.now() && (profile.subscription_tier ?? 'free') === 'free';
                if (fundadorVigente) return (
                  <p className="mt-2 text-xs" style={{ color: '#8B6A00' }}>
                    Como profesional fundador, tus redes (Instagram, TikTok y Facebook) se ven en tu ficha hasta el {finTxt}. Después, con el plan Profesional.
                  </p>
                );
                if (profile.redes_visibles === false) return (
                  <p className="mt-2 text-xs" style={{ color: '#6b6454' }}>
                    Con tu plan actual tus redes no se muestran en tu ficha; las guardamos y vuelven a verse en cuanto te suscribas a Profesional.{' '}
                    {onNavigate && (
                      <button type="button" onClick={() => onNavigate('subscription')} className="font-bold underline" style={{ color: '#8B6A00' }}>Ver planes</button>
                    )}
                  </p>
                );
                return null;
              })()}
            </div>
            <div className="mb-3">
              <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Enlace de reseña de Google</label>
              <p className="text-xs text-muted-foreground mb-1">
                Si tienes ficha de Google Business, pega aquí el enlace para dejarte una reseña.
                Se lo ofreceremos a quien te valore en XPEAK, para que también la deje en Google si quiere.
              </p>
              <input value={googleReviewUrl ?? profile.google_review_url ?? ''}
                onChange={e => setGoogleReviewUrl(e.target.value)}
                placeholder="https://search.google.com/local/writereview?placeid=..."
                className="nightlife-input mt-1 text-base" />
            </div>
            <div style={{ borderTop: '1px solid rgba(0,0,0,0.04)', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
              <p className="text-[0.75rem] font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(212,175,55,0.4)' }}>Idiomas</p>
              <label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Idiomas que hablas</label>

              {/* Selected chips */}
              {activeLangs.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 mb-2">
                  {activeLangs.map(lang => (
                    <span key={lang} className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg"
                      style={{ background: 'rgba(226,190,80,0.12)', border: '1px solid rgba(226,190,80,0.35)', color: '#E2BE50' }}>
                      {lang}
                      <button type="button" onClick={() => toggleLang(lang)} className="ml-0.5 opacity-60 hover:opacity-100 transition-opacity">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Dropdown trigger */}
              <button
                type="button"
                onClick={() => setLangOpen(v => !v)}
                className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm transition-all mt-2"
                style={{
                  background: 'rgba(0,0,0,0.03)',
                  border: '1px solid rgba(0,0,0,0.08)',
                  color: '#222',
                }}
              >
                <span>{activeLangs.length > 0 ? `${activeLangs.length} seleccionado${activeLangs.length > 1 ? 's' : ''}` : 'Seleccionar...'}</span>
                <ChevronDown size={14} className="transition-transform duration-200" style={{ transform: langOpen ? 'rotate(180deg)' : 'none' }} />
              </button>

              {/* Dropdown panel — fondo claro como el resto del formulario: era
                  casi negro (rgba(12,12,16,0.97)) mientras los idiomas no
                  seleccionados se pintan en #333, así que el panel salía en
                  negro con el texto invisible encima. */}
              {langOpen && (
                <div className="mt-1 rounded-xl overflow-hidden animate-[fadeIn_0.15s_ease]"
                  style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
                  <div className="flex flex-wrap gap-1.5 p-3 max-h-48 overflow-y-auto"
                    style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(212,175,55,0.3) transparent' }}>
                    {EU_LANGS.map(lang => (
                      <button key={lang} type="button" onClick={() => toggleLang(lang)}
                        className="text-xs font-semibold px-2.5 py-1 rounded-lg transition-all hover:scale-105"
                        style={{
                          background: activeLangs.includes(lang) ? 'rgba(226,190,80,0.15)' : 'rgba(0,0,0,0.05)',
                          border: `1px solid ${activeLangs.includes(lang) ? 'rgba(226,190,80,0.4)' : 'rgba(0,0,0,0.06)'}`,
                          color: activeLangs.includes(lang) ? '#E2BE50' : '#333',
                        }}>
                        {lang}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between px-3 py-2" style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                    <span className="text-xs text-muted-foreground">{activeLangs.length} seleccionados</span>
                    <button type="button" onClick={() => setLangOpen(false)}
                      className="text-xs font-bold px-3 py-1 rounded-lg transition-all"
                      style={{ background: 'rgba(212,175,55,0.1)', color: '#8A6D0F', border: '1px solid rgba(212,175,55,0.2)' }}>
                      Cerrar
                    </button>
                  </div>
                </div>
              )}
            </div>
            {activeRoles.includes('local_eventos') && (
              <LocalEventosExtraFields
                venueCapacity={venueCapacity ?? profile.venue_capacity ?? null}
                allowsOvernight={allowsOvernight ?? profile.allows_overnight ?? null}
                pricePerHour={pricePerHour ?? profile.price_per_hour ?? null}
                pricePerEvent={pricePerEvent ?? profile.price_per_event ?? null}
                distanceFromMadridKm={distanceFromMadridKm ?? profile.distance_from_madrid_km ?? null}
                onChange={(field, value) => {
                  if (field === 'venueCapacity') setVenueCapacity(value as number | null);
                  else if (field === 'allowsOvernight') setAllowsOvernight(value as boolean | null);
                  else if (field === 'pricePerHour') setPricePerHour(value as number | null);
                  else if (field === 'pricePerEvent') setPricePerEvent(value as number | null);
                  else setDistanceFromMadridKm(value as number | null);
                }}
              />
            )}
          </div>
          {(profile.role === 'dj') && <div id="ps-audio"><AudioUpload legacyEmbedUrl={profile.audio_embed_url} onMigrated={() => profile.updateField({ audio_embed_url: null })} /></div>}
          {(profile.role === 'dj' || profile.role === 'grupo-musical') && <ProductionsUpload />}
          {profile.role !== 'dj' && profile.role !== 'empresario' && <div id="ps-portfolio"><PortfolioUpload /></div>}
          {profile.role !== 'empresario' && <TrayectoriaEditor />}

          {/* Export ZIP - GDPR */}
          <div className="glass-panel p-5 flex items-center justify-between gap-4"
            style={{ border: '1px solid rgba(212,175,55,0.2)' }}>
            <div>
              <h4 className="text-sm font-bold flex items-center gap-2">
                <Download size={15} style={{ color: '#8A6D0F' }} /> Exportar mis datos
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Descarga un ZIP con tu perfil, bookings, favoritos y conversaciones (RGPD Art. 20).
              </p>
            </div>
            <button
              onClick={() => user && import('@/lib/exportUserData').then(m => m.exportUserDataZip(user))}
              className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              <Download size={13} /> Descargar ZIP
            </button>
          </div>

          {/* Media deletion - GDPR */}
          <div className="glass-panel p-5">
            <h4 className="text-base font-bold mb-2 flex items-center gap-2">
              <Trash2 size={16} style={{ color: '#ff5f56' }} /> Gestión de Contenido Multimedia
            </h4>
            <p className="text-xs text-muted-foreground mb-3">
              Según la normativa RGPD, puedes solicitar la eliminación permanente de todo tu contenido multimedia (audios, fotos de perfil y trabajos).
            </p>
            {deleteStep === 0 && (
              <button onClick={() => setDeleteStep(1)} disabled={deleting}
                className="w-full py-2.5 rounded-lg font-medium text-sm transition-all disabled:opacity-50"
                style={{ background: 'rgba(255,95,86,0.06)', color: '#ff5f56', border: '1px solid rgba(255,95,86,0.15)' }}>
                Eliminar todo mi contenido multimedia
              </button>
            )}
            {deleteStep === 1 && (
              <div className="rounded-lg p-4" style={{ background: 'rgba(255,95,86,0.06)', border: '1px solid rgba(255,95,86,0.2)' }}>
                <p className="text-xs font-bold mb-3" style={{ color: '#ff5f56' }}>¿Seguro? Se eliminarán TODOS tus archivos multimedia de forma permanente.</p>
                <div className="flex gap-2">
                  <button onClick={() => setDeleteStep(0)}
                    className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                    style={{ background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.08)', color: '#222' }}>
                    Cancelar
                  </button>
                  <button onClick={() => setDeleteStep(2)}
                    className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                    style={{ background: 'rgba(255,95,86,0.15)', border: '1px solid rgba(255,95,86,0.3)', color: '#ff5f56' }}>
                    Continuar →
                  </button>
                </div>
              </div>
            )}
            {deleteStep === 2 && (
              <div className="rounded-lg p-4" style={{ background: 'rgba(255,95,86,0.08)', border: '1px solid rgba(255,95,86,0.35)' }}>
                <p className="text-xs font-bold mb-1" style={{ color: '#ff5f56' }}>⚠ CONFIRMACIÓN FINAL: acción irreversible</p>
                <p className="text-xs mb-3" style={{ color: '#333' }}>No podrás recuperar ningún archivo después de esto.</p>
                <div className="flex gap-2">
                  <button onClick={() => setDeleteStep(0)}
                    className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
                    style={{ background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.08)', color: '#222' }}>
                    Cancelar
                  </button>
                  <button onClick={() => { setDeleteStep(0); handleDeleteMedia(); }} disabled={deleting}
                    className="flex-1 py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                    style={{ background: 'rgba(255,95,86,0.2)', border: '1px solid rgba(255,95,86,0.5)', color: '#ff5f56' }}>
                    {deleting ? 'Eliminando...' : 'Eliminar definitivamente'}
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="glass-panel p-5">
            <h4 className="text-base font-bold mb-4">Valoraciones</h4>
            <div className="flex flex-col items-center py-6 gap-3">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(212,175,55,0.05)', border: '1px solid rgba(212,175,55,0.1)' }}>
                <Star size={20} style={{ color: 'rgba(212,175,55,0.25)' }} />
              </div>
              <div className="text-center">
                <p className="text-xs font-bold mb-1" style={{ color: '#333' }}>Sin valoraciones aún</p>
                <p className="text-xs text-muted-foreground max-w-[200px] leading-relaxed">
                  {profile.role === 'empresario'
                    ? 'Los profesionales podrán valorar tu sala tras completar un booking contigo.'
                    : 'Los empresarios podrán valorar tu trabajo tras completar un booking contigo.'}
                </p>
              </div>
            </div>
          </div>


        </div>
      </div>
    </div>
  );
};

export default ProfileView;
