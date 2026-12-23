import datos from '@/data/ciudadesConOferta.json';

// Ciudades con al menos un profesional de cada oficio. Lo escribe
// scripts/ciudades-con-oferta.mjs en cada build, con el mismo criterio que el sitemap.
export type CiudadEnlace = { name: string; slug: string };

export const ciudadesConOferta = (oficio: string): CiudadEnlace[] =>
  ((datos as unknown as Record<string, [string, string][]>)[oficio] ?? []).map(([slug, name]) => ({ slug, name }));

// Los `n` siguientes al actual dando la vuelta a la lista. Con "los n primeros" las
// páginas del final no recibían ningún enlace; así todas reciben los mismos.
export function siguientes<T>(lista: T[], i: number, n: number): T[] {
  const desde = i < 0 ? 0 : i + 1;
  const max = i < 0 ? lista.length : lista.length - 1;
  return Array.from({ length: Math.min(n, max) }, (_, k) => lista[(desde + k) % lista.length]);
}

export function otrasCiudades(oficio: string, slugActual: string, n = 8): CiudadEnlace[] {
  const lista = ciudadesConOferta(oficio);
  return siguientes(lista, lista.findIndex(c => c.slug === slugActual), n);
}
