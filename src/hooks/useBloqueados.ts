import { useEffect, useState } from 'react';
import { alCambiarBloqueados, leerBloqueados } from '@/lib/denuncias';

/** Personas que he bloqueado: lo suyo no se me enseña. */
export function useBloqueados(yo: string | null | undefined): Set<string> {
  const [ids, setIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!yo) { setIds(new Set()); return; }
    let vivo = true;
    const cargar = () => { leerBloqueados(yo).then(l => { if (vivo) setIds(new Set(l)); }).catch(() => undefined); };
    cargar();
    const quitar = alCambiarBloqueados(cargar);
    return () => { vivo = false; quitar(); };
  }, [yo]);
  return ids;
}
