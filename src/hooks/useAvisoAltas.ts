import { useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { ROLE_ES } from '@/lib/constants';
import { cogerAvisos, ponerTimbre, prepararAudio, soltarVoz, sonarAlta, timbreActivo } from '@/lib/timbreDj';

type Alta = { user_id: string; role: string | null; zone: string | null; created_at: string };

export const textoAltas = (altas: Pick<Alta, 'role' | 'zone'>[]): string => {
  if (altas.length > 1) return `${altas.length} altas nuevas`;
  const { role, zone } = altas[0];
  const oficio = !role || role === 'pending' ? 'todavía sin oficio' : ROLE_ES[role] ?? role;
  return `Alta nueva: ${oficio}${zone && zone !== 'España' ? ` · ${zone}` : ''}`;
};

/**
 * Solo admins (1 ene 2027): mira cada 20 s si se ha registrado alguien y Xpeaky dice «¡Tomaaa! ¡Alta
 * nueva!». El particular que pide presupuesto también estrena cuenta, pero eso es una solicitud y ya
 * tiene su voz (useTimbreDj): aquí no cuenta.
 */
export function useAvisoAltas(isAdmin: boolean) {
  useEffect(() => {
    if (!isAdmin) return;
    let desde = new Date().toISOString();
    let vivo = true;
    let mirando = false;
    const gesto = () => { prepararAudio(); };
    document.addEventListener('pointerdown', gesto);
    // Como en useTimbreDj: el texto lo enseña una pestaña a la vista; las tapadas lo guardan.
    const porVer = new Map<string, Alta>();
    const ensenar = () => {
      if (document.visibilityState !== 'visible' || !porVer.size) return;
      const altas = cogerAvisos('texto', [...porVer.keys()]).map(id => porVer.get(id)!);
      porVer.clear();
      if (!altas.length) return;
      toast(textoAltas(altas), { action: { label: 'Apagar sonido', onClick: () => ponerTimbre(false) } });
    };
    document.addEventListener('visibilitychange', ensenar);
    const mirar = async () => {
      if (!timbreActivo()) { desde = new Date().toISOString(); return; }
      if (mirando) return;
      mirando = true;
      try {
        // Se dejan pasar 10 s: la solicitud del particular se guarda un par de segundos después de su cuenta.
        const { data } = await supabase.from('profiles').select('user_id,role,zone,created_at')
          .eq('is_primary', true).eq('is_seed', false)
          .gt('created_at', desde).lte('created_at', new Date(Date.now() - 10_000).toISOString())
          .order('created_at', { ascending: true }).limit(50);
        if (!vivo || !data?.length) return;
        let altas = data as Alta[];
        const sinOficio = altas.filter(a => a.role === 'pending').map(a => a.user_id);
        if (sinOficio.length) {
          const { data: piden, error } = await supabase.from('flash_bookings').select('created_by')
            .eq('source', 'particular').in('created_by', sinOficio);
          if (!vivo || error) return; // sin saberlo no se celebra: se vuelve a mirar en 20 s
          const clientes = new Set((piden ?? []).map(f => f.created_by));
          altas = altas.filter(a => !clientes.has(a.user_id));
        }
        desde = data[data.length - 1].created_at;
        if (!altas.length) return;
        for (const a of altas) porVer.set(`alta:${a.user_id}`, a);
        ensenar();
        const voces = cogerAvisos('voz', altas.map(a => `alta:${a.user_id}`));
        if (voces.length && !await sonarAlta()) soltarVoz(voces);
      } finally { mirando = false; }
    };
    const reloj = window.setInterval(() => void mirar(), 20_000);
    return () => { vivo = false; window.clearInterval(reloj); document.removeEventListener('pointerdown', gesto); document.removeEventListener('visibilitychange', ensenar); };
  }, [isAdmin]);
}
