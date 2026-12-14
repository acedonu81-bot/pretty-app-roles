import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import type { EstadoSesion } from './BarraSesion';

const pedirBarra = () => import('./BarraSesion');
const BarraSesion = lazy(pedirBarra);

// Reproductor de las sesiones del Concurso DJ que NO se corta al navegar
// (17 oct 2026, petición del usuario: "seguir escuchando la sesión mientras
// navegas por la web"). Vive por encima de las rutas (App.tsx), así que el
// iframe de SoundCloud no se desmonta al cambiar de página. Una sola sesión a
// la vez; elegir otra sustituye a la anterior. El iframe solo se crea al pulsar
// "Escuchar" (gesto del usuario): antes de eso no se carga nada de SoundCloud ni
// sus cookies. La barra (BarraSesion) es propia: SoundCloud y Mixcloud suenan en
// su reproductor, invisible pero dentro de la pantalla y a tamaño normal (en 1x1 px
// no sonaba), y se manejan por postMessage; hearthis y los archivos subidos, con <audio>.
// url = página de SoundCloud (concurso) o, con embedSrc, el iframe ya resuelto de
// cualquier plataforma (sesiones de perfiles: SoundCloud, Mixcloud, HearThis).
// audioSrc = archivo de audio directo (sesiones subidas a XPEAK): suena con un <audio> propio.
// escucha = de quién es el set (perfil de DJ). Con él, la barra también cuenta
// escuchas de 5 minutos (10 nov 2026: antes solo contaban en la ficha del set).
export type Sesion = { url: string; titulo: string; subtitulo?: string; embedSrc?: string; audioSrc?: string; alto?: number; escucha?: { djUserId: string; setUrl: string }; autor?: string; foto?: string | null };
export const claveSesion = (s: Sesion) => s.audioSrc ?? s.embedSrc ?? s.url;
// sonandoReal y alternar: estado y pausa de verdad de lo que hay en la barra (14 dic 2026,
// para la ficha del podio). alternar es null si no se puede pausar desde fuera.
interface Ctx { sesion: Sesion | null; sonando: boolean; sonandoReal: boolean; alternar: (() => void) | null; reproducir: (s: Sesion) => void; cerrar: () => void }

const PARADO: EstadoSesion = { sonando: false, alternar: null, archivo: false };

const ReproductorCtx = createContext<Ctx | null>(null);

export function useReproductorConcurso(): Ctx {
  return useContext(ReproductorCtx) ?? { sesion: null, sonando: false, sonandoReal: false, alternar: null, reproducir: () => {}, cerrar: () => {} };
}

export function ReproductorConcursoProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [estado, setEstado] = useState<EstadoSesion>(PARADO);
  const navigate = useNavigate();

  // Se pide ya, no al dar al play: con la app abierta mientras se publica otra
  // versión, ese archivo desaparece y el play recargaba la app entera (14 dic 2026).
  useEffect(() => { pedirBarra().catch(() => {}); }, []);

  const reproducir = useCallback((s: Sesion) => {
    setSesion(prev => (prev && claveSesion(prev) === claveSesion(s) ? prev : s));
  }, []);
  const cerrar = useCallback(() => { setSesion(null); setEstado(PARADO); }, []);

  useEffect(() => { setEstado(PARADO); }, [sesion && claveSesion(sesion)]); // eslint-disable-line react-hooks/exhaustive-deps

  // Muchos enlaces del sitio son <a href> normales y recargan la página entera,
  // que corta el audio. Mientras suena una sesión, los enlaces internos se
  // convierten en navegación de la propia app (sin recarga). Se respetan los
  // clics con teclas, nueva pestaña, descargas, archivos (.xml, .pdf...) y
  // enlaces externos.
  useEffect(() => {
    if (!sesion) return;
    const base = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
    const alClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      if (a.origin !== window.location.origin) return;
      if (/\.[a-z0-9]{2,5}$/i.test(a.pathname)) return;
      if (a.pathname === window.location.pathname && a.search === window.location.search) return; // ancla en la misma página
      const ruta = (base && a.pathname.startsWith(base) ? a.pathname.slice(base.length) : a.pathname) || '/';
      e.preventDefault();
      navigate(ruta + a.search + a.hash);
    };
    document.addEventListener('click', alClic);
    return () => document.removeEventListener('click', alClic);
  }, [sesion, navigate]);

  const valor = useMemo(() => ({
    sesion, reproducir, cerrar,
    // Con un reproductor incrustado "sonando" significa que está puesto en la barra.
    sonando: estado.archivo ? estado.sonando : !!sesion,
    sonandoReal: estado.sonando,
    alternar: sesion ? estado.alternar : null,
  }), [sesion, reproducir, cerrar, estado]);

  return (
    <ReproductorCtx.Provider value={valor}>
      {children}
      {sesion && (
        <Suspense fallback={null}>
          <BarraSesion key={claveSesion(sesion)} sesion={sesion} onCerrar={cerrar} onEstado={setEstado} />
        </Suspense>
      )}
    </ReproductorCtx.Provider>
  );
}
