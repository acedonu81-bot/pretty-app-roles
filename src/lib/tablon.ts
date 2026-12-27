import { appSinVenta } from '@/lib/pagos';
import { containsPhoneNumber } from '@/lib/contentFilter';

// Tablón de la Comunidad (13 dic 2026). Solo "Trabajo" es de pago: quien no
// tiene plan lo lee, pero no ve quién lo pide ni puede contestar.
export const TIPOS_ANUNCIO = [
  { id: 'trabajo', label: 'Trabajo', corto: 'Trabajo', color: '#2563EB', dePago: true, ayuda: appSinVenta() ? 'Pagas o te pagan' : 'Pagas o te pagan (plan Profesional)' },
  { id: 'colaboracion', label: 'Colaboración', corto: 'Colaboración', color: '#059669', dePago: false, ayuda: 'Busco socio, ayudante o sustituto' },
  { id: 'equipo', label: 'Equipo y material', corto: 'Equipo', color: '#D97706', dePago: false, ayuda: 'Vendo o alquilo' },
  { id: 'evento', label: 'Evento', corto: 'Evento', color: '#DB2777', dePago: false, ayuda: 'Fiesta, showcase, jornada' },
] as const;

export type TipoAnuncio = typeof TIPOS_ANUNCIO[number]['id'];
export const infoTipoAnuncio = (id: string) => TIPOS_ANUNCIO.find(t => t.id === id);

/** Fila de tablon_muro. "publicacion" son las publicaciones de perfil del antiguo "Siguiendo". */
export interface Anuncio {
  id: string;
  tipo: TipoAnuncio | 'publicacion';
  titulo: string | null;
  texto: string;
  ciudad: string | null;
  precio: string | null;
  fecha_evento: string | null;
  hora: string | null;
  foto_path: string | null;
  created_at: string;
  autor_id: string | null;
  autor_nombre: string | null;
  autor_foto: string | null;
  bloqueado: boolean;
  /** Trabajo en la ventaja Premium: con Profesional, aún no se puede contestar. */
  pronto: boolean;
  megusta: number;
  yo_megusta: boolean;
  voy: number;
  yo_voy: boolean;
  mio: boolean;
  estado: string;
}

export interface Borrador {
  tipo: TipoAnuncio;
  titulo: string;
  texto: string;
  ciudad: string;
  fecha?: string;
  precio?: string;
}

export const CON_FECHA: readonly TipoAnuncio[] = ['trabajo', 'evento'];

/** null si se puede enviar; si no, el motivo para enseñar. `hoy` en formato YYYY-MM-DD. */
export function validarBorrador(b: Borrador, hoy: string): string | null {
  const titulo = b.titulo.trim();
  if (titulo.length < 5 || titulo.length > 80) return 'El título debe tener entre 5 y 80 letras.';
  const texto = b.texto.trim();
  if (!texto || texto.length > 500) return 'Cuéntalo en hasta 500 letras.';
  if (b.ciudad.trim().length < 2) return 'Pon la ciudad.';
  if (CON_FECHA.includes(b.tipo) && !b.fecha) return 'Pon la fecha.';
  if (b.fecha && b.fecha < hoy) return 'La fecha ya ha pasado.';
  if (b.tipo === 'trabajo') {
    const todo = `${titulo} ${texto} ${b.precio ?? ''}`;
    if (containsPhoneNumber(todo) || /@\w{3,}/.test(todo)) return 'En un trabajo no se puede poner contacto: se responde por el chat de XPEAK.';
  }
  return null;
}

const ERRORES: Record<string, string> = {
  requiere_plan: appSinVenta() ? 'No disponible en tu cuenta.' : 'Publicar y contestar trabajos es del plan Profesional.',
  sin_rol: 'Completa tu perfil (elige tu oficio) para publicar.',
  sin_sesion: 'Entra en tu cuenta para participar.',
  solo_profesionales: 'Los trabajos los publican profesionales. Para contratar, usa el formulario de solicitud.',
  falta_fecha: 'Pon la fecha.',
  fecha_pasada: 'La fecha ya ha pasado.',
  contacto: 'En un trabajo no se puede poner contacto: se responde por el chat de XPEAK.',
  demasiados_pendientes: 'Tienes 5 anuncios esperando revisión. Espera a que los aprobemos.',
};

export function mensajeError(codigo: string): string {
  const k = Object.keys(ERRORES).find(c => codigo.includes(c));
  return k ? ERRORES[k] : 'No se pudo completar. Inténtalo de nuevo.';
}

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Eventos de este viernes a domingo (o de hoy en adelante si ya es finde), máximo 3, por fecha. */
export function fiestasDelFinde(anuncios: Anuncio[], hoy: Date): Anuncio[] {
  const dia = hoy.getDay(); // 0 domingo … 6 sábado
  const aViernes = dia === 0 ? -2 : 5 - dia;
  const viernes = new Date(hoy); viernes.setDate(hoy.getDate() + aViernes);
  const domingo = new Date(viernes); domingo.setDate(viernes.getDate() + 2);
  const desde = ymd(dia === 0 || dia >= 5 ? hoy : viernes);
  const hasta = ymd(domingo);
  return anuncios
    .filter(a => a.tipo === 'evento' && a.fecha_evento && a.fecha_evento >= desde && a.fecha_evento <= hasta)
    .sort((a, b) => a.fecha_evento!.localeCompare(b.fecha_evento!))
    .slice(0, 3);
}

/** El evento pasado más reciente, para que el cuadro del finde no se quede vacío. */
export function ultimoCelebrado(anuncios: Anuncio[], hoy: Date): Anuncio | undefined {
  return anuncios
    .filter(a => a.tipo === 'evento' && a.fecha_evento && a.fecha_evento < ymd(hoy))
    .sort((a, b) => b.fecha_evento!.localeCompare(a.fecha_evento!))[0];
}

/** Un círculo por autor con evento en los próximos 7 días (hoy incluido), por fecha. */
export function circulosDeFiestas(anuncios: Anuncio[], hoy: Date): Anuncio[] {
  const fin = new Date(hoy); fin.setDate(hoy.getDate() + 6);
  const vistos = new Set<string>();
  return anuncios
    .filter(a => a.tipo === 'evento' && a.autor_id && a.fecha_evento && a.fecha_evento >= ymd(hoy) && a.fecha_evento <= ymd(fin))
    .sort((a, b) => a.fecha_evento!.localeCompare(b.fecha_evento!))
    .filter(a => !vistos.has(a.autor_id!) && !!vistos.add(a.autor_id!));
}
