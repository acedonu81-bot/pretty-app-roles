import type { Prof } from '@/pages/CityLanding';
import { toSlug } from '@/data/profiles';
import { djSinBio } from '@/lib/dailyRotation';
import { planDe } from '@/lib/ventajasPlan';
import { sesionDeFicha } from '@/lib/sesionFicha';

// Cómo pasa un perfil de la base de datos a una ficha de las páginas de contratar, y en qué
// orden salen. Lo usan la página (useCityProfessionals) y el prerender, que lo recibe por
// entry-prerender.tsx. Antes cada uno tenía lo suyo: el HTML salía sin fichas 3D y en otro
// orden, y las tarjetas cambiaban delante del visitante al responder la consulta (23 dic 2026).
type Fila = {
  user_id: string; display_name?: string | null; photo_url: string | null; bio: string | null; zone: string | null;
  role: string; roles?: string[] | null; score?: number | null; is_verified?: boolean | null; subscription_tier?: string | null;
  ficha3d_url?: string | null; ficha3d_foto?: string | null; ficha3d_off?: boolean | null; hourly_rate?: number | null;
  genres?: string[] | null; audio_session_urls?: string[] | null; audio_embed_url?: string | null; sesion_tarjeta_url?: string | null; city_ref?: string | null;
};

export const profDeFila = (p: Fila): Prof => ({
  id: p.user_id,
  display_name: p.display_name ?? 'Profesional',
  photo_url: p.photo_url,
  bio: p.bio,
  city: p.zone,
  role: p.role,
  score: p.score ?? 0,
  slug: toSlug(p.display_name ?? p.user_id),
  is_verified: p.is_verified ?? false,
  tier: p.subscription_tier ?? null,
  f3dUrl: p.ficha3d_url ?? null,
  f3dFoto: p.ficha3d_foto ?? null,
  f3dOff: p.ficha3d_off,
  precioHora: p.hourly_rate ?? null,
  estilos: p.genres ?? null,
  sesion: sesionDeFicha(p.audio_session_urls, p.audio_embed_url, p.sesion_tarjeta_url),
  ref: p.city_ref ?? null,
});

const rangoPago = (p: Pick<Fila, 'subscription_tier'>) =>
  (planDe(p.subscription_tier) === 'business' ? 0 : p.subscription_tier === 'starter' ? 1 : 2);

/** Quien paga, primero (Premium y luego Profesional de pago, 18 dic 2026, Daniel); dentro de cada grupo, los DJ sin bio al final. */
export const ordenarFichas = <T extends Pick<Fila, 'subscription_tier' | 'role' | 'roles' | 'bio'>>(filas: T[]): T[] =>
  [...filas].sort((a, b) => rangoPago(a) - rangoPago(b) || Number(djSinBio(a)) - Number(djSinBio(b)));
