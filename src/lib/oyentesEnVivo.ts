// "Te están escuchando ahora mismo" (1 dic 2026). Mientras un set suena de
// verdad, este navegador queda PRESENTE (Supabase Realtime Presence) en el
// canal del DJ. Si el DJ ya está dentro o entra después, AvisoOyentes lo ve.
// Sin tabla ni migración: la presencia desaparece sola al pausar o cerrar.

export const canalOyentes = (djUserId: string) => `oyentes:${djUserId}`;

type Canal = { quitar: () => void; usos: number };
const canales = new Map<string, Promise<Canal>>();
const usos = new Map<string, number>();

const abrir = async (djUserId: string): Promise<Canal> => {
  // import() dinámico: este módulo entra en la barra de abajo (todas las
  // páginas) y el cliente de Supabase no cabe en el chunk principal.
  const { supabase } = await import('@/integrations/supabase/client');
  const { data } = await supabase.auth.getSession();
  // El DJ escuchándose a sí mismo no avisa (y no choca con su propio canal).
  if (data.session?.user?.id === djUserId) return { quitar: () => {}, usos: 0 };
  // Clave aleatoria por escucha: el canal es público y no debe revelar quién
  // escucha (ni su usuario ni su id de visitante), solo cuántos.
  const clave = crypto.randomUUID();
  const canal = supabase.channel(canalOyentes(djUserId), { config: { presence: { key: clave } } });
  canal.subscribe(estado => {
    if (estado === 'SUBSCRIBED') canal.track({ desde: new Date().toISOString() });
  });
  return { quitar: () => { canal.untrack(); supabase.removeChannel(canal); }, usos: 0 };
};

/** Marca que este navegador está escuchando a ese DJ. Devuelve cómo desmarcarlo. */
export const marcarEscuchando = (djUserId: string): (() => void) => {
  usos.set(djUserId, (usos.get(djUserId) ?? 0) + 1);
  // Si falla (sin red, sin Realtime), no avisa y ya: nunca rompe el reproductor.
  if (!canales.has(djUserId)) canales.set(djUserId, abrir(djUserId).catch(() => ({ quitar: () => {}, usos: 0 })));
  let hecho = false;
  return () => {
    if (hecho) return;
    hecho = true;
    const quedan = (usos.get(djUserId) ?? 1) - 1;
    usos.set(djUserId, quedan);
    if (quedan > 0) return;
    const pendiente = canales.get(djUserId);
    canales.delete(djUserId);
    usos.delete(djUserId);
    pendiente?.then(c => c.quitar(), () => {});
  };
};

/** Cuántos oyentes distintos hay en el estado de presencia, sin contar al propio DJ. */
export const contarOyentes = (estado: Record<string, unknown[]>, propioId: string): number =>
  Object.entries(estado).filter(([clave, metas]) => clave !== propioId && Array.isArray(metas) && metas.length > 0).length;
