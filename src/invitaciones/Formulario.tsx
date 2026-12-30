import { useState, type Dispatch, type SetStateAction } from 'react';
import { hoyMadrid, sumaDias, LIMITES, TIPOS, type DatosInvitacion, type IdPlantilla, type Tipo } from './reglas';
import { EN_LISTA, TODAS } from './plantillas';
import Portada from './Portada';

export interface Error { campo: string; error: string }
interface Props {
  plantilla: IdPlantilla; elegir: (p: IdPlantilla) => void;
  datos: DatosInvitacion; cambiar: Dispatch<SetStateAction<DatosInvitacion>>;
  fallo: Error | null;
}

export const ejemploDe = (p: (typeof TODAS)[number]): DatosInvitacion =>
  ({ ...p.ejemplo, fecha: sabado(), lugar: 'Finca El Olivar, Madrid', mensaje: '', acompanantes: true });

/** Un sábado a unas seis semanas vista, para que los ejemplos nunca salgan en el pasado. */
function sabado(): string {
  const d = sumaDias(hoyMadrid(), 42);
  return sumaDias(d, (6 - new Date(`${d}T12:00:00Z`).getUTCDay() + 7) % 7);
}

export const irAlCampo = (campo: string) => requestAnimationFrame(() => {
  const e = document.querySelector<HTMLElement>(`[data-campo="${campo}"]`);
  e?.focus({ preventScroll: true }); e?.scrollIntoView({ block: 'center' });
});

/** Diseño y datos. Lo usan el creador y «Editar» en el panel. */
export default function Formulario({ plantilla, elegir, datos, cambiar, fallo }: Props) {
  const pon = <K extends keyof DatosInvitacion>(k: K, v: DatosInvitacion[K]) => cambiar(d => ({ ...d, [k]: v }));
  const c = (k: string) => ({ 'data-campo': k, 'aria-invalid': fallo?.campo === k || undefined, 'aria-describedby': fallo?.campo === k ? 'inv-fallo' : undefined });
  // Quien edita una invitación con un diseño retirado lo sigue viendo y puede volver a él.
  const [elegida] = useState(plantilla);
  const hoy = hoyMadrid();
  return (
    <>
      <div className="pick" role="group" aria-label="Diseño">
        {TODAS.filter(p => p.id === elegida || EN_LISTA.includes(p)).map(p => (
          <button type="button" key={p.id} className={plantilla === p.id ? 'on' : ''} aria-pressed={plantilla === p.id} onClick={() => elegir(p.id)}>
            <Portada plantilla={p.id} datos={ejemploDe(p)} /><span>{p.nombre}</span>
          </button>
        ))}
      </div>
      <label className="l">¿Qué celebráis?
        <select {...c('tipo')} value={datos.tipo} onChange={e => pon('tipo', e.target.value as Tipo)}>
          {Object.keys(TIPOS).map(t => <option key={t}>{t}</option>)}
        </select>
      </label>
      <div className={datos.tipo === 'Cumpleaños' ? 'two' : undefined}>
        <label className="l">{datos.tipo === 'Evento de empresa' ? 'Empresa' : 'Nombre'}
          <input {...c('nombre')} value={datos.nombre} maxLength={LIMITES.nombre} autoComplete="off" onChange={e => pon('nombre', e.target.value)} />
        </label>
        {datos.tipo === 'Cumpleaños' && (
          <label className="l">Años que cumple
            <input {...c('edad')} value={datos.edad} inputMode="numeric" maxLength={3} autoComplete="off" onChange={e => pon('edad', e.target.value.replace(/\D/g, ''))} />
          </label>
        )}
      </div>
      <p className="mut" style={{ fontSize: 14, margin: '-8px 0 16px' }}>Si es menor, pon solo su nombre de pila.</p>
      <div className="two">
        <label className="l">Fecha<input {...c('fecha')} type="date" min={hoy} max={sumaDias(hoy, 730)} value={datos.fecha} onChange={e => pon('fecha', e.target.value)} /></label>
        <label className="l">Hora<input {...c('hora')} type="time" value={datos.hora} onChange={e => pon('hora', e.target.value)} /></label>
      </div>
      <label className="l">Lugar<input {...c('lugar')} value={datos.lugar} maxLength={LIMITES.lugar} placeholder="Calle, número y ciudad" autoComplete="off" onChange={e => pon('lugar', e.target.value)} /></label>
      <label className="l">Mensaje (opcional)<textarea {...c('mensaje')} rows={3} value={datos.mensaje} maxLength={LIMITES.mensaje} onChange={e => pon('mensaje', e.target.value)} /></label>
      <label className="chk"><input type="checkbox" checked={datos.acompanantes} onChange={e => pon('acompanantes', e.target.checked)} />Pueden venir con acompañantes</label>
      <p className="err" id="inv-fallo" role="alert">{fallo?.error}</p>
    </>
  );
}
