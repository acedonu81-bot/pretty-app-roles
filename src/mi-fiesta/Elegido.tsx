import { useEffect, useRef } from 'react';
import { fotoOptimizada } from '@/lib/imagen';
import type { Fiesta, Pro } from './api';
import { Calendario, Euro, Izquierda, Reloj, Sitio } from './iconos';
import { citaDe, enlaceCalendario, euros } from './reglas';
import { fechaLarga, hora, mayuscula, porCanal } from './textos';

interface Props { t: string; p: Pro; f: Fiesta; otros: boolean; volver: () => void; escribir: () => void; ninguno: () => void }

export function Elegido({ t, p, f, otros, volver, escribir, ninguno }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => { caja.current?.focus({ preventScroll: true }); }, []);
  const listo = p.situacion === 'confirmado';
  const fecha = p.otraFecha ?? f.fecha, ciudad = p.otraCiudad ?? f.ciudad;
  // Android abre el calendario de Google; el iPhone, el suyo con el archivo.
  const calendario = f.muestra || /Android/i.test(navigator.userAgent)
    ? enlaceCalendario(citaDe({ evento: f.evento, horario: f.horario, nombre: p.nombre, fecha, ciudad }))
    : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mi-fiesta?${new URLSearchParams({ t, id: p.id })}`;
  const invita = import.meta.env.VITE_INVITACIONES === '1' && import.meta.env.VITE_INVITACIONES_ANUNCIADAS === '1';
  return (
    <div className="fin" role="dialog" aria-modal="true" aria-label={`Has elegido a ${p.nombre}`} tabIndex={-1} ref={caja}>
      <div className={`cab${p.fotos[0] ? '' : ' sin'}`} style={p.fotos[0] ? { backgroundImage: `url("${fotoOptimizada(p.fotos[0], 1000)}")` } : undefined}>
        {(otros || !listo) && <button className="vol" onClick={volver}><Izquierda />{listo ? 'Volver' : 'Cambiar'}</button>}
        <div className="tt">
          <span>{listo ? 'Ya tienes a' : 'Has elegido a'}</span><h2>{p.nombre}</h2>
          <p>{listo ? `Ha confirmado. Os veis el ${fechaLarga(fecha)}.`
            : p.tarda ? 'Aún no ha confirmado y se lo hemos recordado. Si no quieres esperar, elige a otro.'
              : `Ya le hemos avisado. En cuanto confirme, te lo decimos ${porCanal(f)}.`}</p>
        </div>
      </div>
      <div className="dat">
        <div><Calendario />Día<b>{mayuscula(fechaLarga(fecha))}</b></div>
        {f.horario && <div><Reloj />Hora<b>{hora(f.horario)}</b></div>}
        {ciudad && <div><Sitio />Sitio<b>{ciudad}</b></div>}
        {p.precio && <div><Euro />Precio total<b>{euros(p.precio)} €</b></div>}
      </div>
      <div className="pie">
        {p.mensaje && <button className="ult" onClick={escribir}><b>{p.mensaje.de === 'pro' ? p.nombre : 'Tú'}</b><span>{p.mensaje.texto}</span></button>}
        <button className="oro" onClick={escribir}>Escribirle</button>
        <div className="dos">
          <a href={calendario} target="_blank" rel="noopener noreferrer">Guardar la fecha</a>
          {invita ? <a href="/invitaciones" target="_blank" rel="noopener noreferrer">Invitar a mi gente</a>
            : !listo && <button onClick={otros ? volver : ninguno}>{otros ? 'Elegir a otro' : 'Buscar más'}</button>}
        </div>
      </div>
    </div>
  );
}
