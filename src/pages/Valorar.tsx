import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { CAMPO, ESTILO_CAMPO, ETIQUETA, Estrellas, Opcional, PreguntasOpcionales, PRIMARIO, SIN_RESPUESTAS } from '@/components/resenas/CamposValoracion';
import { ConfirmarResena, EscribirResena } from '@/components/resenas/ResenaPorEnlace';
import { MAX_COMENTARIO } from '../../supabase/functions/_shared/valoracionParticular';

/**
 * Valoración del particular desde el correo del día después (18 dic 2026), sin entrar.
 * El enlace lleva una firma; aquí se ve a quién valora y nada se manda hasta pulsar
 * (POST), para que un antivirus que abra el enlace no valore por el cliente. La reseña
 * entra sin aprobar: pasa por moderación como todas.
 */
type Suya = { rating: number; comment: string | null };
type Info = { nombre: string; foto?: string | null; oficio?: string | null; zona?: string | null; ya: boolean; suya?: Suya | null };
type Estado = 'cargando' | 'pregunta' | 'formulario' | 'enviando' | 'hecho' | 'no' | 'ya' | 'error';

function ValorarReserva({ t }: { t: string | null }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [estado, setEstado] = useState<Estado>('cargando');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [respuestas, setRespuestas] = useState(SIN_RESPUESTAS);
  const [precio, setPrecio] = useState('');
  const [suya, setSuya] = useState<Suya | null>(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!t) { setEstado('error'); return; }
    supabase.functions.invoke('particular-valorar', { body: { t, accion: 'ver' } }).then(({ data, error }) => {
      if (error || !data?.ok) { setEstado('error'); return; }
      setInfo(data as Info);
      setSuya((data as Info).suya ?? null);
      setEstado(data.ya ? 'ya' : 'pregunta');
    });
  }, [t]);

  // «Sí»: la reserva queda cerrada ya, aunque no llegue a escribir la valoración.
  const siContrate = async () => {
    setEstado('formulario');
    await supabase.functions.invoke('particular-valorar', { body: { t, accion: 'contrate' } });
  };

  const noContrate = async () => {
    await supabase.functions.invoke('particular-valorar', { body: { t, accion: 'no' } });
    setEstado('no');
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) { setAviso('Elige cuántas estrellas le das.'); return; }
    setAviso('');
    setEstado('enviando');
    const { data, error } = await supabase.functions.invoke('particular-valorar', {
      body: { t, accion: 'enviar', rating, comment, ...respuestas, ...(precio.trim() ? { precio: precio.trim() } : {}) },
    });
    if (error || !data?.ok) { setAviso('No se ha podido enviar. Prueba otra vez en un momento.'); setEstado('formulario'); return; }
    setSuya(data.suya ?? null);
    setEstado(data.ya ? 'ya' : 'hecho');
  };

  const secundario = { background: '#FFFFFF', border: '1px solid #E5E7EB', color: '#374151' };

  return (
        <>
          {estado === 'cargando' && <p className="text-sm" style={{ color: '#374151' }}>Cargando…</p>}

          {info && (estado === 'pregunta' || estado === 'formulario' || estado === 'enviando') && (
            <div>
              {info.foto && <img src={info.foto} alt={info.nombre} className="w-20 h-20 rounded-full object-cover mx-auto mb-4" />}
              {estado === 'pregunta' ? (
                <>
                  <h1 className="text-xl font-black mb-1">¿Contaste con {info.nombre}?</h1>
                  {(info.oficio || info.zona) && <p className="text-sm mb-6" style={{ color: '#6B7280' }}>{[info.oficio, info.zona].filter(Boolean).join(' · ')}</p>}
                  <div className="flex flex-col gap-3 mt-6">
                    <button type="button" onClick={siContrate} className="w-full px-6 py-4 rounded-xl text-base font-black" style={PRIMARIO}>
                      Sí, quiero valorarlo
                    </button>
                    <button type="button" onClick={noContrate} className="w-full px-6 py-3 rounded-xl text-sm font-bold" style={secundario}>
                      No, al final no
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={enviar} noValidate className="text-left">
                  <h1 className="text-xl font-black mb-1 text-center">¿Qué tal con {info.nombre}?</h1>
                  <p className="text-sm mb-5 text-center" style={{ color: '#6B7280' }}>Tu opinión ayuda a otros a elegir.</p>
                  <Estrellas valor={rating} onChange={setRating} />
                  <label className={ETIQUETA} htmlFor="comentario">Cuéntalo en dos líneas<Opcional /></label>
                  <textarea id="comentario" value={comment} onChange={e => setComment(e.target.value)} rows={3} maxLength={MAX_COMENTARIO}
                    className={`${CAMPO} mb-3`} style={ESTILO_CAMPO} />
                  <PreguntasOpcionales valor={respuestas} onChange={setRespuestas} />
                  <label className={ETIQUETA} htmlFor="precio">¿Cuánto pagaste al final?<Opcional /></label>
                  <div className="flex items-center gap-2">
                    <input id="precio" type="text" inputMode="decimal" value={precio} onChange={e => setPrecio(e.target.value)} maxLength={9}
                      className="w-28 rounded-lg p-3 text-base" style={ESTILO_CAMPO} />
                    <span className="text-sm" style={{ color: '#374151' }}>€</span>
                  </div>
                  {aviso && <p className="text-xs mt-2 font-bold" style={{ color: '#B45309' }}>{aviso}</p>}
                  <button type="submit" disabled={estado === 'enviando'} className="w-full mt-4 px-6 py-4 rounded-xl text-base font-black disabled:opacity-60" style={PRIMARIO}>
                    {estado === 'enviando' ? 'Enviando…' : 'Enviar mi valoración'}
                  </button>
                </form>
              )}
            </div>
          )}

          {estado === 'hecho' && (
            <div>
              <h1 className="text-xl font-black mb-3">Gracias por valorar</h1>
              <p className="text-sm" style={{ color: '#374151' }}>La revisamos y se publicará en la ficha de {info?.nombre ?? 'el profesional'}.</p>
              {suya && (
                <div className="mt-6 rounded-xl p-4 text-left" style={{ background: '#FBF3DD', border: '1px solid #E8D9A6' }}>
                  <p className="text-xs font-bold mb-1" style={{ color: '#8B6A00' }}>Lo que {info?.nombre ?? 'el profesional'} ha escrito de ti</p>
                  <p className="text-sm mb-1" aria-label={`${suya.rating} de 5`} style={{ color: '#B8941E' }}>{'★'.repeat(suya.rating)}{'☆'.repeat(5 - suya.rating)}</p>
                  <p className="text-sm" style={{ color: '#374151' }}>{suya.comment}</p>
                </div>
              )}
            </div>
          )}
          {estado === 'ya' && (
            <div>
              <h1 className="text-xl font-black mb-3">Ya lo has valorado</h1>
              <p className="text-sm" style={{ color: '#374151' }}>Gracias, tu valoración de {info?.nombre ?? 'el profesional'} ya está registrada.</p>
              {suya && (
                <div className="mt-6 rounded-xl p-4 text-left" style={{ background: '#FBF3DD', border: '1px solid #E8D9A6' }}>
                  <p className="text-xs font-bold mb-1" style={{ color: '#8B6A00' }}>Lo que {info?.nombre ?? 'el profesional'} ha escrito de ti</p>
                  <p className="text-sm mb-1" aria-label={`${suya.rating} de 5`} style={{ color: '#B8941E' }}>{'★'.repeat(suya.rating)}{'☆'.repeat(5 - suya.rating)}</p>
                  <p className="text-sm" style={{ color: '#374151' }}>{suya.comment}</p>
                </div>
              )}
            </div>
          )}
          {estado === 'no' && (
            <div>
              <h1 className="text-xl font-black mb-3">Entendido</h1>
              <p className="text-sm" style={{ color: '#374151' }}>No te pedimos nada más. Gracias por usar XPEAK.</p>
            </div>
          )}
          {estado === 'error' && (
            <div>
              <h1 className="text-xl font-black mb-3">Este enlace ya no sirve</h1>
              <p className="text-sm" style={{ color: '#374151' }}>Si quieres valorar, escríbenos a info@xpeak.es y lo hacemos juntos.</p>
            </div>
          )}
        </>
  );
}

/** Un solo marco para los tres enlaces: el del correo (t), el del profesional (p) y el de confirmar (c). */
export default function Valorar() {
  const q = new URLSearchParams(window.location.search);
  const p = q.get('p'), c = q.get('c');
  return (
    <>
      <Helmet>
        <title>Valorar | XPEAK</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: '#FFFFFF', color: '#111' }}>
        <div className="w-full max-w-sm text-center">
          <a href="/" className="inline-block text-lg font-black tracking-tight mb-8" style={{ color: '#8B6A00' }}>XPEAK</a>
          {c ? <ConfirmarResena c={c} /> : p ? <EscribirResena p={p} /> : <ValorarReserva t={q.get('t')} />}
        </div>
      </div>
    </>
  );
}
