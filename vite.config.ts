import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

/** En local, las direcciones privadas de las invitaciones abren su propia entrada (en producción, vercel.json). */
const rutasInvitacion = (): Plugin => {
  const usar = (s: { middlewares: { use: (f: (req: { url?: string }, res: unknown, next: () => void) => void) => void } }) => {
    s.middlewares.use((req, _res, next) => {
      const [ruta, q] = (req.url ?? "").split("?");
      if (/^\/((i|canciones)\/[\w-]+|mis-invitaciones|invitaciones\/listo)$/.test(ruta)) req.url = "/invitacion.html" + (q ? `?${q}` : "");
      if (ruta === "/contestar") req.url = "/contestar.html" + (q ? `?${q}` : "");
      if (ruta === "/mi-fiesta") req.url = "/mi-fiesta.html" + (q ? `?${q}` : "");
      next();
    });
  };
  return { name: "rutas-invitacion", configureServer: usar, configurePreviewServer: usar };
};

// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => ({
  base: "/",
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  build: {
    assetsDir: "assets",
    // Vite's default modulePreload injects <link rel="modulepreload"> for every
    // manualChunks vendor bundle into every page's HTML, regardless of which
    // route actually needs it. Disabling it lets each lazy route pull in only
    // the chunks it imports.
    modulePreload: false,
    rollupOptions: {
      // Entradas aparte, sin Google ni Meta: invitaciones con su panel, la página «Tu fiesta» del cliente y «Contestar» del profesional.
      ...(isSsrBuild ? {} : { input: { index: path.resolve(__dirname, "index.html"), invitacion: path.resolve(__dirname, "invitacion.html"), "mi-fiesta": path.resolve(__dirname, "mi-fiesta.html"), contestar: path.resolve(__dirname, "contestar.html") } }),
      output: {
        // Sufijo de versión en TODOS los nombres (17 oct 2026): durante un
        // deploy, navegadores que pidieron los /assets nuevos antes de que
        // estuvieran servidos recibieron 404 con caché de un año (immutable) y
        // se quedaron con la web sin estilos ni JS. Cambiar el patrón da URLs
        // nuevas a todo y deja atrás esos 404 guardados. Si vuelve a pasar,
        // subir el sufijo (r3, r4...).
        // Solo en la build del navegador: la de prerender (--ssr) tiene que
        // seguir generando dist-ssr/entry-prerender.js con ese nombre exacto.
        ...(isSsrBuild ? {} : {
          entryFileNames: 'assets/[name]-[hash]-r2.js',
          chunkFileNames: 'assets/[name]-[hash]-r2.js',
        }),
        // Las imágenes y fuentes SÍ llevan -r2 también en la build de prerender:
        // el HTML prerenderizado enlaza los nombres de esa build, y sin el sufijo
        // apuntaban a /assets/bento-*.jpg y al logo, que no existen (404 en la
        // portada, /sobre-nosotros y /soporte; Ahrefs 14 dic, 5 imágenes rotas).
        assetFileNames: 'assets/[name]-[hash]-r2[extname]',
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return;
          // pdf-vendor (html2pdf/jspdf/html2canvas) and motion-vendor
          // (framer-motion) are deliberately NOT split into shared vendor
          // chunks here. Grouping them as "vendor" made Rollup treat them as
          // common dependencies that every lazy route's dynamic import
          // resolves together — so /auth was pulling in the contracts PDF
          // generator (only used by the dashboard's ContractView) before its
          // own content could paint. Leaving them unbundled lets each one
          // fall into the chunk of whichever page actually imports it
          // (ContractView already lazy-loads html2pdf.js itself).
          // Desbloqueo de audio de iPhone (5 dic 2026): módulo diminuto que el
          // botón del asistente llama en el mismo toque. Fuera del paquete
          // grande, y compartido con el SDK para que reutilice el audio ya
          // desbloqueado.
          if (/@elevenlabs\/client\/dist\/platform\/web\/(audioUnlock|compatibility)\.js$/.test(id)) {
            return 'voz-desbloqueo';
          }
          // SDK de voz de ElevenLabs: solo se descarga al pulsar el botón del asistente.
          if (id.includes('@elevenlabs/') || id.includes('livekit-client')) {
            return 'voz-elevenlabs';
          }
          if (id.includes('lucide-react')) {
            return 'icons-vendor';
          }
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/') || id.includes('react-router')) {
            return 'react-vendor';
          }
          if (id.includes('@radix-ui')) {
            return 'radix-vendor';
          }
          if (id.includes('@supabase')) {
            return 'supabase-vendor';
          }
          if (id.includes('@tanstack/react-query')) {
            return 'query-vendor';
          }
        },
      },
    },
  },
  plugins: [react(), rutasInvitacion(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // Ver manualChunks y src/components/AgenteVoz.tsx.
      "elevenlabs-audio-unlock": path.resolve(__dirname, "./node_modules/@elevenlabs/client/dist/platform/web/audioUnlock.js"),
      "sonner": path.resolve(__dirname, "./src/lib/sonner-shim.ts"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));
