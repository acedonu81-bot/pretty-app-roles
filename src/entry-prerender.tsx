/**
 * SSR entry for build-time prerendering.
 * Renders a page component to real HTML so crawlers see full content
 * instead of an empty SPA shell. Used by scripts/prerender-content.mjs
 * after `vite build --ssr src/entry-prerender.tsx`.
 */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// La misma ficha y el mismo orden que la página, para prerender-content.mjs.
export { ordenarFichas, profDeFila } from '@/lib/fichasCiudad';
export { apareceEnRol } from '@/lib/rolesVisibles';

const pages = import.meta.glob('./pages/*.tsx');

// routePattern (ej. "/contratar-dj/:ciudad") es opcional — si se omite se usa
// routePath tal cual. Sin pasar por una <Route> real con su patrón, useParams()
// en el componente (p.ej. CityLanding leyendo :ciudad) nunca se popula en SSR.
export async function renderPage(
  componentFile: string,
  routePath: string,
  routePattern?: string,
  preloadedProfiles?: unknown,
  preloadedSocialEvent?: unknown,
  preloadedDirectorio?: unknown,
  preloadedNovedades?: unknown
) {
  const loader = pages[`./pages/${componentFile}`];
  if (!loader) throw new Error(`Page not found: ${componentFile}`);
  const mod = (await loader()) as { default: React.ComponentType };
  const Page = mod.default;
  const helmetContext: Record<string, unknown> = {};
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  // @ts-expect-error — solo existe durante el prerender de build, ver CityLanding.tsx
  globalThis.__PRERENDER_PROFILES__ = preloadedProfiles;
  // @ts-expect-error — solo existe durante el prerender de build, ver SocialEvent.tsx
  globalThis.__PRERENDER_SOCIAL_EVENT__ = preloadedSocialEvent;
  // @ts-expect-error — solo existe durante el prerender de build, ver DirectorioPublico.tsx
  globalThis.__PRERENDER_DIRECTORIO__ = preloadedDirectorio;
  (globalThis as Record<string, unknown>).__NOVEDADES__ = preloadedNovedades;
  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <QueryClientProvider client={queryClient}>
        <StaticRouter location={routePath}>
          <Routes>
            <Route path={routePattern ?? routePath} element={<Page />} />
          </Routes>
        </StaticRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
  const helmet = helmetContext.helmet as { script?: { toString(): string }; link?: { toString(): string } } | undefined;
  // Solo <link rel="preload"> de Helmet — el resto (canonical, etc.) ya lo
  // gestiona prerender-meta.mjs por su cuenta (corre antes en el pipeline de
  // build) con reemplazo real; arrastrar aquí cualquier <link> duplicaría
  // esos tags en vez de sustituirlos, porque este paso solo añade al <head>.
  const preloadLinks = (helmet?.link?.toString() ?? '').match(/<link[^>]*rel="preload"[^>]*>/g)?.join('') ?? '';
  const headScripts = preloadLinks + (helmet?.script?.toString() ?? '');
  // @ts-expect-error — limpiar para no filtrar entre renders de rutas distintas
  globalThis.__PRERENDER_PROFILES__ = undefined;
  // @ts-expect-error — limpiar para no filtrar entre renders de rutas distintas
  globalThis.__PRERENDER_SOCIAL_EVENT__ = undefined;
  // @ts-expect-error — limpiar para no filtrar entre renders de rutas distintas
  globalThis.__PRERENDER_DIRECTORIO__ = undefined;
  (globalThis as Record<string, unknown>).__NOVEDADES__ = undefined;
  return { html, headScripts };
}
