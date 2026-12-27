import { appSinVenta } from '@/lib/pagos';
import MenuDenunciar from '@/components/MenuDenunciar';
import { useState } from 'react';
import { Calendar, Euro, Heart, Lock, Clock, MapPin, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { infoTipoAnuncio, type Anuncio } from '@/lib/tablon';
import { fotoOptimizada } from '@/lib/imagen';

export const fotoTablon = (path: string | null) =>
  path ? (/^https?:\/\//.test(path) ? path : supabase.storage.from('tablon').getPublicUrl(path).data.publicUrl) : null;

const hace = (iso: string) => {
  const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'ayer' : `hace ${d} días`;
};

const fechaCorta = (f: string, hora: string | null) => {
  const d = new Date(`${f}T12:00:00`);
  const txt = d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '');
  return `${txt.charAt(0).toUpperCase()}${txt.slice(1)}${hora ? ` · ${hora.slice(0, 5)}` : ''}`;
};

interface Props {
  anuncio: Anuncio;
  conSesion: boolean;
  onContactar: (userId: string, nombre: string) => void;
  onVerPlan: () => void;
  onRegistro: () => void;
  onAlternar: (id: string, que: 'megusta' | 'voy') => void;
  /** Autor o admin. */
  onRetirar?: (id: string) => void;
}

export default function TarjetaAnuncio({ anuncio: a, conSesion, onContactar, onVerPlan, onRegistro, onAlternar, onRetirar }: Props) {
  const [confirmar, setConfirmar] = useState(false);
  const info = infoTipoAnuncio(a.tipo);
  const color = info?.color ?? '#6b7280';
  const foto = fotoTablon(a.foto_path);
  const nombre = a.autor_nombre ?? 'Profesional';
  const conSesionO = (fn: () => void) => () => (conSesion ? fn() : onRegistro());

  // Los eventos pasados se quedan una semana en el tablón (14 dic 2026): se ven, ya no se apunta nadie.
  const celebrado = a.tipo === 'evento' && !!a.fecha_evento && a.fecha_evento < new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });

  const denuncia = a.mio ? null : (
    <MenuDenunciar tipo="anuncio" contentId={a.id} userId={a.bloqueado ? null : a.autor_id} nombre={a.bloqueado ? 'esta persona' : nombre} texto icono={14}
      className="inline-flex items-center gap-1 text-xs py-2" style={{ color: '#6b7280' }} />
  );

  let accion: JSX.Element | null = null;
  if (celebrado) {
    accion = (
      <span className="ml-auto rounded-full px-4 py-2.5 text-sm font-extrabold" style={{ background: '#f1f5f9', color: '#475569' }}>
        Ya celebrado{a.voy > 0 ? ` · ${a.voy} ${a.voy === 1 ? 'apuntado' : 'apuntados'}` : ''}
      </span>
    );
  } else if (!a.mio && a.tipo !== 'publicacion') {
    if (a.tipo === 'trabajo' && a.pronto) {
      accion = (
        <button type="button" aria-disabled="true" className="ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-extrabold cursor-default"
          style={{ background: '#eef2ff', color: '#1d4ed8' }}>
          <Clock size={15} /> Disponible pronto
        </button>
      );
    } else if (a.tipo === 'trabajo' && a.bloqueado && appSinVenta()) {
      accion = <span className="ml-auto inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: '#4b5563' }}><Lock size={15} /> No disponible en tu cuenta</span>;
    } else if (a.tipo === 'trabajo' && a.bloqueado) {
      accion = (
        <button type="button" onClick={conSesionO(onVerPlan)} className="ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-extrabold transition-transform hover:scale-105"
          style={{ background: '#111', color: '#F5D76E' }}>
          <Lock size={15} /> Contestar con Profesional
        </button>
      );
    } else if (a.tipo === 'evento') {
      accion = (
        <button type="button" onClick={conSesionO(() => onAlternar(a.id, 'voy'))} aria-pressed={a.yo_voy}
          className="ml-auto rounded-full px-4 py-2.5 text-sm font-extrabold transition-transform hover:scale-105"
          style={a.yo_voy ? { background: '#D4AF37', color: '#111' } : { background: color, color: '#fff' }}>
          Voy · <i>{a.voy}</i>
        </button>
      );
    } else if (a.autor_id) {
      const autor = a.autor_id;
      accion = (
        <button type="button" onClick={conSesionO(() => onContactar(autor, nombre))}
          className="ml-auto rounded-full px-4 py-2.5 text-sm font-extrabold text-white transition-transform hover:scale-105" style={{ background: color }}>
          {a.tipo === 'trabajo' ? 'Contestar' : 'Me interesa'}
        </button>
      );
    }
  }

  return (
    <article id={`tablon-${a.id}`} className="rounded-[20px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)] transition-transform hover:-translate-y-0.5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
      style={a.tipo === 'trabajo' ? { border: '2px solid rgba(37,99,235,0.2)' } : undefined}>
      <div className="flex items-center gap-2.5">
        {a.bloqueado ? (
          <>
            <span aria-hidden="true" className="w-10 h-10 rounded-full flex-none blur-[5px]" style={{ background: 'linear-gradient(135deg,#94a3b8,#cbd5e1)' }} />
            <div className="flex-1 min-w-0 text-[13px]">
              <span aria-hidden="true" className="block font-bold blur-[5px] select-none" style={{ color: '#111' }}>Nombre oculto</span>
              <small className="block text-[11px]" style={{ color: '#888' }}>{a.ciudad} · {hace(a.created_at)}</small>
            </div>
          </>
        ) : (
          <>
            {a.autor_foto
              ? <img src={fotoOptimizada(a.autor_foto, 96)} alt="" className="w-10 h-10 rounded-full object-cover flex-none" />
              : <span aria-hidden="true" className="w-10 h-10 rounded-full flex-none grid place-items-center font-black text-white" style={{ background: 'linear-gradient(135deg,#D4AF37,#F5D76E)' }}>{nombre.charAt(0)}</span>}
            <div className="flex-1 min-w-0 text-[13px]">
              {a.autor_id ? <a href={`/p/${a.autor_id}`} className="block font-bold truncate" style={{ color: '#111' }}>{nombre}</a> : <b className="block truncate">{nombre}</b>}
              <small className="block text-[11px]" style={{ color: '#888' }}>{a.ciudad ? `${a.ciudad} · ` : ''}{hace(a.created_at)}</small>
            </div>
          </>
        )}
        {info && <span className="text-[10px] font-extrabold uppercase rounded-full px-2.5 py-1 text-white" style={{ background: color }}>{info.label}</span>}
        {a.estado === 'pendiente' && <span className="text-[10px] font-extrabold uppercase rounded-full px-2.5 py-1" style={{ background: '#FEF3C7', color: '#8B6A00' }}>En revisión</span>}
        {a.estado === 'rechazado' && <span className="text-[10px] font-extrabold uppercase rounded-full px-2.5 py-1" style={{ background: '#FEE2E2', color: '#B91C1C' }}>No aprobado</span>}
      </div>

      {a.titulo && <h3 className="text-base font-extrabold mt-3 mb-1" style={{ color: '#111', fontFamily: 'Inter, system-ui, sans-serif' }}>{a.titulo}</h3>}
      <p className="text-[13.5px] leading-relaxed whitespace-pre-line" style={{ color: '#4b5563', marginTop: a.titulo ? 0 : 10 }}>{a.texto}</p>

      {(a.precio || a.fecha_evento) && a.tipo !== 'publicacion' && (
        <div className="flex flex-wrap gap-2 mt-2.5">
          {a.precio && <span className="inline-flex items-center gap-1 text-xs font-extrabold rounded-lg px-2.5 py-1.5" style={{ background: '#eef4ff', color: '#1d4ed8' }}><Euro size={13} />{a.precio.replace(/\s*€$/, '')} €</span>}
          {a.fecha_evento && <span className="inline-flex items-center gap-1 text-xs font-extrabold rounded-lg px-2.5 py-1.5" style={{ background: '#eef4ff', color: '#1d4ed8' }}><Calendar size={13} />{fechaCorta(a.fecha_evento, a.hora)}</span>}
        </div>
      )}

      {/* La foto se ve entera: con altura fija, un retrato o un cartel vertical salían sin cabeza. */}
      {foto && (
        <div className="relative mt-3 overflow-hidden rounded-2xl" style={{ background: '#111' }}>
          <img src={foto} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-60" />
          <img src={foto} alt="" loading="lazy" className="relative block w-full h-auto max-h-[480px] object-contain" />
          {a.tipo === 'evento' && a.ciudad && (
            <em className="absolute left-2.5 bottom-2.5 not-italic inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold" style={{ background: '#D4AF37', color: '#111' }}>
              <MapPin size={12} /> {a.ciudad}
            </em>
          )}
        </div>
      )}

      {a.tipo !== 'publicacion' && (
        <div className="flex items-center gap-4 mt-3 text-[13px]">
          <button type="button" aria-label="Me gusta" aria-pressed={a.yo_megusta} onClick={conSesionO(() => onAlternar(a.id, 'megusta'))}
            className="inline-flex items-center gap-1.5" style={{ color: a.yo_megusta ? '#DB2777' : '#374151', fontWeight: a.yo_megusta ? 800 : 500 }}>
            <Heart size={16} fill={a.yo_megusta ? 'currentColor' : 'none'} /> <i>{a.megusta}</i>
          </button>
          {denuncia}
          {accion}
        </div>
      )}

      {a.tipo === 'publicacion' && denuncia && <div className="flex mt-2">{denuncia}</div>}

      {onRetirar && (
        <div className="flex items-center justify-end gap-3 mt-2 text-xs" style={{ color: '#6b7280' }}>
          {confirmar ? (
            <>
              <span>¿Borrar este anuncio?</span>
              <button type="button" onClick={() => onRetirar(a.id)} className="font-extrabold" style={{ color: '#B91C1C' }}>Sí, borrar</button>
              <button type="button" onClick={() => setConfirmar(false)} className="font-bold">No</button>
            </>
          ) : (
            <button type="button" aria-label="Borrar anuncio" onClick={() => setConfirmar(true)} className="inline-flex items-center gap-1">
              <Trash2 size={13} /> Borrar
            </button>
          )}
        </div>
      )}
    </article>
  );
}
