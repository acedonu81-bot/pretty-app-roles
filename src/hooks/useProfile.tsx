import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { DEFAULT_ZONE } from '@/lib/constants';

interface ProfileData {
  id: string;
  is_verified: boolean | null;
  google_review_url: string | null;
  display_name: string;
  birthday: string | null;
  photo_url: string | null;
  zone: string | null;
  hourly_rate: number;
  role: string;
  roles: string[];
  subscription_tier: string;
  stream_url: string | null;
  stream_title: string | null;
  trial_started_at: string | null;
  annual_billing: boolean;
  // user_id hace falta para escribir en profiles desde componentes sueltos
  // (MisCondicionesSection). Sin él, un .eq('user_id', profile.user_id) se
  // serializa como la cadena "undefined" y Postgres rechaza el UPDATE.
  user_id: string;
  is_live: boolean;
  is_flash_active: boolean;
  // El organizador elige mostrar su marca a los profesionales (opcional, apagado por defecto).
  mostrar_organizador: boolean;
  // "Mis condiciones" — el profesional fija sus reglas. Todas opcionales.
  min_hours: number | null;
  overtime_after_hours: number | null;
  overtime_surcharge_pct: number | null;
  night_surcharge_pct: number | null;
  holiday_surcharge_pct: number | null;
  payment_days_max: number | null;
  travel_free_km: number | null;
  travel_fee: number | null;
  excluded_services: string[] | null;
  uniform_provided_by: string | null;
  available_weekdays: number[] | null;
  blocked_dates: string[] | null;
  min_notice_hours: number | null;
  conditions_note: string | null;
  phone: string | null;
  specialty: string | null;
  instagram: string | null;
  bio: string | null;
  directorio_ok?: boolean | null; // false = nivel base sin bio suficiente: no sale en el directorio
  audio_embed_url: string | null;
  audio_session_urls: string[] | null;
  languages: string[] | null;
  genres: string[] | null;
  category: string | null;
  tiktok: string | null;
  facebook: string | null;
  /** Estado de las redes según el plan (18 nov 2026). */
  redes_visibles?: boolean;
  redes_fundador_hasta?: string | null;
  redes_lanzado?: boolean;
  bio_video_url: string | null;
  bg_music_url: string | null;
  portfolio_urls: string[] | null;
  referral_code: string | null;
  priority_badge_until: string | null;
  offers_classes: boolean;
  class_styles: string[] | null;
  rental_equipment: string[] | null;
  class_price: number | null;
  seeking_dance_partner: boolean;
  dance_level: string | null;
  dance_role: string | null;
  // Privacidad (migración 20260829b). Opcionales en el tipo para que la app
  // siga funcionando aunque la migración todavía no esté aplicada en el
  // proyecto Supabase: se leen con fallback y no rompen Ajustes.
  is_public?: boolean;
  // La pone la BD (22 dic 2026): DJ o disco móvil de Madrid o Barcelona que aún no ha pagado.
  oculta_por_pago?: boolean;
  show_online?: boolean;
  email_opt_out?: boolean;
  // Opt-in de marketing (migración 20260927). Distinto de email_opt_out
  // (notificaciones de chat). asked_at = null significa que nunca se le
  // mostró el banner; se marca tanto al aceptar como al rechazar.
  marketing_consent?: boolean;
  marketing_consent_asked_at?: string | null;
  // Emergentes (migración 20260916): experience_level='emergente' saca al
  // perfil del directorio normal y lo mete en el directorio Emergentes.
  // El sub-nivel es autodeclarado y solo informativo; el ascenso de
  // sub-nivel y la graduación (experience_level -> null) las decide un
  // admin a mano, nunca automáticas por años declarados.
  experience_level?: string | null;
  emergente_sub_nivel?: string | null;
  emergente_anios?: number | null;
  // Badge "Nuevo en XPEAK" para grupos musicales — opt-in, ver
  // src/lib/newOnPlatform.ts (la elegibilidad por fecha es independiente
  // de esta columna, que es la decisión real del propio grupo).
  show_new_badge?: boolean;
  created_at?: string | null;
  // Local para eventos (migración Tarea 1 — 2026-09-22): aforo, pernocta,
  // precios y distancia desde Madrid. Opcionales porque solo aplican a
  // profile.role === 'local_eventos'.
  venue_capacity?: number | null;
  allows_overnight?: boolean | null;
  price_per_hour?: number | null;
  price_per_event?: number | null;
  distance_from_madrid_km?: number | null;
}

export interface ProfileSummary {
  id: string;
  display_name: string;
  role: string;
  photo_url: string | null;
  is_primary: boolean;
}

const MAX_PROFILES_PER_USER = 20;

interface ProfileCtx extends ProfileData {
  loading: boolean;
  profileId: string | null;
  allProfiles: ProfileSummary[];
  refresh: () => Promise<void>;
  updateField: (fields: Partial<ProfileData>) => Promise<boolean>;
  activateTrial: () => Promise<void>;
  switchProfile: (id: string) => Promise<void>;
  createProfile: (data: { display_name: string; role: string; zone: string; hourly_rate: number }) => Promise<boolean>;
  maxProfiles: number;
}

const defaults: ProfileData = {
  id: '',
  is_verified: null,
  google_review_url: null,
  display_name: '',
  birthday: null,
  photo_url: null,
  zone: DEFAULT_ZONE,
  hourly_rate: 40,
  role: 'dj',
  roles: ['dj'],
  subscription_tier: 'free',
  stream_url: null,
  stream_title: null,
  trial_started_at: null,
  annual_billing: false,
  is_live: false,
  user_id: '',
  is_flash_active: false,
  mostrar_organizador: false,
  min_hours: null, overtime_after_hours: null, overtime_surcharge_pct: null,
  night_surcharge_pct: null, holiday_surcharge_pct: null, payment_days_max: null,
  travel_free_km: null, travel_fee: null, excluded_services: null,
  uniform_provided_by: null, available_weekdays: null, blocked_dates: null,
  min_notice_hours: null, conditions_note: null,
  is_public: true,
  show_online: true,
  email_opt_out: false,
  marketing_consent: false,
  marketing_consent_asked_at: null,
  phone: null,
  specialty: null,
  instagram: null,
  bio: null,
  audio_embed_url: null,
  audio_session_urls: null,
  languages: null,
  genres: null,
  category: null,
  tiktok: null,
  facebook: null,
  bio_video_url: null,
  bg_music_url: null,
  portfolio_urls: null,
  referral_code: null,
  priority_badge_until: null,
  offers_classes: false,
  class_styles: null,
  rental_equipment: null,
  class_price: null,
  seeking_dance_partner: false,
  dance_level: null,
  dance_role: null,
  experience_level: null,
  emergente_sub_nivel: null,
  emergente_anios: null,
  show_new_badge: false,
};

const ProfileContext = createContext<ProfileCtx>({
  ...defaults,
  loading: true,
  profileId: null,
  allProfiles: [],
  refresh: async () => {},
  updateField: async () => false,
  activateTrial: async () => {},
  switchProfile: async () => {},
  createProfile: async () => false,
  maxProfiles: 1,
});

export const useProfile = () => useContext(ProfileContext);

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [data, setData] = useState<ProfileData>(defaults);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [allProfiles, setAllProfiles] = useState<ProfileSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;

    // Load all profiles for this user.
    // Las columnas de privacidad (migración 20260829b) van en un select aparte:
    // si la migración aún no está aplicada, Postgres rechaza TODA la consulta y
    // el perfil no cargaría para nadie. Se pide primero con ellas y, si falla,
    // se reintenta sin ellas usando los defaults.
    const BASE_COLS = 'id, user_id, is_verified, google_review_url, display_name, role, roles, photo_url, is_primary, subscription_tier, zone, hourly_rate, stream_url, stream_title, trial_started_at, annual_billing, is_live, is_flash_active, mostrar_organizador, phone, specialty, instagram, bio, audio_embed_url, audio_session_urls, languages, genres, category, tiktok, facebook, bio_video_url, bg_music_url, portfolio_urls, referral_code, priority_badge_until, offers_classes, class_styles, rental_equipment, class_price, seeking_dance_partner, dance_level, dance_role, created_at, venue_capacity, allows_overnight, price_per_hour, price_per_event, distance_from_madrid_km, min_hours, overtime_after_hours, overtime_surcharge_pct, night_surcharge_pct, holiday_surcharge_pct, payment_days_max, travel_free_km, travel_fee, excluded_services, uniform_provided_by, available_weekdays, blocked_dates, min_notice_hours, conditions_note, directorio_ok';
    const PRIVACY_COLS = 'is_public, oculta_por_pago, show_online, email_opt_out, marketing_consent, marketing_consent_asked_at';
    const EMERGENTE_COLS = 'experience_level, emergente_sub_nivel, emergente_anios, show_new_badge';

    let { data: rows, error: rowsError } = await supabase
      .from('profiles')
      .select(`${BASE_COLS}, ${PRIVACY_COLS}, ${EMERGENTE_COLS}`)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (rowsError) {
      ({ data: rows } = await supabase
        .from('profiles')
        .select(BASE_COLS)
        .eq('user_id', user.id)
        .order('created_at', { ascending: true }));
    }

    if (!rows || rows.length === 0) { setLoading(false); return; }

    // El teléfono vive en profile_private_data (solo lo lee su dueño): en
    // profiles se quedaba legible sin login por la API (auditoría 10 nov 2026).
    // La fecha de nacimiento, igual (auditoría 22 dic 2026).
    const { data: privado } = await supabase
      .from('profile_private_data' as any)
      .select('phone, birthday')
      .eq('user_id', user.id)
      .maybeSingle();

    // Find primary, fallback to first
    const primary = (rows.find((r: any) => r.is_primary) ?? rows[0]) as any;

    // Instagram y TikTok reales viven en redes_profesional (solo los lee su
    // dueño): en profiles queda la copia publicada, que sin suscripción de pago va vacía
    // tras el lanzamiento (18 nov 2026). El dueño edita siempre su valor real.
    const [{ data: redes }, { data: estadoRedes }] = await Promise.all([
      supabase.from('redes_profesional' as any).select('instagram, tiktok, facebook').eq('profile_id', primary.id).maybeSingle(),
      (supabase.rpc as any)('mis_redes_estado', { p_profile: primary.id }),
    ]);
    const r = redes as { instagram?: string | null; tiktok?: string | null; facebook?: string | null } | null;
    const est = (Array.isArray(estadoRedes) ? estadoRedes[0] : null) as { visibles?: boolean; fundador_hasta?: string | null; lanzado?: boolean } | null;

    setProfileId(primary.id);
    setData({
      ...primary,
      instagram: r ? (r.instagram ?? null) : (primary.instagram ?? null),
      tiktok: r ? (r.tiktok ?? null) : (primary.tiktok ?? null),
      facebook: r ? (r.facebook ?? null) : (primary.facebook ?? null),
      redes_visibles: est?.visibles ?? true,
      redes_fundador_hasta: est?.fundador_hasta ?? null,
      redes_lanzado: est?.lanzado ?? false,
      phone: (privado as { phone?: string | null } | null)?.phone ?? null,
      birthday: (privado as { birthday?: string | null } | null)?.birthday ?? null,
      roles: (primary.roles?.length ? primary.roles : [primary.role]),
      // Fallback si la migración de privacidad aún no está aplicada.
      is_public: primary.is_public ?? true,
      oculta_por_pago: primary.oculta_por_pago ?? false,
      show_online: primary.show_online ?? true,
      email_opt_out: primary.email_opt_out ?? false,
      marketing_consent: primary.marketing_consent ?? false,
      marketing_consent_asked_at: primary.marketing_consent_asked_at ?? null,
      experience_level: primary.experience_level ?? null,
      emergente_sub_nivel: primary.emergente_sub_nivel ?? null,
      emergente_anios: primary.emergente_anios ?? null,
      show_new_badge: primary.show_new_badge ?? false,
    } as unknown as ProfileData);
    setAllProfiles(rows.map((r: any) => ({
      id: r.id,
      display_name: r.display_name ?? '',
      role: r.role ?? 'dj',
      photo_url: r.photo_url ?? null,
      is_primary: r.is_primary ?? false,
    })));
    setLoading(false);
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const updateField = useCallback(async (campos: Partial<ProfileData>): Promise<boolean> => {
    const fields = { ...campos };
    if (!user) return false;
    if (!profileId) {
      toast.error('Tu perfil aún se está cargando. Espera unos segundos y vuelve a intentarlo.');
      return false;
    }
    // Las redes van a redes_profesional; la BD publica en profiles lo que toque.
    const { instagram, tiktok, facebook, birthday, phone, ...resto } = fields as Partial<ProfileData> & Record<string, unknown>;
    const redes: Record<string, unknown> = {};
    if ('instagram' in fields) redes.instagram = instagram ?? null;
    if ('tiktok' in fields) redes.tiktok = tiktok ?? null;
    if ('facebook' in fields) redes.facebook = facebook ?? null;
    if (Object.keys(redes).length) {
      const { error: errRedes } = await supabase
        .from('redes_profesional' as any)
        .upsert({ profile_id: profileId, user_id: user.id, ...redes } as any, { onConflict: 'profile_id' });
      if (errRedes) {
        console.error('[useProfile] redes error:', errRedes);
        toast.error('Error al guardar tus redes: ' + errRedes.message);
        return false;
      }
    }
    // Teléfono y fecha de nacimiento, directos a la tabla privada: por profiles no se
    // podían borrar, porque el trigger que los recoge ignora los NULL.
    const privados: Record<string, unknown> = {};
    if ('phone' in fields) privados.phone = phone ?? null;
    if ('birthday' in fields) privados.birthday = birthday ?? null;
    if (Object.keys(privados).length) {
      const { error: errPrivados } = await supabase
        .from('profile_private_data' as any)
        .upsert({ user_id: user.id, ...privados } as any, { onConflict: 'user_id' });
      if (errPrivados) {
        console.error('[useProfile] datos privados error:', errPrivados);
        toast.error('Error al guardar tus datos privados: ' + errPrivados.message);
        return false;
      }
    }
    if (Object.keys(resto).length) {
      // Al elegir oficio o ciudad la BD puede dejar la ficha pendiente de pago (22 dic 2026):
      // se lee lo que ha decidido para que el panel lo sepa sin recargar.
      const cambiaAlta = 'role' in resto || 'roles' in resto || 'zone' in resto;
      const consulta = supabase.from('profiles').update(resto as any).eq('id', profileId);
      const { data: fila, error } = cambiaAlta
        ? await consulta.select('is_public, oculta_por_pago').maybeSingle()
        : { data: null, ...(await consulta) };
      if (fila) Object.assign(fields, fila);
      if (error) {
        console.error('[useProfile] updateField error:', error);
        toast.error('Error al guardar: ' + error.message);
        return false;
      }
    }
    setData(prev => ({ ...prev, ...fields }));
    return true;
  }, [user, profileId]);

  const switchProfile = useCallback(async (id: string) => {
    if (!user) return;
    // Optimista: si ya tenemos el resumen de este perfil en memoria, lo mostramos
    // de inmediato mientras el UPDATE + refresh completan en segundo plano.
    const target = allProfiles.find(p => p.id === id);
    if (target) {
      setProfileId(id);
      setData(prev => ({ ...prev, display_name: target.display_name, role: target.role, photo_url: target.photo_url }));
      setAllProfiles(prev => prev.map(p => ({ ...p, is_primary: p.id === id })));
    }
    toast.success('Perfil cambiado');

    // Set is_primary on selected profile (trigger in DB handles unsetting others)
    const { error } = await supabase
      .from('profiles')
      .update({ is_primary: true } as any)
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) { toast.error('No se pudo cambiar de perfil'); await refresh(); return; }
    await refresh();
  }, [user, refresh, allProfiles]);

  const createProfile = useCallback(async (newData: { display_name: string; role: string; zone: string; hourly_rate: number }): Promise<boolean> => {
    if (!user) return false;
    if (allProfiles.length >= MAX_PROFILES_PER_USER) {
      toast.error(`Máximo ${MAX_PROFILES_PER_USER} perfiles por cuenta.`);
      return false;
    }
    const { error } = await supabase
      .from('profiles')
      .insert({
        user_id: user.id,
        display_name: newData.display_name,
        role: newData.role,
        zone: newData.zone,
        hourly_rate: newData.hourly_rate,
        is_primary: false,
        subscription_tier: data.subscription_tier,
        category: 'professional',
      } as any);
    if (error) {
      // 23505 = índice profiles_un_perfil_por_oficio: ya hay un perfil de ese oficio.
      toast.error(error.code === '23505'
        ? 'Ya tienes un perfil de ese oficio. Para cambiar tu foto, precio o datos, edítalo en Mi perfil.'
        : 'Error al crear perfil: ' + error.message);
      return false;
    }
    await refresh();
    toast.success('Perfil creado');
    return true;
  }, [user, allProfiles.length, refresh]);

  const activateTrial = useCallback(async () => {
    if (!user || data.subscription_tier === 'free' || data.trial_started_at) return;
    const now = new Date().toISOString();
    const ok = await updateField({ trial_started_at: now });
    if (ok) toast.success('¡Prueba de 15 días iniciada! Disfruta de todas las funciones premium.');
  }, [user, data.subscription_tier, data.trial_started_at, updateField]);

  const maxProfiles = MAX_PROFILES_PER_USER;

  return (
    <ProfileContext.Provider value={{ ...data, loading, profileId, allProfiles, refresh, updateField, activateTrial, switchProfile, createProfile, maxProfiles }}>
      {children}
    </ProfileContext.Provider>
  );
};
