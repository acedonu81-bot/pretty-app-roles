import { supabase } from '@/integrations/supabase/client';

// Denunciar y bloquear (norma 1.2 de Apple: todo lo que publica la gente se
// tiene que poder denunciar, y a quien lo publica, bloquear). 23 dic 2026.
export type TipoDenuncia = 'message' | 'review' | 'profile' | 'anuncio' | 'comentario';
export const MOTIVOS_DENUNCIA = ['Contenido ofensivo o abusivo', 'Acoso o intimidación', 'Spam o estafa', 'Suplanta a otra persona o usa contenido ajeno', 'Otro motivo'];

export async function denunciar(d: { reporterId: string; tipo: TipoDenuncia; contentId: string; userId: string | null; motivo: string }): Promise<'ok' | 'repetida' | 'error'> {
  const { error } = await supabase.from('content_reports').insert({
    reporter_id: d.reporterId, content_type: d.tipo, content_id: d.contentId, reported_user_id: d.userId, reason: d.motivo,
  });
  if (!error) return 'ok';
  return error.code === '23505' ? 'repetida' : 'error';
}

const CAMBIO = 'xpeak:bloqueados';

export async function bloquear(yo: string, otro: string): Promise<boolean> {
  const { error } = await supabase.from('blocked_users').insert({ blocker_id: yo, blocked_id: otro });
  if (error && error.code !== '23505') return false;
  window.dispatchEvent(new Event(CAMBIO));
  return true;
}

export async function desbloquear(yo: string, otro: string): Promise<boolean> {
  const { error } = await supabase.from('blocked_users').delete().eq('blocker_id', yo).eq('blocked_id', otro);
  if (error) return false;
  window.dispatchEvent(new Event(CAMBIO));
  return true;
}

export async function leerBloqueados(yo: string): Promise<string[]> {
  const { data } = await supabase.from('blocked_users').select('blocked_id').eq('blocker_id', yo);
  return (data ?? []).map(f => f.blocked_id);
}

export const alCambiarBloqueados = (fn: () => void) => {
  window.addEventListener(CAMBIO, fn);
  return () => window.removeEventListener(CAMBIO, fn);
};
