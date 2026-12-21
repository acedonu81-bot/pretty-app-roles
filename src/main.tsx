import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initCapacitor } from "./lib/capacitor";
import { trackAIReferral } from "./lib/track";
import { getNativeSessionReady } from "./lib/nativeEntry";

// Vercel Analytics y Speed Insights retirados (3 sep 2026). Sus scripts se
// inyectaban aquí, de forma síncrona y antes de createRoot, así que retrasaban
// el arranque de React en la ruta crítica; y sus paneles no son accesibles en
// el plan gratuito de este proyecto, de modo que se pagaba el coste sin poder
// leer el dato. La analítica de referencia es GA4 vía GTM (index.html), que
// además arranca diferido. Recuperables desde git si se cambia de plan.
initCapacitor(undefined, getNativeSessionReady());
trackAIReferral();

// Estilo "plastilina" solo en la app instalada, no en la web (decisión del
// usuario, 25 oct 2026): index.css cuelga esos estilos de esta clase.
if (window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone) {
  document.documentElement.classList.add('app-instalada');
}

// Purga de emergencia: dispositivos con el Service Worker antiguo ('xpeak-v2')
// se quedaban sirviendo bundles viejos cacheados (usuarios veían la versión
// anterior de /descubrir pese a los deploys). Al arrancar: desregistrar TODOS
// los SW, borrar TODAS las cachés, y recargar una sola vez limpio. El flag en
// localStorage evita un bucle de recargas.
//
// Tras la purga (o si nunca hubo nada que purgar) se registra el sw.js actual
// — sin esto Chrome/Android nunca considera el sitio "instalable" y jamás
// dispara beforeinstallprompt, así que el banner de instalar PWA en
// /descubrir no tenía forma de aparecer. sw.js ya no tiene fetch handler
// (ver su propio comentario), así que registrarlo no reintroduce el bug de
// caché descontrolada que causó la purga original.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      const hadSW = regs.length > 0;
      if (hadSW && !localStorage.getItem('xpeak_sw_purged_v3')) {
        await Promise.all(regs.map(r => r.unregister()));
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
        localStorage.setItem('xpeak_sw_purged_v3', '1');
        window.location.reload();
        return;
      }
      await navigator.serviceWorker.register('/sw.js');
    } catch { /* continúa sin SW — push e instalabilidad quedan desactivados, no crítico */ }
  });
}

// Marca de AppErrorBoundary: si la app llegó a arrancar del todo, cualquier
// crash futuro de "chunk viejo" es un caso nuevo y merece su propio intento de
// auto-recarga, no quedar bloqueado por el intento de una sesión anterior.
try { sessionStorage.removeItem('xpeak_chunk_reload_attempted'); } catch { /* noop */ }
// Igual para la recarga de index.html (auto-recuperación tras un deploy).
try { sessionStorage.removeItem('xpeak_asset_reload'); } catch { /* noop */ }

// Mantener visible el HTML prerenderizado hasta que React tenga contenido.
// createRoot vacía #root en su primer render, y como las rutas son lazy ese
// primer render es el fallback de Suspense: la página ya pintada desaparecía y
// no volvía hasta cargar el chunk y los datos. Medido con Lighthouse móvil
// (30 sep 2026): LCP 18 s en /p/, 21 s en /directorio/dj, 6 s en blog, con un
// "render delay" de 5-15 s sobre contenido que ya estaba en el HTML.
// Ahora el prerender se aparta a #ssr-snapshot (visible, enlaces funcionales)
// y React monta en #root oculto (con tamaño real, para que lo que mide al
// montar no lea 0). Se intercambian cuando React ya pinta el contenido de
// verdad (un h1 o texto suficiente), con un tope de 6 s por si acaso.
const rootEl = document.getElementById("root")!;
if (rootEl.firstElementChild) {
  // Copia para FalloCarga: si luego falla la consulta, se enseña esto y no un "no encontrado".
  window.__SSR_HTML__ = { ruta: window.location.pathname, html: rootEl.innerHTML };
  const snapshot = document.createElement("div");
  snapshot.id = "ssr-snapshot";
  while (rootEl.firstChild) snapshot.appendChild(rootEl.firstChild);
  rootEl.parentNode!.insertBefore(snapshot, rootEl);
  const oculto = "position:fixed;inset:0;visibility:hidden;overflow:hidden;pointer-events:none;z-index:-1";
  rootEl.setAttribute("style", oculto);
  let hecho = false;
  const mostrar = () => {
    if (hecho) return;
    hecho = true;
    obs.disconnect();
    const scroll = window.scrollY;
    rootEl.removeAttribute("style");
    snapshot.remove();
    window.scrollTo(0, scroll);
  };
  const listo = () => !!rootEl.querySelector("h1") || (rootEl.textContent ?? "").trim().length > 400;
  const obs = new MutationObserver(() => {
    if (listo()) requestAnimationFrame(() => requestAnimationFrame(mostrar));
  });
  obs.observe(rootEl, { childList: true, subtree: true, characterData: true });
  window.setTimeout(mostrar, 6000);
}

createRoot(rootEl).render(<App />);
