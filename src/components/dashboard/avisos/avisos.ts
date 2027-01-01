// Qué enseña la bandeja de avisos del panel y cómo se ordena (1 ene 2027).
export type Tema = 'Solicitudes' | 'Mensajes' | 'Novedades';
export type Icono = 'solicitud' | 'mensaje' | 'resena' | 'precio' | 'noticia' | 'valorar' | 'aviso';

export interface AvisoBD { id: string; type: string; title: string; body: string | null; link: string | null; is_read: boolean; created_at: string }

export interface Aviso {
  id: string;
  /** Avisos de la base de datos que apaga esta tarjeta (varios mensajes de la misma persona van juntos). */
  ids: string[];
  tema: Tema;
  icono: Icono;
  titulo: string;
  texto: string;
  cuando: string;
  boton: string;
  link: string | null;
  /** Los contadores en vivo no se marcan como leídos: se apagan al atenderlos. */
  sePuedeLeer: boolean;
}

const SOLICITUDES = /^(admin_)?(booking|booking_reminder|event_|reserva_|contrata|precio_pendiente|preseleccionado|no_seleccionado|solicitud_)/;
const DIA = 24 * 3600 * 1000;

export const temaDe = (type: string): Tema =>
  type === 'message' ? 'Mensajes' : SOLICITUDES.test(type) ? 'Solicitudes' : 'Novedades';

const iconoDe = (type: string): Icono => {
  if (type === 'aviso_tarifa' || type === 'precio_pendiente') return 'precio';
  if (type === 'pide_resena') return 'resena';
  if (type === 'pedir_valoracion' || type === 'review_pending') return 'valorar';
  if (type === 'comunicado' || type === 'mencion' || type === 'admin_comentario') return 'noticia';
  const tema = temaDe(type);
  return tema === 'Mensajes' ? 'mensaje' : tema === 'Solicitudes' ? 'solicitud' : 'aviso';
};

const botonDe = (a: AvisoBD, ahora: number): string => {
  if (!a.link) return 'Entendido';
  switch (a.type) {
    case 'message': return 'Responder';
    case 'booking':
    case 'booking_reminder':
      // Pasada una semana seguramente ya no espera respuesta: no se promete.
      return ahora - new Date(a.created_at).getTime() < 7 * DIA ? 'Contestar' : 'Ver la solicitud';
    case 'event_request': return 'Ver la oferta';
    case 'pide_resena': return 'Pedir reseña';
    case 'aviso_tarifa':
    case 'precio_pendiente': return 'Poner mi precio';
    case 'comunicado': return 'Leer';
    case 'pedir_valoracion':
    case 'review_pending': return 'Valorar';
  }
  if (a.link.includes('view=messages')) return 'Abrir el chat';
  if (a.link.includes('view=settings')) return 'Ir a Ajustes';
  return 'Ver';
};

// Sin ?tab= Flash Booking abre en «Ofertas para ti», y las solicitudes directas
// están en la pestaña de al lado.
const SOLICITUDES_URL = '/dashboard?view=flashbooking&tab=solicitudes';
const linkDe = (a: AvisoBD, esEmpresario: boolean): string | null =>
  !esEmpresario && (a.type === 'booking' || a.type === 'booking_reminder') && a.link === '/dashboard?view=flashbooking'
    ? SOLICITUDES_URL : a.link;

// Quien no ha puesto su nombre salía con su correo entero en el título.
const sinCorreo = (titulo: string) => titulo.replace(/^\S+@\S+\.\S+(?= )/, 'Alguien');

export const haceCuanto = (iso: string, ahora = Date.now()): string => {
  const m = Math.floor((ahora - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'Ahora';
  if (m < 60) return `Hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Hace ${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'Ayer' : `Hace ${d} días`;
};

/** De los avisos sin leer (del más nuevo al más viejo) a las tarjetas de la bandeja. */
export function tarjetasDe(avisos: AvisoBD[], esEmpresario: boolean, vivos: { solicitudes: number; mensajes: number }, ahora = Date.now()): Aviso[] {
  const tarjetas: Aviso[] = [];
  const mensajes = new Map<string, Aviso>();
  for (const a of avisos) {
    const previa = a.type === 'message' ? mensajes.get(a.title) : undefined;
    if (previa) { previa.ids.push(a.id); continue; }
    const t: Aviso = {
      id: a.id, ids: [a.id], tema: temaDe(a.type), icono: iconoDe(a.type), titulo: sinCorreo(a.title), texto: a.body ?? '',
      cuando: haceCuanto(a.created_at, ahora), boton: botonDe(a, ahora), link: linkDe(a, esEmpresario), sePuedeLeer: true,
    };
    if (a.type === 'message') mensajes.set(a.title, t);
    tarjetas.push(t);
  }
  for (const t of mensajes.values()) if (t.ids.length > 1) t.cuando += `, ${t.ids.length} mensajes`;

  // Lo pendiente que ya no tiene aviso sin leer sigue saliendo, una sola vez.
  const vivo = (id: string, tema: Tema, icono: Icono, titulo: string, boton: string, link: string): Aviso =>
    ({ id, ids: [], tema, icono, titulo, texto: '', cuando: 'Pendiente', boton, link, sePuedeLeer: false });
  const { solicitudes: s, mensajes: m } = vivos;
  if (m > 0 && !mensajes.size)
    tarjetas.unshift(vivo('vivo_mensajes', 'Mensajes', 'mensaje', m === 1 ? 'Tienes 1 mensaje sin leer' : `Tienes ${m} mensajes sin leer`, 'Abrir mensajes', '/dashboard?view=messages'));
  if (s > 0 && !tarjetas.some(t => t.tema === 'Solicitudes'))
    tarjetas.unshift(esEmpresario
      ? vivo('vivo_solicitudes', 'Solicitudes', 'solicitud', s === 1 ? 'Tienes 1 respuesta nueva' : `Tienes ${s} respuestas nuevas`, 'Ver', '/dashboard?view=flashbooking')
      : vivo('vivo_solicitudes', 'Solicitudes', 'solicitud', s === 1 ? 'Tienes 1 solicitud por contestar' : `Tienes ${s} solicitudes por contestar`, 'Contestar', SOLICITUDES_URL));
  return tarjetas;
}
