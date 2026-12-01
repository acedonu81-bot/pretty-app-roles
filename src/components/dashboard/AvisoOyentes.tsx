import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { canalOyentes, contarOyentes } from '@/lib/oyentesEnVivo';

/**
 * Avisa al profesional de que alguien está escuchando una de sus sesiones
 * ahora mismo (1 dic 2026). Vale tanto si ya estaba dentro como si entra
 * mientras otra persona escucha. Nunca dice quién: siempre "alguien".
 * No pinta nada.
 */
const AvisoOyentes = ({ userId }: { userId: string }) => {
  const ultimo = useRef(0);
  const ultimoAviso = useRef(0);

  useEffect(() => {
    const canal = supabase.channel(canalOyentes(userId), { config: { presence: { key: userId } } });
    canal
      .on('presence', { event: 'sync' }, () => {
        const n = contarOyentes(canal.presenceState() as Record<string, unknown[]>, userId);
        // Solo cuando aparece alguien nuevo; al irse no se avisa.
        // Como mucho un aviso cada 2 minutos y cifra tope: el canal es público
        // y no se fía de lo que llega (solo es un aviso, nunca un dato).
        if (n > ultimo.current && Date.now() - ultimoAviso.current > 120_000) {
          ultimoAviso.current = Date.now();
          const cifra = n > 20 ? 21 : n;
          toast(
            cifra === 1 ? 'Alguien está escuchando tu sesión ahora mismo' : `${cifra > 20 ? 'Más de 20' : cifra} personas están escuchando tus sesiones ahora mismo`,
            { description: 'Lo están oyendo en XPEAK en este momento.', duration: 8000 },
          );
        }
        ultimo.current = n;
      })
      .subscribe();
    return () => { supabase.removeChannel(canal); };
  }, [userId]);

  return null;
};

export default AvisoOyentes;
