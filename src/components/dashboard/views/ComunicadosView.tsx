import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Megaphone } from 'lucide-react';
import { useComunicados } from '@/hooks/useComunicados';
import LineaTemporal, { type FiltroNovedades } from '@/components/comunicados/LineaTemporal';
import { useAuth } from '@/hooks/useAuth';
import { useTablonNuevos } from '@/hooks/useTablonNuevos';
import { useFeedAlert } from '@/hooks/useFeedAlert';
import CompartirComunicado from '@/components/comunicados/CompartirComunicado';
import ComunicadoInteraccion from '@/components/comunicados/ComunicadoInteraccion';
import {
  CuerpoConMenciones, MetaComunicado, ORO, Portada, StatsComunicado, TituloComunicado,
} from '@/components/comunicados/ComunicadoPartes';
import { type Comunicado, esEnlaceInterno, enlaceEnPanel, slugNovedad } from '@/lib/comunicados';

// Página del tablón de comunicados (6 nov 2026): panel grande con todos los
// vigentes y, al pulsar uno, su propia página (como la del concurso), sin
// ventanas emergentes ni desplegables. El detalle vive en ?comunicado=<id>,
// así el botón atrás, un enlace o un aviso de la campana funcionan igual.

const TABLON = '/dashboard?view=comunicados';

// Tablón de la Comunidad (13 dic 2026): sustituye al filtro "Siguiendo", que
// queda como casilla dentro del tablón.
const ComunidadTablon = lazy(() => import('@/components/tablon/ComunidadTablon'));

export default function ComunicadosView({ onNavigate, onMessage, filtroInicial = 'todo' }: { onNavigate?: (view: string) => void; onMessage?: (userId: string, nombre: string) => void; filtroInicial?: FiltroNovedades }) {
  const { user } = useAuth();
  const { nuevos: tablonNuevos, marcarVisto: marcarTablonVisto } = useTablonNuevos(user?.id);
  // Entrar en Novedades apaga el verde del menú (17 dic 2026: se quedaba encendido
  // hasta abrir la pestaña Comunidad). El punto de la pestaña se conserva en esta
  // visita para saber dónde mirar.
  const [tablonNuevoAlEntrar, setTablonNuevoAlEntrar] = useState(false);
  useEffect(() => {
    if (tablonNuevos > 0) { setTablonNuevoAlEntrar(true); marcarTablonVisto(); }
  }, [tablonNuevos, marcarTablonVisto]);
  const navigate = useNavigate();
  const location = useLocation();
  const { lista, leidos, inter, setInter, marcarLeido, cargado } = useComunicados(60);
  const id = useMemo(() => new URLSearchParams(location.search).get('comunicado'), [location.search]);
  const abierto = id ? lista.find(c => c.id === id) : undefined;

  useEffect(() => { if (abierto) marcarLeido(abierto); }, [abierto, marcarLeido]);
  useEffect(() => { window.scrollTo?.({ top: 0 }); }, [id]);
  // El verde del menú "Novedades" también cuenta lo de la gente que sigues. Solo lo
  // apagaba la pantalla antigua del feed, así que se quedaba encendido (13 dic 2026).
  const { marcarVisto: marcarFeedVisto } = useFeedAlert(user?.id);
  useEffect(() => { if (user?.id) void marcarFeedVisto(); }, [user?.id, marcarFeedVisto]);

  const irA = (url: string) => {
    if (esEnlaceInterno(url)) navigate(enlaceEnPanel(url));
    else window.open(url, '_blank', 'noopener,noreferrer');
  };

  // ── Detalle ────────────────────────────────────────────────────────────
  if (id) {
    return (
      <div className={`mx-auto w-full px-1 py-2 sm:px-2 space-y-4 ${abierto && (abierto.video_url || abierto.imagen_url) ? 'max-w-3xl md:max-w-6xl' : 'max-w-3xl'}`}>
        <button onClick={() => navigate(TABLON)} className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: '#8B6A00' }}>
          <ArrowLeft size={16} /> Todos los comunicados
        </button>

        {!cargado && <div className="h-64 rounded-2xl animate-pulse" style={{ background: 'rgba(0,0,0,0.05)' }} />}

        {cargado && !abierto && (
          <div className="rounded-2xl p-8 text-center" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)' }}>
            <p className="font-semibold mb-1" style={{ color: '#111827' }}>Este comunicado ya no está disponible.</p>
            <p className="text-sm" style={{ color: '#6b7280' }}>Puede que haya caducado o que no sea para tu categoría.</p>
          </div>
        )}

        {abierto && (
          <article className="rounded-2xl overflow-hidden md:overflow-visible md:flex md:items-start" style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.3)' }}>
            {/* Móvil: imagen arriba y texto debajo. Tablet y ordenador: imagen a la izquierda, texto a la derecha. */}
            {(abierto.video_url || abierto.imagen_url) && (
              <div className="md:w-5/12 md:shrink-0 md:sticky md:top-4 md:rounded-l-2xl overflow-hidden flex items-start justify-center" style={{ background: abierto.video_url ? '#000' : '#FBF3DD' }}>
                {abierto.video_url ? (
                  <video src={abierto.video_url} controls playsInline poster={abierto.imagen_url ?? undefined} className="w-full max-h-[70vh] md:max-h-[85vh] bg-black" />
                ) : (
                  <img src={abierto.imagen_url!} alt={abierto.titulo} className="w-full max-h-[70vh] md:max-h-[85vh] object-contain" />
                )}
              </div>
            )}
            <div className="p-5 sm:p-7 space-y-4 md:flex-1 md:min-w-0">
              <MetaComunicado c={abierto} />
              <p role="heading" aria-level={1} className="text-2xl font-bold leading-[1.3]" style={{ color: '#111827' }}>{abierto.titulo}</p>
              {abierto.cuerpo.trim() && <CuerpoConMenciones cuerpo={abierto.cuerpo} grande colapsable />}
              {abierto.cta_url && (
                <button onClick={() => irA(abierto.cta_url!)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold" style={{ background: ORO, color: '#1f2937' }}>
                  {abierto.cta_texto || 'Ver más'} <ChevronRight size={15} />
                </button>
              )}
              <CompartirComunicado titulo={abierto.titulo} url={`https://xpeak.es/novedades/${slugNovedad(abierto.titulo, abierto.id)}`} />
              <div className="pt-4" style={{ borderTop: '1px solid rgba(0,0,0,0.07)' }}>
                <ComunicadoInteraccion c={abierto} inter={inter[abierto.id]}
                  onCambio={i => setInter(m => ({ ...m, [abierto.id]: i }))} />
              </div>
            </div>
          </article>
        )}
      </div>
    );
  }

  // ── Tablón ─────────────────────────────────────────────────────────────
  const abrir = (c: Comunicado) => {
    marcarLeido(c);
    if (!c.cuerpo.trim() && !c.video_url && !c.encuesta_opciones?.length && c.cta_url) { irA(c.cta_url); return; }
    navigate(`${TABLON}&comunicado=${c.id}`);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-1 py-2 sm:px-2 space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5" style={{ color: '#1f2937' }}>
          <Megaphone size={26} style={{ color: '#8B6A00' }} /> Novedades
        </h1>
        <p className="text-sm mt-1" style={{ color: '#6b7280' }}>Lo último de XPEAK, del sector y de la comunidad, en un solo sitio.</p>
        <p className="text-xs mt-1.5" style={{ color: '#6b7280' }}>
          Cómo se marcan como leídas: una novedad cuenta como leída en cuanto la abres, y entonces desaparece su etiqueta «Nuevo». El punto verde del menú se apaga al entrar aquí; el de la pestaña Comunidad te indica dónde hay anuncios nuevos durante esta visita.
        </p>
      </div>

      {!cargado && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map(n => <div key={n} className="h-72 rounded-2xl animate-pulse" style={{ background: 'rgba(0,0,0,0.05)' }} />)}
        </div>
      )}

      {cargado && (
        <LineaTemporal lista={lista} inter={inter} leidos={leidos} filtroInicial={filtroInicial}
          hrefDe={c => `${TABLON}&comunicado=${c.id}`}
          comunidadNuevo={tablonNuevoAlEntrar}
          comunidad={(
            <Suspense fallback={<p className="text-sm animate-pulse p-6" style={{ color: '#6b7280' }}>Cargando…</p>}>
              <div>
                <ComunidadTablon onMessage={onMessage} onNavigate={onNavigate} soloSigoInicial={filtroInicial === 'siguiendo'} />
              </div>
            </Suspense>
          )} />
      )}
    </div>
  );
}
