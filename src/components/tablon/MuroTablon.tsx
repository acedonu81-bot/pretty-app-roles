import { useEffect, useState } from 'react';
import { Briefcase, Handshake, Speaker, PartyPopper, Plus, MapPin } from 'lucide-react';
import { TIPOS_ANUNCIO, fiestasDelFinde, ultimoCelebrado, circulosDeFiestas, type TipoAnuncio } from '@/lib/tablon';
import { useTablon } from '@/hooks/useTablon';
import { useBloqueados } from '@/hooks/useBloqueados';
import { useAncho } from '@/hooks/useAncho';
import TarjetaAnuncio from './TarjetaAnuncio';
import CirculosFiestas from './CirculosFiestas';
import EnDirecto from './EnDirecto';
import FiestasFinde from './FiestasFinde';
import PodioCompacto from './PodioCompacto';
import TodasSesiones from './TodasSesiones';
import UltimosTrabajos from './UltimosTrabajos';

const ICONOS: Record<TipoAnuncio, typeof Briefcase> = { trabajo: Briefcase, colaboracion: Handshake, equipo: Speaker, evento: PartyPopper };
const CIUDADES = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Málaga'];

export interface MuroTablonProps {
  usuarioId: string | null;
  onContactar: (userId: string, nombre: string) => void;
  onPublicar: (tipo?: TipoAnuncio) => void;
  onVerPlan: () => void;
  onRegistro: () => void;
  /** Debajo de "Solo a quien sigo" (las publicaciones del antiguo feed). */
  extraSiguiendo?: React.ReactNode;
  soloSigoInicial?: boolean;
  esAdmin?: boolean;
}

export default function MuroTablon({ usuarioId, onContactar, onPublicar, onVerPlan, onRegistro, extraSiguiendo, soloSigoInicial = false, esAdmin = false }: MuroTablonProps) {
  const [tipo, setTipo] = useState<TipoAnuncio | null>(null);
  const [ciudad, setCiudad] = useState<string | null>(null);
  const [soloSigo, setSoloSigo] = useState(soloSigoInicial && !!usuarioId);
  const { anuncios: todos, cargando, alternar, retirar, recargar } = useTablon({ tipo, ciudad, soloSigo });
  const bloqueados = useBloqueados(usuarioId);
  const anuncios = todos.filter(a => !a.autor_id || !bloqueados.has(a.autor_id));
  // Aparte del muro: los círculos y el finde no dependen del filtro por tipo.
  const eventosTodos = useTablon({ tipo: 'evento', ciudad, soloSigo: false });
  const eventos = { ...eventosTodos, anuncios: eventosTodos.anuncios.filter(a => !a.autor_id || !bloqueados.has(a.autor_id)) };
  const publicar = (t?: TipoAnuncio) => (usuarioId ? onPublicar(t) : onRegistro());
  const ancho = useAncho(1100);
  // El botón flotante solo sale al bajar del cuadro de publicar de arriba (que ya tiene
  // sus botones): en la primera pantalla tapaba la tarjeta "Últimos trabajos pedidos".
  const [flotante, setFlotante] = useState(false);
  useEffect(() => {
    const alScroll = () => setFlotante(window.scrollY > 700);
    alScroll();
    window.addEventListener('scroll', alScroll, { passive: true });
    return () => window.removeEventListener('scroll', alScroll);
  }, []);
  const finde = fiestasDelFinde(eventos.anuncios, new Date());

  const [irA, setIrA] = useState<string | null>(null);
  useEffect(() => {
    if (!irA) return;
    const el = document.getElementById(`tablon-${irA}`);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); setIrA(null); }
  }, [irA, anuncios]);
  const ir = (id: string) => { setTipo(null); setIrA(id); };
  const voy = async (id: string) => {
    if (!usuarioId) return onRegistro();
    await eventos.alternar(id, 'voy');
    void recargar();
  };
  const borrar = async (id: string) => { if (await retirar(id)) void eventos.recargar(); };

  const fiestas = <FiestasFinde fiestas={finde} celebrado={ultimoCelebrado(eventos.anuncios, new Date())} tira={!ancho} onVoy={voy} onPublicar={() => publicar('evento')} />;
  const podio = <PodioCompacto viewerId={usuarioId ?? undefined} onRegistro={onRegistro} />;
  const sesiones = <TodasSesiones viewerId={usuarioId ?? undefined} onRegistro={onRegistro} />;
  const trabajos = <UltimosTrabajos conSesion={!!usuarioId} onRegistro={onRegistro} />;
  const tarjetas = anuncios.map(a => (
    <TarjetaAnuncio key={a.id} anuncio={a} conSesion={!!usuarioId}
      onContactar={onContactar} onVerPlan={onVerPlan} onRegistro={onRegistro} onAlternar={alternar}
      onRetirar={a.tipo !== 'publicacion' && (a.mio || esAdmin) ? borrar : undefined} />
  ));
  // En móvil el finde y el podio van entre los anuncios.
  if (!ancho) {
    tarjetas.splice(Math.min(3, tarjetas.length), 0, <div key="podio" className="space-y-3">{podio}{sesiones}</div>);
    tarjetas.splice(Math.min(1, anuncios.length), 0, <div key="finde">{fiestas}</div>);
    tarjetas.unshift(<div key="trabajos" className="empty:hidden">{trabajos}</div>);
  }

  return (
    <div className={ancho ? '' : 'mx-auto max-w-2xl'}>
      <style>{`@keyframes tablon-zoom{to{transform:scale(1.12)}}@keyframes tablon-flow{to{background-position:300% 0}}@media (prefers-reduced-motion:reduce){[style*="tablon-flow"]{animation:none!important}}`}</style>

      {!ancho && <div className="mb-3 empty:hidden"><EnDirecto /></div>}
      <CirculosFiestas fiestas={circulosDeFiestas(eventos.anuncios, new Date())} onPublicar={() => publicar('evento')} onIr={ir} />

      <div className={ancho ? 'grid grid-cols-[250px_minmax(0,1fr)_300px] gap-[18px] items-start text-left' : ''}>
      {ancho && (
        <aside className="space-y-3.5">
          <div className="rounded-[20px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
            <h2 className="flex items-center gap-1.5 text-[14px] font-extrabold mb-2.5" style={{ color: '#111' }}><MapPin size={15} /> Ciudad</h2>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ciudad">
              {[null, ...CIUDADES].map(c => (
                <button key={c ?? 'todas'} type="button" onClick={() => setCiudad(c)} aria-pressed={ciudad === c}
                  className="rounded-full px-3 py-1.5 text-xs font-bold" style={ciudad === c ? { background: '#111', color: '#fff' } : { background: '#f3f1ec', color: '#111' }}>
                  {c ?? 'Todas'}
                </button>
              ))}
            </div>
            {usuarioId && (
              <label className="flex items-center gap-1.5 mt-3 text-[12.5px]" style={{ color: '#4b5563' }}>
                <input type="checkbox" checked={soloSigo} onChange={e => setSoloSigo(e.target.checked)} /> Solo a quien sigo
              </label>
            )}
          </div>
          {podio}
          {sesiones}
        </aside>
      )}
      <div className="min-w-0">

      <div className="rounded-[20px] bg-white p-3 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
        <button type="button" onClick={() => publicar()} className="w-full text-left rounded-full px-4 py-3 text-sm" style={{ background: '#f5f2ec', color: '#777' }}>
          ¿Qué necesitas o qué ofreces?
        </button>
        {/* flex y no 4 columnas iguales: "Colaboración" no cabe en un cuarto de un móvil. */}
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {TIPOS_ANUNCIO.map(t => {
            const I = ICONOS[t.id];
            return (
              <button key={t.id} type="button" onClick={() => publicar(t.id)} aria-label={`Publicar ${t.label}`}
                className="flex-auto flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-2xl px-1 py-2.5 text-[11.5px] sm:text-[13px] font-extrabold text-white transition-transform hover:-translate-y-0.5"
                style={{ background: t.color }}>
                <I size={19} /> <span>{t.corto}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto py-3 [scrollbar-width:none]" role="group" aria-label="Filtrar anuncios">
        {[{ id: null, label: 'Todos' } as const, ...TIPOS_ANUNCIO].map(t => {
          const on = tipo === t.id;
          return (
            <button key={t.id ?? 'todos'} type="button" onClick={() => setTipo(t.id)} aria-pressed={on}
              className="whitespace-nowrap rounded-full px-3.5 py-2 text-[12.5px] font-bold"
              style={on ? { background: '#111', color: '#fff' } : { background: '#fff', color: '#111' }}>
              {t.label}
            </button>
          );
        })}
      </div>

      {!ancho && <div className="flex flex-wrap items-center gap-3 mb-3 text-[12.5px]" style={{ color: '#4b5563' }}>
        <label className="inline-flex items-center gap-1.5">
          <MapPin size={14} />
          <select value={ciudad ?? ''} onChange={e => setCiudad(e.target.value || null)} aria-label="Ciudad"
            className="rounded-full bg-white px-3 py-1.5 font-bold" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
            <option value="">Todas las ciudades</option>
            {CIUDADES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        {usuarioId && (
          <label className="inline-flex items-center gap-1.5">
            <input type="checkbox" checked={soloSigo} onChange={e => setSoloSigo(e.target.checked)} /> Solo a quien sigo
          </label>
        )}
      </div>}

      {cargando && anuncios.length === 0 ? (
        <div className="space-y-3">{[0, 1, 2].map(n => <div key={n} className="h-36 rounded-[20px] animate-pulse" style={{ background: 'rgba(0,0,0,0.05)' }} />)}</div>
      ) : anuncios.length === 0 ? (
        <div className="space-y-3">
        <div className="rounded-[20px] bg-white px-6 py-10 text-center">
          <p className="font-extrabold" style={{ color: '#111' }}>Todavía no hay anuncios{tipo ? ' de este tipo' : ''}{ciudad ? ` en ${ciudad}` : ''}.</p>
          <p className="text-sm mt-1" style={{ color: '#6b7280' }}>Trabajos, colaboraciones, equipo y eventos de la gente del sector.</p>
          <button type="button" onClick={() => publicar(tipo ?? undefined)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold" style={{ background: '#D4AF37', color: '#111' }}>
            <Plus size={16} /> Publica el primero
          </button>
        </div>
          {!ancho && tarjetas}
        </div>
      ) : (
        <div className="space-y-3">{tarjetas}</div>
      )}

      {soloSigo && extraSiguiendo}
      </div>
      {ancho && (
        <aside className="space-y-3.5">
          <EnDirecto />
          {trabajos}
          {fiestas}
        </aside>
      )}
      </div>

      {!ancho && flotante && (
        <button type="button" onClick={() => publicar()}
          className="fixed left-4 bottom-24 z-30 inline-flex items-center gap-1.5 rounded-full px-5 py-3 text-sm font-extrabold shadow-lg"
          style={{ background: '#D4AF37', color: '#111' }}>
          <Plus size={17} /> Publicar
        </button>
      )}
    </div>
  );
}
