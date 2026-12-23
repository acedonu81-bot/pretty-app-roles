import { useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Flag, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { bloquear, denunciar, MOTIVOS_DENUNCIA, type TipoDenuncia } from '@/lib/denuncias';

interface Props {
  tipo: TipoDenuncia;
  contentId: string;
  /** Autor. null en los comentarios anónimos: se denuncian, pero no se sabe a quién bloquear. */
  userId: string | null;
  nombre: string;
  /** Tras bloquear (cerrar la ficha, por ejemplo). */
  onBloqueado?: () => void;
  className?: string;
  style?: CSSProperties;
  /** Tamaño del icono; `texto` añade la palabra al lado. */
  icono?: number;
  texto?: boolean;
}

const QUE: Record<TipoDenuncia, string> = { message: 'esta conversación', review: 'esta reseña', profile: 'este perfil', anuncio: 'esta publicación', comentario: 'este comentario' };

/** Botón de la bandera: denunciar el contenido o bloquear a quien lo publica. */
export default function MenuDenunciar({ tipo, contentId, userId, nombre, onBloqueado, className, style, icono = 14, texto = false }: Props) {
  const { user } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [seguro, setSeguro] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  if (user && user.id === userId) return null;

  const cerrar = () => { setAbierto(false); setSeguro(false); };
  const enviar = async (motivo: string) => {
    if (!user || ocupado) return;
    setOcupado(true);
    const r = await denunciar({ reporterId: user.id, tipo, contentId, userId, motivo });
    setOcupado(false);
    if (r === 'error') { toast.error('No se pudo enviar la denuncia. Inténtalo de nuevo.'); return; }
    toast.success(r === 'ok' ? 'Denuncia enviada. La revisaremos en menos de 24 horas.' : 'Ya lo habías denunciado. Lo estamos revisando.');
    cerrar();
  };
  const bloquearle = async () => {
    if (!user || !userId || ocupado) return;
    setOcupado(true);
    const ok = await bloquear(user.id, userId);
    setOcupado(false);
    if (!ok) { toast.error('No se pudo bloquear. Inténtalo de nuevo.'); return; }
    toast.success(`Has bloqueado a ${nombre}. Puedes desbloquearlo desde Ajustes.`);
    cerrar();
    onBloqueado?.();
  };

  return (
    <>
      <button type="button" aria-label={`Denunciar o bloquear a ${nombre}`} className={className} style={style}
        onClick={e => { e.stopPropagation(); if (user) setAbierto(true); else window.location.assign('/auth'); }}>
        <Flag size={icono} />{texto && <span>Denunciar</span>}
      </button>
      {abierto && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Denunciar o bloquear" onClick={cerrar}
          className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="w-full max-w-sm rounded-2xl p-5" onClick={e => e.stopPropagation()}
            style={{ background: '#fff', color: '#111', marginBottom: 'env(safe-area-inset-bottom)' }}>
            {seguro ? (
              <>
                <p className="text-base font-bold mb-1">¿Bloquear a {nombre}?</p>
                <p className="text-sm mb-4" style={{ color: '#4b5563' }}>Dejarás de ver lo que publica y no podréis escribiros.</p>
                <button type="button" disabled={ocupado} onClick={bloquearle} className="w-full rounded-xl py-3 text-sm font-bold disabled:opacity-50" style={{ background: '#B91C1C', color: '#fff' }}>Sí, bloquear</button>
              </>
            ) : (
              <>
                <p className="text-base font-bold mb-1">Denunciar {QUE[tipo]}</p>
                <p className="text-sm mb-3" style={{ color: '#4b5563' }}>Elige el motivo. La otra persona no sabrá quién ha sido.</p>
                <div className="space-y-1.5">
                  {MOTIVOS_DENUNCIA.map(m => (
                    <button key={m} type="button" disabled={ocupado} onClick={() => enviar(m)}
                      className="w-full text-left rounded-xl px-3.5 py-3 text-sm font-medium disabled:opacity-50" style={{ background: '#f5f4f0' }}>{m}</button>
                  ))}
                </div>
                {userId && (
                  <button type="button" onClick={() => setSeguro(true)} className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-bold"
                    style={{ border: '1px solid rgba(185,28,28,0.35)', color: '#B91C1C' }}><Shield size={15} /> Bloquear a {nombre}</button>
                )}
              </>
            )}
            <button type="button" onClick={cerrar} className="mt-2 w-full rounded-xl py-3 text-sm font-bold" style={{ color: '#4b5563' }}>Cancelar</button>
          </div>
        </div>, document.body)}
    </>
  );
}
