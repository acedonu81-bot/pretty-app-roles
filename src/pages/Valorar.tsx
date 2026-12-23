import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { YesNoToggle } from '@/components/ReviewQuestions';

/**
 * Valoración del particular desde el correo del día después (18 dic 2026), sin entrar.
 * El enlace lleva una firma; aquí se ve a quién valora y nada se manda hasta pulsar
 * (POST), para que un antivirus que abra el enlace no valore por el cliente. La reseña
 * entra sin aprobar: pasa por moderación como todas.
 */
type Suya = { rating: number; comment: string };
type Info = { nombre: string; foto?: string | null; oficio?: string | null; zona?: string | null; ya: boolean; suya?: Suya | null };
type Estado = 'cargando' | 'pregunta' | 'formulario' | 'enviando' | 'hecho' | 'no' | 'ya' | 'error';

export default function Valorar() {
  const t = new URLSearchParams(window.location.search).get('t');
  const [info, setInfo] = useState<Info | null>(null);
  const [estado, setEstado] = useState<Estado>('cargando');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [llegoPuntual, setLlegoPuntual] = useState<boolean | null>(null);
  const [cumplioAcordado, setCumplioAcordado] = useState<boolean | null>(null);
  const [volveria, setVolveria] = useState<boolean | null>(null);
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
    if (comment.trim().length < 5) { setAviso('Escribe un comentario breve (mínimo 5 caracteres).'); return; }
    if (llegoPuntual === null || cumplioAcordado === null || volveria === null) { setAviso('Responde las 3 preguntas.'); return; }
    setAviso('');
    setEstado('enviando');
    const { data, error } = await supabase.functions.invoke('particular-valorar', {
      body: { t, accion: 'enviar', rating, comment, llego_puntual: llegoPuntual, cumplio_acordado: cumplioAcordado, volveria_contratar: volveria, ...(precio.trim() ? { precio: precio.trim() } : {}) },
    });
    if (error || !data?.ok) { setAviso('No se ha podido enviar. Prueba otra vez en un momento.'); setEstado('formulario'); return; }
    setSuya(data.suya ?? null);
    setEstado(data.ya ? 'ya' : 'hecho');
  };

  const primario = { background: '#D4AF37', color: '#111' };
  const secundario = { background: '#FFFFFF', border: '1px solid #E5E7EB', color: '#374151' };

  return (
    <>
      <Helmet>
        <title>Valorar | XPEAK</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: '#FFFFFF', color: '#111' }}>
        <div className="w-full max-w-sm text-center">
          <a href="/" className="inline-block text-lg font-black tracking-tight mb-8" style={{ color: '#8B6A00' }}>XPEAK</a>

          {estado === 'cargando' && <p className="text-sm" style={{ color: '#374151' }}>Cargando…</p>}

          {info && (estado === 'pregunta' || estado === 'formulario' || estado === 'enviando') && (
            <div>
              {info.foto && <img src={info.foto} alt={info.nombre} className="w-20 h-20 rounded-full object-cover mx-auto mb-4" />}
              {estado === 'pregunta' ? (
                <>
                  <h1 className="text-xl font-black mb-1">¿Contaste con {info.nombre}?</h1>
                  {(info.oficio || info.zona) && <p className="text-sm mb-6" style={{ color: '#6B7280' }}>{[info.oficio, info.zona].filter(Boolean).join(' · ')}</p>}
                  <div className="flex flex-col gap-3 mt-6">
                    <button type="button" onClick={siContrate} className="w-full px-6 py-4 rounded-xl text-base font-black" style={primario}>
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
                  <div className="flex justify-center gap-1 mb-5" role="radiogroup" aria-label="Nota">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}
                        onClick={() => setRating(n)} className="p-1">
                        <Star size={34} fill={n <= rating ? '#D4AF37' : 'none'} stroke={n <= rating ? '#B8941E' : '#9CA3AF'} />
                      </button>
                    ))}
                  </div>
                  <YesNoToggle label="¿Llegó puntual?" value={llegoPuntual} onChange={setLlegoPuntual} />
                  <YesNoToggle label="¿Cumplió lo acordado?" value={cumplioAcordado} onChange={setCumplioAcordado} />
                  <YesNoToggle label="¿Volverías a contratarlo/a?" value={volveria} onChange={setVolveria} />
                  <label className="text-xs font-bold block mb-1.5 mt-2" style={{ color: '#333' }} htmlFor="precio">¿Cuánto pagaste al final? (opcional)</label>
                  <div className="flex items-center gap-2 mb-3">
                    <input id="precio" type="text" inputMode="decimal" value={precio} onChange={e => setPrecio(e.target.value)} maxLength={9}
                      className="w-28 rounded-lg p-3 text-base" style={{ border: '1px solid #D1D5DB', color: '#111' }} />
                    <span className="text-sm" style={{ color: '#374151' }}>€</span>
                  </div>
                  <label className="text-xs font-bold block mb-1.5 mt-2" style={{ color: '#333' }} htmlFor="comentario">Cuéntalo en dos líneas</label>
                  <textarea id="comentario" value={comment} onChange={e => setComment(e.target.value)} rows={3} maxLength={1000}
                    className="w-full rounded-lg p-3 text-base" style={{ border: '1px solid #D1D5DB', color: '#111' }} />
                  {aviso && <p className="text-xs mt-2 font-bold" style={{ color: '#B45309' }}>{aviso}</p>}
                  <button type="submit" disabled={estado === 'enviando'} className="w-full mt-4 px-6 py-4 rounded-xl text-base font-black disabled:opacity-60" style={primario}>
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
              <p className="text-sm" style={{ color: '#374151' }}>Si quieres valorar, escríbenos a info@xpeak.site y lo hacemos juntos.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
