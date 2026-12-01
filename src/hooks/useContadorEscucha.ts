import { useEffect, useRef } from 'react';
import { SEGUNDOS_ESCUCHA, idVisitante, navegadorNoCuenta, sumarEscuchado } from '@/lib/escuchas';

/**
 * Cuenta el tiempo realmente escuchado de un set y, al llegar a 5 minutos,
 * registra la escucha una sola vez por visita a la página.
 */
export const useContadorEscucha = (djUserId: string | undefined, setUrl: string, sonando: boolean, posicion: number, onRegistrada?: () => void) => {
  const acumulado = useRef(0);
  const anterior = useRef<number | null>(null);
  const enviada = useRef(false);

  // La barra de abajo cambia de set sin desmontarse: cada set empieza de cero.
  useEffect(() => { acumulado.current = 0; anterior.current = null; enviada.current = false; }, [setUrl, djUserId]);

  // Mientras suena de verdad, el DJ puede ver "te están escuchando ahora mismo"
  // (1 dic 2026). Los bots no cuentan.
  useEffect(() => {
    if (!sonando || !djUserId) return;
    try { if (navigator.webdriver) return; } catch { /* sin navigator */ }
    let quitar: (() => void) | null = null;
    let vivo = true;
    import('@/lib/oyentesEnVivo').then(m => { if (vivo) quitar = m.marcarEscuchando(djUserId); }, () => {});
    return () => { vivo = false; quitar?.(); };
  }, [sonando, djUserId]);

  useEffect(() => {
    if (!sonando) { anterior.current = null; return; }
    acumulado.current = sumarEscuchado(acumulado.current, anterior.current, posicion);
    anterior.current = posicion;
    if (enviada.current || !djUserId || acumulado.current < SEGUNDOS_ESCUCHA) return;
    enviada.current = true;
    if (navegadorNoCuenta()) return;
    // import() dinámico: la barra de abajo (en todas las páginas) usa este hook y,
    // con el import estático, el cliente de Supabase entraba en el chunk principal
    // y pasaba del límite de 300 KB (10 nov 2026, deploy parado por check-bundle-size).
    import('@/integrations/supabase/client')
      .then(({ supabase }) => supabase.rpc('registrar_escucha', { p_dj: djUserId, p_set_url: setUrl, p_visitante: idVisitante() }))
      .then(({ data }) => { if (data) onRegistrada?.(); }, () => {});
  }, [sonando, posicion, djUserId, setUrl, onRegistrada]);
};
