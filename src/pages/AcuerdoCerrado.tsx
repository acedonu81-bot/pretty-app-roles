import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';

/**
 * "¿Se cerró el acuerdo?" desde el correo, sin cuenta (22 nov 2026). Se pregunta a
 * las dos partes de una contratación para medir cuántos acuerdos salen de XPEAK.
 * Como en /responder, abrir el enlace solo enseña la pregunta: se responde al
 * pulsar (POST). El token se quita de la barra de direcciones y queda en memoria.
 */
type Info = { titulo: string; fecha: string; respuesta: 'si' | 'no' | null; esProfesional: boolean; anadido: boolean; valorarA?: string | null; valorarOrganizador?: boolean };
/** "¿Con quién lo cerraste?" del cliente (4 dic 2026): un enlace, varios profesionales. */
type Opcion = { id: string; nombre: string; oficio: string; zona: string; foto: string };
type Grupo = { grupo: true; tipo: string | null; lugar: string; fecha: string; opciones: Opcion[]; elegido: string | null; valorarA: string | null };

const fechaLarga = (f: string) => /^\d{4}-\d{2}-\d{2}$/.test(f)
  ? new Date(`${f}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
  : f;

export default function AcuerdoCerrado() {
  // Antes de leer t (que limpia la barra). El botón del correo trae al profesional ya marcado (e=<id> o e=ninguno); no contesta solo.
  const [marcado, setMarcado] = useState<string | null>(() => new URLSearchParams(window.location.search).get('e'));
  const [t] = useState(() => {
    const valor = new URLSearchParams(window.location.search).get('t');
    if (valor) window.history.replaceState({}, '', window.location.pathname);
    return valor;
  });
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'enviando' | 'error'>(t ? 'cargando' : 'error');

  const llamar = async (cuerpo: Record<string, unknown>) => {
    setEstado('enviando');
    const { data, error } = await supabase.functions.invoke('acuerdo-cerrado-responder', { body: { t, ...cuerpo } });
    if (error || !data?.ok) { setEstado('error'); return; }
    if (data.grupo) setGrupo(data as Grupo); else setInfo(data as Info);
    setEstado('listo');
  };

  useEffect(() => {
    if (!t) return;
    supabase.functions.invoke('acuerdo-cerrado-responder', { body: { t, accion: 'ver' } }).then(({ data, error }) => {
      if (error || !data?.ok) { setEstado('error'); return; }
      if (data.grupo) setGrupo(data as Grupo); else setInfo(data as Info);
      setEstado('listo');
    });
  }, [t]);

  const titulo = { fontFamily: 'Syne, Inter, sans-serif' };
  return (
    <>
      <Helmet>
        <title>¿Se cerró el acuerdo? | XPEAK</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#FBF3DD', color: '#111' }}>
        <div className="w-full max-w-sm text-center">
          <a href="/" className="inline-block text-lg font-black tracking-tight mb-10" style={{ color: '#8B6A00', ...titulo }}>XPEAK</a>

          {estado === 'cargando' && <p className="text-sm" style={{ color: '#374151' }}>Cargando…</p>}

          {(estado === 'listo' || estado === 'enviando') && info && !info.respuesta && (
            <div className="rounded-2xl p-6" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.35)' }}>
              <h1 className="text-xl font-black mb-2" style={titulo}>{`¿Se cerró el acuerdo para ${info.titulo}?`}</h1>
              <p className="text-sm mb-6" style={{ color: '#6B7280' }}>Nos ayuda a saber si XPEAK sirve para cerrar eventos. Solo usamos tu respuesta para eso.</p>
              <button type="button" disabled={estado === 'enviando'} onClick={() => llamar({ accion: 'responder', r: 'si' })}
                className="w-full rounded-xl py-3 font-bold mb-2" style={{ background: '#D4AF37', color: '#111' }}>Sí, se cerró</button>
              <button type="button" disabled={estado === 'enviando'} onClick={() => llamar({ accion: 'responder', r: 'no' })}
                className="w-full rounded-xl py-3 font-bold" style={{ background: '#fff', border: '1px solid #E5E7EB', color: '#374151' }}>No se cerró</button>
            </div>
          )}

          {(estado === 'listo' || estado === 'enviando') && info?.respuesta && (
            <div>
              <h1 className="text-xl font-black mb-2" style={titulo}>Gracias por contestar</h1>
              {info.respuesta === 'si' && info.esProfesional && !info.anadido && (
                <>
                  <p className="text-sm mb-5" style={{ color: '#374151' }}>¿Quieres que {info.titulo} salga en tu trayectoria?</p>
                  <button type="button" disabled={estado === 'enviando'} onClick={() => llamar({ accion: 'anadir' })}
                    className="w-full rounded-xl py-3 font-bold" style={{ background: '#D4AF37', color: '#111' }}>Añadir a mi trayectoria</button>
                </>
              )}
              {info.anadido && <p className="text-sm" style={{ color: '#374151' }}>Añadido a tu trayectoria</p>}
              {info.respuesta === 'si' && info.valorarA && (
                <a href={`/p/${info.valorarA}#resenas`}
                  className="block w-full rounded-xl py-3 font-bold mt-3" style={{ background: '#D4AF37', color: '#111' }}>
                  Valorar el servicio
                </a>
              )}
              {info.respuesta === 'si' && info.valorarOrganizador && (
                <a href="/dashboard?view=flashbooking&tab=solicitudes&valorar=1"
                  className="block w-full rounded-xl py-3 font-bold mt-3" style={{ background: '#D4AF37', color: '#111' }}>
                  Valorar al organizador
                </a>
              )}
              {info.respuesta === 'si' && !info.valorarA && !info.valorarOrganizador && (
                <p className="text-sm mt-3" style={{ color: '#6B7280' }}>Cuando la otra parte también lo confirme, podrás valorar el servicio.</p>
              )}
            </div>
          )}

          {(estado === 'listo' || estado === 'enviando') && grupo && !grupo.elegido && (
            <div className="rounded-2xl p-6 text-left" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.35)' }}>
              <h1 className="text-xl font-black mb-1 text-center" style={titulo}>
                {`¿Con quién cerraste ${grupo.tipo ? `tu ${grupo.tipo.toLowerCase()}` : 'tu evento'}?`}
              </h1>
              <p className="text-sm mb-5 text-center" style={{ color: '#6B7280' }}>{[fechaLarga(grupo.fecha), grupo.lugar].filter(Boolean).join(' · ')}</p>
              {grupo.opciones.map(o => (
                <button key={o.id} type="button" onClick={() => setMarcado(o.id)} aria-pressed={marcado === o.id}
                  className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 mb-2 text-left"
                  style={{ background: marcado === o.id ? '#FFF8E1' : '#fff', border: marcado === o.id ? '2px solid #D4AF37' : '1px solid #E5E7EB' }}>
                  {o.foto
                    ? <img src={o.foto} alt="" className="w-10 h-10 rounded-full object-cover flex-none" />
                    : <span className="w-10 h-10 rounded-full flex-none flex items-center justify-center font-black" style={{ background: 'rgba(212,175,55,0.15)', color: '#7a6216' }}>{o.nombre.charAt(0).toUpperCase()}</span>}
                  <span className="min-w-0">
                    <span className="block font-bold text-sm truncate">{o.nombre}</span>
                    {(o.oficio || o.zona) && <span className="block text-xs truncate" style={{ color: '#6B7280' }}>{[o.oficio, o.zona].filter(Boolean).join(' · ')}</span>}
                  </span>
                </button>
              ))}
              <button type="button" onClick={() => setMarcado('ninguno')} aria-pressed={marcado === 'ninguno'}
                className="w-full rounded-xl py-3 mb-2 font-bold text-sm"
                style={{ background: marcado === 'ninguno' ? '#FFF8E1' : '#fff', border: marcado === 'ninguno' ? '2px solid #D4AF37' : '1px solid #E5E7EB', color: '#374151' }}>
                Con ninguno de XPEAK
              </button>
              <button type="button" disabled={!marcado || estado === 'enviando'} onClick={() => llamar({ accion: 'responder', eleccion: marcado })}
                className="w-full rounded-xl py-3 font-bold mt-3 disabled:opacity-50" style={{ background: '#D4AF37', color: '#111' }}>
                Confirmar
              </button>
            </div>
          )}

          {(estado === 'listo' || estado === 'enviando') && grupo?.elegido && (() => {
            const elegido = grupo.opciones.find(o => o.id === grupo.elegido);
            return (
              <div>
                <h1 className="text-xl font-black mb-2" style={titulo}>Gracias por contestar</h1>
                <p className="text-sm" style={{ color: '#374151' }}>{elegido ? `Lo cerraste con ${elegido.nombre}.` : 'No lo cerraste con nadie de XPEAK.'}</p>
                {elegido && grupo.valorarA && (
                  <a href={`/p/${grupo.valorarA}#resenas`} className="block w-full rounded-xl py-3 font-bold mt-4" style={{ background: '#D4AF37', color: '#111' }}>
                    {`Valorar a ${elegido.nombre}`}
                  </a>
                )}
                {elegido && !grupo.valorarA && (
                  <p className="text-sm mt-3" style={{ color: '#6B7280' }}>{`Cuando ${elegido.nombre} también lo confirme, podrás valorar el servicio.`}</p>
                )}
              </div>
            );
          })()}

          {estado === 'error' && (
            <div>
              <h1 className="text-xl font-black mb-2" style={titulo}>El enlace no es válido</h1>
              <p className="text-sm" style={{ color: '#374151' }}>Puede que haya caducado. Si crees que es un error, escríbenos a info@xpeak.site.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
