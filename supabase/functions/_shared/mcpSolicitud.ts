// Solicitud que llega desde un asistente de IA (ChatGPT, Claude...). Desde el
// 28 dic 2026 entra por la misma puerta que el formulario de la web, la función
// particular-solicitud: mismo reparto a varios profesionales, mismos límites y
// mismos correos. Aquí solo se traduce de un lado al otro.
import { leerEstilos } from './musicaSolicitud.ts';
import { textoSeguro } from './textoSeguro.ts';

// Rol del directorio -> servicio que reparte particular-solicitud
// (ROLES_POR_SERVICIO). Los que no están solo se pueden pedir a uno en concreto.
const SERVICIO_REPARTIBLE: Record<string, string> = {
  dj: 'DJ', 'disco-movil': 'Disco móvil', 'grupo-musical': 'Música en directo', media: 'Fotógrafo / vídeo',
  staff: 'Camareros', catering: 'Catering', 'food-truck': 'Food truck', animador: 'Animación', mago: 'Animación',
  azafata: 'Azafatas', alquiler: 'Alquiler de equipo',
};

export const ROLES_REPARTIBLES = Object.keys(SERVICIO_REPARTIBLE);

type Cuerpo = {
  name: string; email: string; eventType: string; service: string; date: string; location: string;
  personas: string; horario: string; musica: string; message: string; origen: string; profesional_id?: string;
};

const OBLIGATORIOS = ['nombre_solicitante', 'contacto_solicitante', 'fecha_evento', 'ubicacion_evento', 'tipo_evento'];

export function prepararSolicitud(args: Record<string, unknown>, origen: string): { ok: true; body: Cuerpo } | { ok: false; error: string } {
  const t = (k: string) => typeof args[k] === 'string' || typeof args[k] === 'number' ? String(args[k]).trim() : '';
  const falta = OBLIGATORIOS.find(k => !t(k));
  if (falta) return { ok: false, error: `Falta el campo requerido: ${falta}. Pídeselo al usuario, no lo inventes.` };

  const email = t('contacto_solicitante').toLowerCase();
  if (!/^[a-z0-9._%+-]{1,64}@[a-z0-9.-]{1,180}\.[a-z]{2,24}$/.test(email)) {
    return { ok: false, error: 'contacto_solicitante tiene que ser un email válido: ahí le llegan las respuestas de los profesionales.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t('fecha_evento'))) {
    return { ok: false, error: 'fecha_evento tiene que ir como AAAA-MM-DD, por ejemplo 2027-03-14.' };
  }

  const profesional = t('professional_user_id');
  const rol = t('rol').toLowerCase();
  if (!profesional && !rol) return { ok: false, error: 'Falta rol (para pedir presupuesto a varios) o professional_user_id (para pedírselo a uno).' };
  if (!profesional && !SERVICIO_REPARTIBLE[rol]) {
    return { ok: false, error: `Con el rol "${rol.slice(0, 40)}" hay que elegir a un profesional: busca con buscar_profesionales y manda su professional_user_id. A varios a la vez solo se puede pedir: ${ROLES_REPARTIBLES.join(', ')}.` };
  }

  const estilos = Array.isArray(args.estilos_musica) ? args.estilos_musica.join('|') : '';
  return { ok: true, body: {
    name: t('nombre_solicitante'), email, eventType: t('tipo_evento'), service: SERVICIO_REPARTIBLE[rol] ?? '',
    date: t('fecha_evento'), location: t('ubicacion_evento'), personas: t('personas'), horario: t('horario'),
    musica: leerEstilos(estilos).join('|'), message: t('descripcion'), origen,
    ...(profesional ? { profesional_id: profesional } : {}),
  } };
}

/** Lo que se le cuenta al asistente. Nunca incluye `acceso`, el enlace para entrar en la cuenta. */
export function textoSolicitud(status: number, r: Record<string, unknown> | null): { text: string; isError: boolean } {
  if (status !== 200 || !r?.ok) {
    return { isError: true, text: typeof r?.error === 'string' ? r.error : 'No se pudo enviar la solicitud. Se puede pedir en https://xpeak.es' };
  }
  const bien = (text: string) => ({ isError: false, text });
  if (r.verificar) {
    return bien('Falta un paso: XPEAK ha mandado un correo al usuario con un botón para confirmar. La solicitud todavía no ha salido; sale en cuanto lo pulse (vale 48 horas, que mire también en spam).');
  }
  const despues = ' Las respuestas y los precios le llegan por correo. No hay nada reservado ni pagado: el usuario decide con quién sigue.';
  if (typeof r.profesional === 'string') return bien(`Solicitud enviada a ${textoSeguro(r.profesional, 60)}.${despues}`);
  const n = Number(r.enviadas) || 0;
  if (!n) return bien('Solicitud recibida. Ahora mismo no hay ningún profesional que encaje cerca, así que la mira el equipo de XPEAK a mano y contesta por correo.');
  return bien(`Solicitud enviada a ${n} ${n === 1 ? 'profesional' : 'profesionales'} de la zona.${despues}`);
}

// Las tiendas de plugins (ChatGPT) prueban la app con casos escritos por nosotros.
// Con este correo la solicitud se comprueba igual, pero no sale: así una revisión
// no avisa a profesionales reales. Se dice tal cual en la respuesta y en los casos.
export const CORREO_REVISION = 'revision@xpeak.es';
export const TEXTO_REVISION = 'Datos completos y correctos. Este es el correo de revisión de XPEAK, así que es una comprobación: no se ha avisado a ningún profesional. Con el correo de un usuario, la solicitud sale de verdad y las respuestas y los precios le llegan por correo. No hay nada reservado ni pagado.';
export const esRevision = (correo: unknown): boolean =>
  typeof correo === 'string' && correo.trim().toLowerCase() === CORREO_REVISION;

const DATOS_PERSONALES = ['nombre_solicitante', 'contacto_solicitante', 'descripcion', 'professional_name'];

/** Registro de uso: qué se busca, sin quién lo pide. */
export const paraLog = (args: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(args).filter(([k]) => !DATOS_PERSONALES.includes(k)));

/** Desde qué asistente llega, para la columna origen (solo la ve XPEAK). */
export const origenIA = (userAgent: string | null): string =>
  /openai|chatgpt/i.test(userAgent ?? '') ? 'ia|chatgpt' : /claude|anthropic/i.test(userAgent ?? '') ? 'ia|claude' : 'ia|otra';
