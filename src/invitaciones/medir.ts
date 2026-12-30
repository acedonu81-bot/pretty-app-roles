import { logEventDirecto } from '@/lib/track';

type Paso = 'oferta_vista' | 'ahora_no' | 'empieza' | 'llega_final' | 'compartida' | 'abierta' | 'responde' | 'pide_vista' | 'pide' | 'pide_no' | 'cancion' | 'dj_enviado' | 'dj_abre';
/** Una vez por paso y pestaña. La dirección va fija: el código de una fiesta no se guarda nunca. */
export function medir(paso: Paso, donde: '/invitaciones' | '/i' = '/invitaciones') {
  try {
    const k = `xpeak_inv_${paso}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, '1');
  } catch { /* sin almacenamiento: se cuenta igual */ }
  logEventDirecto('invitacion_paso', donde, paso);
}
