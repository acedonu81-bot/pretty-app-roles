import { hoyMadrid, sumaDias, TIPOS, plantillaValida, RETIRADAS, type DatosInvitacion, type IdPlantilla, type Tipo } from './reglas';

/** Lo que se está creando. Vive en este navegador: al servidor no llega nada hasta crearla. */
export interface Borrador { plantilla: IdPlantilla; datos: DatosInvitacion; intento: string; origen: 'web' | 'solicitud'; correo: string }
const CLAVE = 'xpeak_invitacion';
const CLAVE_SOLICITUD = 'xpeak_invitacion_solicitud';

const nuevoId = (): string => crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c =>
  (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

export const vacio = (): Borrador => ({
  plantilla: 'espejos', intento: nuevoId(), origen: 'web', correo: '',
  datos: { tipo: 'Cumpleaños', nombre: '', edad: '', fecha: '', hora: '', lugar: '', mensaje: '', acompanantes: true },
});

export function leerBorrador(): Borrador {
  const b = vacio();
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
    if (g && typeof g === 'object') {
      Object.assign(b, { plantilla: plantillaValida(g.plantilla) && !RETIRADAS.includes(g.plantilla) ? g.plantilla : b.plantilla, intento: g.intento || b.intento, origen: g.origen === 'solicitud' ? 'solicitud' : 'web', correo: String(g.correo ?? '') });
      for (const k of Object.keys(b.datos) as (keyof DatosInvitacion)[]) if (typeof g.datos?.[k] === typeof b.datos[k]) (b.datos as unknown as Record<string, unknown>)[k] = g.datos[k];
      if (!(b.datos.tipo in TIPOS)) b.datos.tipo = 'Cumpleaños';
    }
  } catch { /* borrador roto: se empieza de cero */ }
  return b;
}
export function guardarBorrador(b: Borrador) { try { localStorage.setItem(CLAVE, JSON.stringify(b)); } catch { /* sin sitio: se sigue en memoria */ } }
export function olvidarBorrador() { try { localStorage.removeItem(CLAVE); } catch { /* nada */ } }

/** Tipo de evento de la solicitud de un profesional → el de la invitación. */
export function tipoDeSolicitud(evento: string): Tipo {
  const e = evento.toLowerCase();
  if (/cumple/.test(e)) return 'Cumpleaños';
  if (/aniversario/.test(e)) return 'Aniversario';
  if (/comuni/.test(e)) return 'Comunión';
  if (/bautizo/.test(e)) return 'Bautizo';
  if (/gradua/.test(e)) return 'Graduación';
  if (/despedida/.test(e)) return 'Despedida';
  if (/empresa|corporativ|congreso/.test(e)) return 'Evento de empresa';
  if (/privad|fiesta/.test(e)) return 'Fiesta privada';
  return 'Otra celebración';
}

export interface DeSolicitud { evento: string; fecha?: string; ciudad?: string; hora?: string }
export function guardarSolicitud(s: DeSolicitud, siNoHay = false) { try { if (siNoHay && sessionStorage.getItem(CLAVE_SOLICITUD)) return; sessionStorage.setItem(CLAVE_SOLICITUD, JSON.stringify(s)); } catch { /* nada */ } }

/** Vuelca lo que ya contó en su solicitud, una vez y sin pisar una invitación empezada con nombre. */
export function volcarSolicitud(b: Borrador): Borrador {
  try {
    const s = JSON.parse(sessionStorage.getItem(CLAVE_SOLICITUD) ?? 'null') as DeSolicitud | null;
    sessionStorage.removeItem(CLAVE_SOLICITUD);
    if (!s) return b;
    if (b.datos.nombre.trim()) return { ...b, origen: 'solicitud' };
    const hoy = hoyMadrid();
    return { ...b, origen: 'solicitud', datos: { ...b.datos, tipo: s.evento ? tipoDeSolicitud(s.evento) : b.datos.tipo,
      fecha: s.fecha && s.fecha >= hoy && s.fecha <= sumaDias(hoy, 730) ? s.fecha : b.datos.fecha,
      hora: /\b([01]\d|2[0-3]):[0-5]\d\b/.exec(s.hora ?? '')?.[0] ?? b.datos.hora, lugar: b.datos.lugar || String(s.ciudad ?? '').slice(0, 90) } };
  } catch { return b; }
}
