import { useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { ponerTimbre, prepararAudio, sonarTimbre, timbreActivo, vaAPedirDj } from '@/lib/timbreDj';

/** Solo admins: mira cada 20 s si algún visitante ha empezado a pedir un DJ. Una vez por visita. */
export function useTimbreDj(isAdmin: boolean) {
  useEffect(() => {
    if (!isAdmin) return;
    const avisadas = new Set<string>();
    let desde = new Date().toISOString();
    let vivo = true;
    const gesto = () => { prepararAudio(); };
    document.addEventListener('pointerdown', gesto);
    const mirar = async () => {
      if (!timbreActivo()) { desde = new Date().toISOString(); return; }
      const [{ data }, { data: yo }] = await Promise.all([
        supabase.from('analytics_events').select('session_id,user_id,path,detalle,created_at')
          .eq('event_name', 'cta_click').gt('created_at', desde)
          .or('detalle.like.anuncio celebra*,detalle.like.formulario*')
          .order('created_at', { ascending: true }).limit(100),
        supabase.auth.getSession(),
      ]);
      if (!vivo || !data?.length) return;
      desde = data[data.length - 1].created_at;
      const nuevas = data.filter(e => e.user_id !== yo.session?.user.id && !avisadas.has(e.session_id ?? '') && vaAPedirDj(e));
      if (!nuevas.length) return;
      nuevas.forEach(e => avisadas.add(e.session_id ?? ''));
      void sonarTimbre();
      toast('Alguien va a pedir un DJ', { action: { label: 'Apagar sonido', onClick: () => ponerTimbre(false) } });
    };
    const reloj = window.setInterval(() => void mirar(), 20_000);
    return () => { vivo = false; window.clearInterval(reloj); document.removeEventListener('pointerdown', gesto); };
  }, [isAdmin]);
}
