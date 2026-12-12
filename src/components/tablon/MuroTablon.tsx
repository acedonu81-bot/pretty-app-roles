import { useState } from 'react';
import { Briefcase, Handshake, Speaker, PartyPopper, Plus, MapPin } from 'lucide-react';
import { TIPOS_ANUNCIO, type TipoAnuncio } from '@/lib/tablon';
import { useTablon } from '@/hooks/useTablon';
import TarjetaAnuncio from './TarjetaAnuncio';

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
}

export default function MuroTablon({ usuarioId, onContactar, onPublicar, onVerPlan, onRegistro, extraSiguiendo, soloSigoInicial = false }: MuroTablonProps) {
  const [tipo, setTipo] = useState<TipoAnuncio | null>(null);
  const [ciudad, setCiudad] = useState<string | null>(null);
  const [soloSigo, setSoloSigo] = useState(soloSigoInicial && !!usuarioId);
  const { anuncios, cargando, alternar } = useTablon({ tipo, ciudad, soloSigo });
  const publicar = (t?: TipoAnuncio) => (usuarioId ? onPublicar(t) : onRegistro());

  return (
    <div>
      <style>{`@keyframes tablon-zoom{to{transform:scale(1.12)}}`}</style>

      <div className="rounded-[20px] bg-white p-3 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
        <button type="button" onClick={() => publicar()} className="w-full text-left rounded-full px-4 py-3 text-sm" style={{ background: '#f5f2ec', color: '#777' }}>
          ¿Qué necesitas o qué ofreces?
        </button>
        <div className="grid grid-cols-4 gap-2 mt-2.5">
          {TIPOS_ANUNCIO.map(t => {
            const I = ICONOS[t.id];
            return (
              <button key={t.id} type="button" onClick={() => publicar(t.id)} aria-label={`Publicar ${t.label}`}
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-2xl px-1 py-2.5 text-[11.5px] sm:text-[13px] font-extrabold text-white transition-transform hover:-translate-y-0.5"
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

      <div className="flex flex-wrap items-center gap-3 mb-3 text-[12.5px]" style={{ color: '#4b5563' }}>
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
      </div>

      {cargando && anuncios.length === 0 ? (
        <div className="space-y-3">{[0, 1, 2].map(n => <div key={n} className="h-36 rounded-[20px] animate-pulse" style={{ background: 'rgba(0,0,0,0.05)' }} />)}</div>
      ) : anuncios.length === 0 ? (
        <div className="rounded-[20px] bg-white px-6 py-10 text-center">
          <p className="font-extrabold" style={{ color: '#111' }}>Todavía no hay anuncios{tipo ? ' de este tipo' : ''}{ciudad ? ` en ${ciudad}` : ''}.</p>
          <p className="text-sm mt-1" style={{ color: '#6b7280' }}>Trabajos, colaboraciones, equipo y eventos de la gente del sector.</p>
          <button type="button" onClick={() => publicar(tipo ?? undefined)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold" style={{ background: '#D4AF37', color: '#111' }}>
            <Plus size={16} /> Publica el primero
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {anuncios.map(a => (
            <TarjetaAnuncio key={a.id} anuncio={a} conSesion={!!usuarioId}
              onContactar={onContactar} onVerPlan={onVerPlan} onRegistro={onRegistro} onAlternar={alternar} />
          ))}
        </div>
      )}

      {soloSigo && extraSiguiendo}
    </div>
  );
}
