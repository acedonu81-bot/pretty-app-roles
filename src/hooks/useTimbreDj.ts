import { useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { cogerAvisos, empiezaSolicitud, oficioPedido, ponerTimbre, prepararAudio, soltarVoz, sonarTimbre, timbreActivo } from '@/lib/timbreDj';

/** Solo admins: mira cada 20 s si algún visitante ha empezado una solicitud. Una vez por visita, aunque haya varias pestañas abiertas. */
export function useTimbreDj(isAdmin: boolean) {
  useEffect(() => {
    if (!isAdmin) return;
    const avisadas = new Set<string>();
    let desde = new Date().toISOString();
    let vivo = true;
    const gesto = () => { prepararAudio(); };
    document.addEventListener('pointerdown', gesto);
    // El texto solo lo enseña una pestaña a la vista; las tapadas lo guardan por si al volver nadie lo ha visto.
    const porVer = new Map<string, string | null>();
    const ensenar = () => {
      if (document.visibilityState !== 'visible' || !porVer.size) return;
      const libres = cogerAvisos('texto', [...porVer.keys()]);
      const oficio = libres.map(v => porVer.get(v)).find(Boolean);
      porVer.clear();
      if (!libres.length) return;
      toast(`Alguien está empezando una solicitud${oficio ? `: ${oficio}` : ''}`, { action: { label: 'Apagar sonido', onClick: () => ponerTimbre(false) } });
    };
    document.addEventListener('visibilitychange', ensenar);
    const mirar = async () => {
      if (!timbreActivo()) { desde = new Date().toISOString(); return; }
      const [{ data }, { data: yo }] = await Promise.all([
        supabase.from('analytics_events').select('session_id,user_id,detalle,created_at')
          .eq('event_name', 'cta_click').gt('created_at', desde)
          .or('detalle.like.anuncio celebra*,detalle.like.formulario*,detalle.like.solicitud empieza*')
          .order('created_at', { ascending: true }).limit(100),
        supabase.auth.getSession(),
      ]);
      if (!vivo || !data?.length) return;
      desde = data[data.length - 1].created_at;
      const nuevas = data.filter(e => e.user_id !== yo.session?.user.id && !avisadas.has(e.session_id ?? '') && empiezaSolicitud(e.detalle));
      if (!nuevas.length) return;
      for (const e of nuevas) {
        const visita = e.session_id ?? '';
        avisadas.add(visita);
        // Manda el último oficio tocado: se puede pulsar Catering y cambiar a DJ.
        porVer.set(visita, oficioPedido(e.detalle) ?? porVer.get(visita) ?? null);
      }
      ensenar();
      const voces = cogerAvisos('voz', nuevas.map(e => e.session_id ?? ''));
      if (voces.length && !await sonarTimbre()) soltarVoz(voces);
    };
    const reloj = window.setInterval(() => void mirar(), 20_000);
    return () => { vivo = false; window.clearInterval(reloj); document.removeEventListener('pointerdown', gesto); document.removeEventListener('visibilitychange', ensenar); };
  }, [isAdmin]);
}
