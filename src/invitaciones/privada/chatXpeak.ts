// El chat de XPEAK desde el panel de la invitación. Va con la sesión de quien lo usa y con los
// permisos del chat: la llave de la invitación no deja leer ni escribir en los mensajes de nadie.
// Se carga solo al abrir «Enviar al DJ», porque trae el cliente de Supabase.
import { supabase } from '@/integrations/supabase/client';
import { CUENTA_XPEAK_ID } from '@/lib/ventajasPlan';
import { ROLE_ES } from '@/lib/constants';

export interface Contacto { chat: string; id: string; nombre: string; oficio: string; enviada: boolean }

const MUSICA: Record<string, string> = { dj: 'DJ', 'disco-movil': 'Disco móvil', 'grupo-musical': 'Grupo musical' };
const NO_PROFESIONAL = ['pending', 'empresario', 'promotor'];
const falla = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

async function yo(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  // Se pregunta al servidor: una sesión cerrada en otro sitio sigue guardada aquí.
  const { data, error } = await supabase.auth.getUser();
  if (error && error.name === 'AuthRetryableFetchError') throw error;
  return data.user?.id ?? null;
}

/** Profesionales con los que ya habla, primero los de música. null = no ha entrado en su cuenta. */
export async function contactos(codigoDj: string): Promise<Contacto[] | null> {
  const mio = await yo();
  if (!mio) return null;
  const { data: chats, error } = await supabase.from('conversations').select('id, participant_a, participant_b, deleted_by_a, deleted_by_b')
    .or(`participant_a.eq.${mio},participant_b.eq.${mio}`).order('last_message_at', { ascending: false }).limit(60);
  falla(error);
  const con = (chats ?? []).filter(c => !(c.participant_a === mio ? c.deleted_by_a : c.deleted_by_b))
    .map(c => ({ chat: c.id, id: (c.participant_a === mio ? c.participant_b : c.participant_a) as string }))
    .filter(c => c.id && c.id !== CUENTA_XPEAK_ID);
  if (!con.length) return [];
  const [fichas, bloqueos, enviadas] = await Promise.all([
    supabase.from('profiles').select('user_id, display_name, role, is_primary').in('user_id', con.map(c => c.id)).order('is_primary', { ascending: false }),
    supabase.from('blocked_users').select('blocked_id').eq('blocker_id', mio),
    supabase.from('messages').select('conversation_id').in('conversation_id', con.map(c => c.chat)).eq('sender_id', mio).is('deleted_at', null).like('content', `%/canciones/${codigoDj.replace(/_/g, '\\_')}%`),
  ]);
  falla(fichas.error); falla(bloqueos.error); falla(enviadas.error);
  const fuera = new Set((bloqueos.data ?? []).map(b => b.blocked_id)), ya = new Set((enviadas.data ?? []).map(m => m.conversation_id));
  const vistos = new Set<string>();
  return con.flatMap(c => {
    const suyas = (fichas.data ?? []).filter(f => f.user_id === c.id && f.role && !NO_PROFESIONAL.includes(f.role));
    const f = suyas.find(x => x.role in MUSICA) ?? suyas[0];
    if (!f || fuera.has(c.id) || vistos.has(c.id)) return [];
    vistos.add(c.id);
    return [{ chat: c.chat, id: c.id, nombre: f.display_name?.trim() || 'Profesional', oficio: MUSICA[f.role] ?? ROLE_ES[f.role] ?? '', enviada: ya.has(c.chat), musica: f.role in MUSICA }];
  }).sort((a, b) => Number(b.musica) - Number(a.musica)).map(({ musica: _m, ...c }) => c);
}

/** Lo mismo que hace el chat al enviar: guarda el mensaje, sube la conversación y avisa por correo una vez. */
export async function mandar(c: Contacto, texto: string): Promise<void> {
  const mio = await yo();
  if (!mio) throw new Error('sin sesión');
  const { error } = await supabase.from('messages').insert({ conversation_id: c.chat, sender_id: mio, content: texto });
  falla(error);
  void (async () => {
    await supabase.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', c.chat);
    const { count } = await supabase.from('messages').select('id', { count: 'exact', head: true }).eq('conversation_id', c.chat).eq('sender_id', mio).eq('read', false).is('deleted_at', null);
    if ((count ?? 0) <= 1) await supabase.functions.invoke('send-email', { body: { type: 'new_message', data: { user_id: c.id } } });
  })().catch(e => console.warn('[chatXpeak] aviso', e));
}
