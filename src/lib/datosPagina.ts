import type { Prof } from '@/pages/CityLanding';

// Los profesionales que ya van pintados en el HTML viajan también como dato
// (scripts/prerender-content.mjs), igual que __PRERENDER_DIRECTORIO__. Sin esto, al
// arrancar React la página se quedaba sin DJs hasta que respondía la consulta: se veían,
// desaparecían y volvían (22 dic 2026: texto principal de /contratar-dj/madrid a los 4,7 s
// en móvil 4G). Solo valen para la dirección con la que se abrió la página.
export type DatosPagina = { ruta: string; profs: Prof[]; suggestions?: Prof[]; region?: Prof[] };

declare global {
  interface Window { __DATOS_PAGINA__?: DatosPagina }
}

export function datosDePagina(): DatosPagina | undefined {
  if (typeof window === 'undefined') return undefined;
  const d = window.__DATOS_PAGINA__;
  const ruta = window.location?.pathname?.replace(/\/$/, '');
  return d?.profs?.length && d.ruta === ruta ? d : undefined;
}
