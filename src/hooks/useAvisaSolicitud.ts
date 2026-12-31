import { useRef, type FormEvent } from 'react';
import { logEvent } from '@/lib/track';
import { servicioDeRol } from '@/lib/servicioDeRol';

/**
 * Apunta una vez que alguien ha empezado a rellenar un formulario de solicitud, para que suene el
 * aviso del panel admin (31 dic 2026, ver timbreDj.ts). Va en el onChange del contenedor: salta con
 * el primer campo que se toque. ParticularRequestModal no lo usa: ya mide sus propios pasos con
 * «formulario …», y estos llevan otro nombre para no mezclarse en ese embudo.
 */
export function useAvisaSolicitud(formulario: string, rol?: string | null) {
  const avisado = useRef(false);
  return (e: FormEvent) => {
    if (avisado.current || (e.target as HTMLInputElement).name === 'website') return; // trampa para bots
    avisado.current = true;
    void logEvent('cta_click', location.pathname, `solicitud empieza form=${formulario} servicio=${rol ? servicioDeRol(rol) : 'ninguno'}`);
  };
}
