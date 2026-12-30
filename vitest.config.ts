import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { readdirSync, readFileSync } from "fs";

// Los tests cuya primera línea es `// @vitest-environment node` corren sin navegador simulado,
// que es lo que más tarda (jsdom era la mitad del tiempo total). Vitest 5 dejó de leer esa marca
// sin avisar y volvió a crear un navegador por archivo, así que la leemos aquí (30 dic 2026).
// Un test nuevo sin marca funciona igual, solo que más lento.
const sinNavegador = ["src", "supabase"].flatMap((raiz) =>
  readdirSync(path.resolve(__dirname, raiz), { recursive: true, encoding: "utf8" })
    .filter((f) => /\.(test|spec)\.tsx?$/.test(f))
    .map((f) => `${raiz}/${f.split(path.sep).join("/")}`)
    .filter((f) => readFileSync(path.resolve(__dirname, f), "utf8").startsWith("// @vitest-environment node")),
);

// `vmThreads` reutiliza el navegador simulado entre archivos (cada uno sigue aislado) y baja la
// batería de 80 s a unos 15. Estos tres mezclan objetos de Node y del navegador y ahí fallan:
// se quedan en el modo clásico. Si un test nuevo solo falla con vmThreads, va en esta lista.
const modoClasico = [
  "src/lib/borradorSolicitud.test.ts",
  "src/components/concurso/ReproductorEscucha.test.tsx",
  "src/components/tablon/PublicarAnuncio.test.tsx",
];

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    // 5 s por defecto se queda corto cuando el ordenador va cargado: el asistente
    // de bienvenida tarda más de 1 s solo en montarse y un test inestable bloquea
    // deploy-prod.sh (28 oct 2026).
    testTimeout: 20000,
    // Valores falsos a propósito: hay páginas que crean el cliente de Supabase
    // al importarse y sin URL revientan. En CI no hay .env, y en local así los
    // tests nunca pueden tocar la base de producción.
    env: {
      VITE_SUPABASE_URL: "http://localhost:54321",
      VITE_SUPABASE_PUBLISHABLE_KEY: "clave-falsa-de-test",
    },
    projects: [
      { extends: true, test: { name: "logica", pool: "threads", environment: "node", include: sinNavegador } },
      {
        extends: true,
        test: {
          name: "pantallas",
          pool: "vmThreads",
          // Recicla el proceso si engorda: el Mac tiene 16 GB y suele ir cargado.
          vmMemoryLimit: "1GB",
          environment: "jsdom",
          setupFiles: ["./src/test/setup.ts"],
          include: ["src/**/*.{test,spec}.{ts,tsx}", "supabase/**/*.{test,spec}.{ts,tsx}"],
          exclude: [...configDefaults.exclude, ...sinNavegador, ...modoClasico],
        },
      },
      {
        extends: true,
        test: { name: "clasico", pool: "threads", environment: "jsdom", setupFiles: ["./src/test/setup.ts"], include: modoClasico },
      },
    ],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
