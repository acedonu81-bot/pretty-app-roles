import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DIAS_MAX, TIPOS_EVENTO } from '../../../supabase/functions/_shared/resenaEnlace';
import { MAX_COMENTARIO } from '../../../supabase/functions/_shared/valoracionParticular';
import { CAMPO, ESTILO_CAMPO, ETIQUETA, Estrellas, Opcional, PreguntasOpcionales, PRIMARIO, SIN_RESPUESTAS } from './CamposValoracion';

/**
 * Enlace «Pide tu reseña» (1 ene 2027). Dos pasos en la misma dirección:
 *  /valorar?p=<profesional>  el cliente escribe la reseña, sin cuenta
 *  /valorar?c=<firma>        la confirma desde su correo (con un botón, nunca al abrir)
 */
type Pro = { nombre: string; foto?: string | null; oficio?: string | null; zona?: string | null };
type PorConfirmar = Pro & { rating: number; comment: string | null; ya: boolean };

const llamar = (body: Record<string, unknown>) => supabase.functions.invoke('resena-enlace', { body });
const dia = (menos: number) => new Date(Date.now() - menos * 86400_000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });

const Foto = ({ pro }: { pro: Pro }) => (pro.foto
  ? <img src={pro.foto} alt={pro.nombre} className="w-20 h-20 rounded-full object-cover mx-auto mb-4" /> : null);

const NoSirve = () => (
  <div>
    <h1 className="text-xl font-black mb-3">Este enlace ya no sirve</h1>
    <p className="text-sm" style={{ color: '#374151' }}>Pídele otro al profesional o escríbenos a info@xpeak.es.</p>
  </div>
);
const Cargando = () => <p className="text-sm" style={{ color: '#374151' }}>Cargando…</p>;

export function EscribirResena({ p }: { p: string }) {
  const [pro, setPro] = useState<Pro | null>(null);
  const [estado, setEstado] = useState<'cargando' | 'formulario' | 'enviando' | 'hecho' | 'error'>('cargando');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [respuestas, setRespuestas] = useState(SIN_RESPUESTAS);
  const [fecha, setFecha] = useState('');
  const [tipo, setTipo] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    llamar({ p, accion: 'ver' }).then(({ data, error }) => {
      if (error || !data?.ok) { setEstado('error'); return; }
      setPro(data as Pro);
      setEstado('formulario');
    });
  }, [p]);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const falta = rating < 1 ? 'Elige cuántas estrellas le das.'
      : !fecha ? 'Pon qué día fue.'
      : fecha > dia(0) ? 'Ese día todavía no ha llegado.'
      : fecha < dia(DIAS_MAX) ? `Solo se puede valorar durante los ${DIAS_MAX} días siguientes al evento.`
      : nombre.trim().length < 2 ? 'Escribe tu nombre.'
      : !/^\S+@\S+\.\S{2,}$/.test(email.trim()) ? 'Revisa el correo: no está bien escrito.' : '';
    setAviso(falta);
    if (falta) return;
    setEstado('enviando');
    const { data, error } = await llamar({
      p, accion: 'enviar', rating, comment: comment.trim(), ...respuestas, event_date: fecha, event_type: tipo, nombre: nombre.trim(), email: email.trim(),
    });
    if (error || !data?.ok) { setAviso(data?.aviso ?? 'No se ha podido enviar. Prueba otra vez en un momento.'); setEstado('formulario'); return; }
    setEstado('hecho');
  };

  if (estado === 'error') return <NoSirve />;
  if (!pro) return <Cargando />;
  if (estado === 'hecho') return (
    <div>
      <h1 className="text-xl font-black mb-3">Falta un paso: mira tu correo</h1>
      <p className="text-sm mb-3" style={{ color: '#374151' }}>Hemos escrito a <strong className="break-all">{email.trim()}</strong>. Pulsa el botón del correo para confirmar tu reseña de {pro.nombre}.</p>
      <p className="text-sm" style={{ color: '#6B7280' }}>¿No lo ves? Mira en la carpeta de spam.</p>
    </div>
  );

  return (
    <div>
      <Foto pro={pro} />
      <form onSubmit={enviar} onChange={() => setAviso('')} noValidate className="text-left">
        <h1 className="text-xl font-black mb-1 text-center">¿Qué tal con {pro.nombre}?</h1>
        <p className="text-sm mb-4 text-center" style={{ color: '#6B7280' }}>Tu opinión ayuda a otros a elegir. Es un minuto y sin registrarte.</p>
        <Estrellas valor={rating} onChange={setRating} />
        {rating > 0 && (
          <div className="space-y-4">
            <div>
              <label className={ETIQUETA} htmlFor="comentario">Cuéntalo en dos líneas<Opcional /></label>
              <textarea id="comentario" value={comment} onChange={e => setComment(e.target.value)} rows={3} maxLength={MAX_COMENTARIO} className={CAMPO} style={ESTILO_CAMPO} />
            </div>
            <div>
              <label className={ETIQUETA} htmlFor="fecha">¿Qué día fue?</label>
              <input id="fecha" type="date" value={fecha} min={dia(DIAS_MAX)} max={dia(0)} onChange={e => setFecha(e.target.value)} className={`${CAMPO} min-h-[50px] appearance-none`} style={ESTILO_CAMPO} />
            </div>
            <div>
              <label className={ETIQUETA} htmlFor="nombre">Tu nombre</label>
              <input id="nombre" type="text" autoComplete="given-name" value={nombre} onChange={e => setNombre(e.target.value)} maxLength={40} className={CAMPO} style={ESTILO_CAMPO} />
            </div>
            <div>
              <label className={ETIQUETA} htmlFor="email">Tu correo</label>
              <input id="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} maxLength={200} aria-describedby="email-ayuda" className={CAMPO} style={ESTILO_CAMPO} />
              <p id="email-ayuda" className="text-xs mt-1.5" style={{ color: '#6B7280' }}>
                Solo para confirmar que la reseña es tuya. No se publica ni se lo damos a {pro.nombre}. <a href="/privacidad" className="underline">Privacidad</a>
              </p>
            </div>
            <details>
              <summary className="cursor-pointer text-sm font-bold py-2">Añadir más detalles<Opcional /></summary>
              <div className="pt-2">
                <PreguntasOpcionales valor={respuestas} onChange={setRespuestas} />
                <div>
                  <label className={ETIQUETA} htmlFor="tipo">¿Qué evento era?</label>
                  <select id="tipo" value={tipo} onChange={e => setTipo(e.target.value)} className={`${CAMPO} min-h-[50px]`} style={ESTILO_CAMPO}>
                    <option value="">Elegir</option>
                    {TIPOS_EVENTO.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </details>
          </div>
        )}
        {aviso && <p role="alert" className="text-sm mt-3 font-bold" style={{ color: '#B45309' }}>{aviso}</p>}
        {rating > 0 && (
          <button type="submit" disabled={estado === 'enviando'} className="w-full mt-4 px-6 py-4 rounded-xl text-base font-black disabled:opacity-60" style={PRIMARIO}>
            {estado === 'enviando' ? 'Enviando…' : 'Enviar mi reseña'}
          </button>
        )}
      </form>
    </div>
  );
}

export function ConfirmarResena({ c }: { c: string }) {
  const [info, setInfo] = useState<PorConfirmar | null>(null);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'enviando' | 'hecho' | 'error'>('cargando');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    llamar({ c, accion: 'ver' }).then(({ data, error }) => {
      if (error || !data?.ok) { setEstado('error'); return; }
      setInfo(data as PorConfirmar);
      setEstado(data.ya ? 'hecho' : 'listo');
    });
  }, [c]);

  const confirmar = async () => {
    setAviso('');
    setEstado('enviando');
    const { data, error } = await llamar({ c, accion: 'confirmar' });
    if (error || !data?.ok) { setAviso('No se ha podido confirmar. Prueba otra vez en un momento.'); setEstado('listo'); return; }
    setEstado('hecho');
  };

  if (estado === 'error') return <NoSirve />;
  if (!info) return <Cargando />;
  if (estado === 'hecho') return (
    <div>
      <h1 className="text-xl font-black mb-3">Gracias, tu reseña está confirmada</h1>
      <p className="text-sm" style={{ color: '#374151' }}>La revisamos y saldrá en la ficha de {info.nombre}.</p>
    </div>
  );
  return (
    <div>
      <Foto pro={info} />
      <h1 className="text-xl font-black mb-4">Tu reseña de {info.nombre}</h1>
      <div className="rounded-xl p-4 mb-5" style={{ background: '#FBF3DD', border: '1px solid #E8D9A6' }}>
        <p className="text-lg" aria-label={`${info.rating} de 5`} style={{ color: '#B8941E' }}>{'★'.repeat(info.rating)}{'☆'.repeat(5 - info.rating)}</p>
        {info.comment && <p className="text-sm mt-1 break-words" style={{ color: '#374151' }}>{info.comment}</p>}
      </div>
      <button type="button" onClick={confirmar} disabled={estado === 'enviando'} className="w-full px-6 py-4 rounded-xl text-base font-black disabled:opacity-60" style={PRIMARIO}>
        {estado === 'enviando' ? 'Confirmando…' : 'Confirmar mi reseña'}
      </button>
      {aviso && <p role="alert" className="text-sm mt-3 font-bold" style={{ color: '#B45309' }}>{aviso}</p>}
      <p className="text-xs mt-4" style={{ color: '#6B7280' }}>Si no la has escrito tú, cierra esta página y no se publicará nada.</p>
    </div>
  );
}
