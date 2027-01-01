import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { CAMPO, ESTILO_CAMPO, ETIQUETA, Estrellas, EstrellasPuestas, Opcional, PreguntasOpcionales, SIN_RESPUESTAS } from '@/components/resenas/CamposValoracion';
import Pase, { Aviso, Hoja, subir, type Pro } from '@/components/resenas/Pase';
import { ConfirmarResena, EscribirResena } from '@/components/resenas/ResenaPorEnlace';
import { MAX_COMENTARIO } from '../../supabase/functions/_shared/valoracionParticular';

/**
 * Valoración del particular desde el correo del día después (18 dic 2026), sin entrar.
 * El enlace lleva una firma; aquí se ve a quién valora y nada se manda hasta pulsar
 * (POST), para que un antivirus que abra el enlace no valore por el cliente. La reseña
 * entra sin aprobar: pasa por moderación como todas.
 */
type Suya = { rating: number; comment: string | null };
type Info = Pro & { ya: boolean; suya?: Suya | null };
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
    subir();
  };

  if (estado === 'cargando') return <Aviso>Cargando…</Aviso>;
  if (estado === 'no') return <Aviso titulo="Entendido">No te pedimos nada más. Gracias por usar XPEAK.</Aviso>;
  if (estado === 'error' || !info) return <Aviso titulo="Este enlace ya no sirve">Si quieres valorar, escríbenos a info@xpeak.es y lo hacemos juntos.</Aviso>;

  if (estado === 'pregunta') return (
    <>
      <Pase pro={info} titulo={`¿Contaste con ${info.nombre}?`} />
      <Hoja>
        <button type="button" onClick={siContrate} className="pase-boton">Sí, quiero valorarlo</button>
        <button type="button" onClick={noContrate} className="w-full min-h-[48px] mt-3 rounded-2xl text-sm font-bold" style={{ background: '#FFFFFF', border: '1px solid #D1D5DB', color: '#374151' }}>
          No, al final no
        </button>
      </Hoja>
    </>
  );

  if (estado === 'hecho' || estado === 'ya') return (
    <>
      <Pase pro={info} titulo={estado === 'hecho' ? 'Gracias por valorar' : 'Ya lo has valorado'} sello>
        {rating > 0 && estado === 'hecho' && <EstrellasPuestas valor={rating} />}
      </Pase>
      <Hoja>
        <p className="text-sm" style={{ color: '#374151' }}>
          {estado === 'hecho' ? `La revisamos y se publicará en la ficha de ${info.nombre}.` : `Gracias, tu valoración de ${info.nombre} ya está registrada.`}
        </p>
        {suya && (
          <div className="mt-5 rounded-2xl p-4" style={{ background: 'linear-gradient(135deg, #FFF9E8, #FAE9B4)', border: '1px solid #E8D9A6' }}>
            <p className="text-xs font-bold mb-1" style={{ color: '#6E5200' }}>Lo que {info.nombre} ha escrito de ti</p>
            <p className="text-sm mb-1" aria-label={`${suya.rating} de 5`} style={{ color: '#8B6A00' }}>{'★'.repeat(suya.rating)}{'☆'.repeat(5 - suya.rating)}</p>
            <p className="text-sm" style={{ color: '#374151' }}>{suya.comment}</p>
          </div>
        )}
      </Hoja>
    </>
  );

  return (
    <form onSubmit={enviar} noValidate>
      <Pase pro={info} titulo={`¿Qué tal con ${info.nombre}?`}><Estrellas valor={rating} onChange={setRating} /></Pase>
      <Hoja>
        <label className={ETIQUETA} htmlFor="comentario">Cuéntalo en dos líneas<Opcional /></label>
        <textarea id="comentario" value={comment} onChange={e => setComment(e.target.value)} rows={3} maxLength={MAX_COMENTARIO}
          className={`${CAMPO} mb-3`} style={ESTILO_CAMPO} />
        <PreguntasOpcionales valor={respuestas} onChange={setRespuestas} />
        <label className={ETIQUETA} htmlFor="precio">¿Cuánto pagaste al final?<Opcional /></label>
        <div className="flex items-center gap-2">
          <input id="precio" type="text" inputMode="decimal" value={precio} onChange={e => setPrecio(e.target.value)} maxLength={9}
            className="w-28 rounded-xl p-3 text-base" style={ESTILO_CAMPO} />
          <span className="text-sm" style={{ color: '#374151' }}>€</span>
        </div>
        {aviso && <p role="alert" className="text-sm mt-3 font-bold" style={{ color: '#B45309' }}>{aviso}</p>}
        <button type="submit" disabled={estado === 'enviando'} className="pase-boton mt-5">
          {estado === 'enviando' ? 'Enviando…' : 'Enviar mi valoración'}
        </button>
      </Hoja>
    </form>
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
      <div className="pase-escena">
        <div className="w-full max-w-[420px] mx-auto text-center px-5 pt-14 pb-16">
          {c ? <ConfirmarResena c={c} /> : p ? <EscribirResena p={p} /> : <ValorarReserva t={q.get('t')} />}
        </div>
      </div>
    </>
  );
}
