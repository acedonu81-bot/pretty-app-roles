import { supabase } from '@/integrations/supabase/client';

// requester_contact no se puede leer de la tabla: solo por la función
// contactos_solicitudes(), que decide quién puede verlo (7 dic 2026).
export const COLUMNAS_FLASH =
  'id, professional_name, professional_role, requester_name, event_date, event_location, event_description, status, created_at, created_by, professional_user_id, agreed_price, professional_note, source, reminder_sent_at, es_autorregistro, exact_address, chat_message_id, reminder2_sent_at, oculta_admin_at, precio_orientativo, disponible_at, comparativa_at, comparativa_recordatorio_at, via_movimiento, relevada_at, aviso_premium_at, escaparate, precio_total, precio_horas, incluye, quiero_at, cerrada_at';

export async function conContacto<T extends { id: string }>(filas: T[]): Promise<(T & { requester_contact: string | null })[]> {
  const { data, error } = await (supabase.rpc as any)('contactos_solicitudes');
  if (error) console.warn('[flashBookings] contactos_solicitudes:', error.message);
  const mapa = new Map(((data ?? []) as { id: string; requester_contact: string | null }[]).map(c => [c.id, c.requester_contact]));
  return filas.map(f => ({ ...f, requester_contact: mapa.get(f.id) ?? null }));
}
