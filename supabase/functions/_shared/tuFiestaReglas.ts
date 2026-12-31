// Reglas de «Tu fiesta» sin nada del servidor: las usan también la página del cliente
// (src/mi-fiesta) y el panel del profesional, para que los tres digan lo mismo.

import { ocultarContacto } from './ocultarContacto.ts';

const HORA = 3_600_000;
const DIA = 24 * HORA;

/** 2027-01-16 y que exista ese día. */
export function fechaValida(f: string | null | undefined): f is string {
  if (!f || !/^\d{4}-\d{2}-\d{2}$/.test(f)) return false;
  const d = new Date(`${f}T12:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === f;
}

/** Hasta el final del segundo día después de la fiesta. */
export const caducaFiesta = (fecha: string) => Date.parse(`${fecha}T23:59:59Z`) + 2 * DIA;

// --- Lo que pidió -----------------------------------------------------------

/** «De 22:30 a 01:30», «23-3», «de 17 a 22» → horas. null si no se entiende. */
export function horasEntre(texto: string): number | null {
  const m = /(\d{1,2})(?:[:.h](\d{2}))?\s*(?:h|horas)?\s*(?:a|-|–|hasta)\s*(?:las\s+)?(\d{1,2})(?:[:.h](\d{2}))?/i.exec(texto);
  if (!m) return null;
  const [ini, fin] = [[m[1], m[2]], [m[3], m[4]]].map(([h, min]) => Number(h) + Number(min ?? 0) / 60);
  if (ini > 24 || fin > 24) return null;
  const horas = Math.round((((fin - ini) % 24 + 24) % 24) * 2) / 2;
  return horas > 0 && horas <= 16 ? horas : null;
}

export interface Peticion { tipo: string; servicio: string; horario: string; horas: number | null }

export function leerPeticion(desc: string | null | undefined): Peticion {
  const d = desc ?? '';
  const etiquetas = [...d.matchAll(/\[([^\]]+)\]/g)].map(x => x[1].trim());
  const sueltas = etiquetas.filter(e => !/^(personas|horario|música)\s*:/i.test(e) && !/^(particular|directa)$/i.test(e));
  const tipo = (sueltas[0] ?? /evento de tipo ([^.]+)\./.exec(d)?.[1] ?? '').trim();
  const horario = (/\[Horario:\s*([^\]]+)\]/i.exec(d)?.[1] ?? '').trim();
  return {
    tipo: /^otro$/i.test(tipo) ? '' : tipo,
    servicio: (/que busca ([^.\]]+?) para un /.exec(d)?.[1] ?? sueltas[1] ?? '').trim().toLowerCase(),
    horario, horas: horasEntre(horario),
  };
}

/** Igual que mismo_servicio en la base: elegir DJ no descarta al fotógrafo de la misma fiesta. */
export function mismoServicio(a: { desc: string | null; rol: string | null }, b: { desc: string | null; rol: string | null }): boolean {
  const [sa, sb] = [leerPeticion(a.desc).servicio, leerPeticion(b.desc).servicio];
  return sa && sb ? sa === sb : (a.rol ?? '') === (b.rol ?? '');
}

// --- El acuerdo -------------------------------------------------------------

const limpio = (v: string, n: number) => v.replace(/[[\]|;=]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n).trim();

/** Condiciones con el formato de src/lib/acuerdoChat.ts y de cerrar_acuerdo_chat. */
export function condiciones(c: { fecha: string; ciudad: string | null; precio: number; evento: string }): string | null {
  if (!fechaValida(c.fecha) || !Number.isFinite(c.precio) || c.precio < 1 || c.precio > 100_000) return null;
  const ciudad = limpio(c.ciudad ?? '', 60);
  const evento = limpio(c.evento, 60);
  const precio = String(Math.round(c.precio * 100) / 100);
  return [`f=${c.fecha.split('-').reverse().join('/')}`, `c=${/\p{L}{2}/u.test(ciudad) ? ciudad : 'España'}`, `p=${precio}`, ...(evento ? [`e=${evento}`] : [])].join(';');
}

export interface Condiciones { cruda: string; fecha: string; ciudad: string; precio: number }
function leerCond(cruda: string): Condiciones | null {
  const v = Object.fromEntries(cruda.split(';').map(p => [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1).trim()]));
  const f = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.f ?? '');
  const precio = Number((v.p ?? '').replace(',', '.'));
  if (!f || !v.c || !(precio > 0)) return null;
  return { cruda, fecha: `${f[3]}-${f[2].padStart(2, '0')}-${f[1].padStart(2, '0')}`, ciudad: v.c, precio };
}

export interface Mensaje { id: string; sender_id: string; content: string; created_at: string; deleted_at?: string | null }

/**
 * libre · elegido (el cliente ha dicho «lo quiero» y falta el profesional) · propone (el
 * profesional ha puesto condiciones) · cerrado (los dos han aceptado lo mismo).
 */
export function estadoAcuerdo(msgs: Mensaje[], cliente: string): { estado: 'libre' | 'elegido' | 'propone' | 'cerrado'; condiciones: Condiciones | null; desde: string | null } {
  let quienes: string[] = [], cond = '', desde = '', cerrado: { cond: string; desde: string } | null = null;
  for (const m of msgs) {
    const r = m.deleted_at ? null : /^\[\[acuerdo:aceptado\|ACUERDO\|(.*)\]\]$/.exec(m.content.trim());
    if (!r) continue;
    if (quienes.length && r[1] !== cond) quienes = [];
    if (!quienes.length) { cond = r[1]; desde = m.created_at; }
    if (!quienes.includes(m.sender_id)) quienes.push(m.sender_id);
    cerrado = null;
    if (quienes.length >= 2) { cerrado = { cond, desde: m.created_at }; quienes = []; }
  }
  if (cerrado) return { estado: 'cerrado', condiciones: leerCond(cerrado.cond), desde: cerrado.desde };
  if (!quienes.length) return { estado: 'libre', condiciones: null, desde: null };
  return { estado: quienes[0] === cliente ? 'elegido' : 'propone', condiciones: leerCond(cond), desde };
}

const AUTOMATICO = /^Sí, puedo\. Mi precio: /;
/** El enlace se puede reenviar: el teléfono y el correo que escribió el cliente no salen. Los del profesional, sí. */
const suTexto = (m: Mensaje, cliente: string, n: number) => {
  const t = m.content.trim();
  return (m.sender_id === cliente ? ocultarContacto(t) || 'Le pasaste tu contacto' : t).slice(0, n);
};
/** Lo último que se han escrito, sin acuerdos ni el «Sí, puedo» que pone XPEAK. */
export function ultimoMensaje(msgs: Mensaje[], cliente: string): { de: 'cliente' | 'pro'; texto: string } | null {
  const m = [...msgs].reverse().find(x => !x.deleted_at && !x.content.startsWith('[[') && !AUTOMATICO.test(x.content));
  return m ? { de: m.sender_id === cliente ? 'cliente' : 'pro', texto: suTexto(m, cliente, 600) } : null;
}

/** La conversación entera, sin lo que escribe XPEAK solo (31 dic 2026: antes solo se veía el último). */
export const hilo = (msgs: Mensaje[], cliente: string): { de: 'cliente' | 'pro'; texto: string }[] =>
  msgs.filter(x => !x.deleted_at && !x.content.startsWith('[[') && !AUTOMATICO.test(x.content)).slice(-30)
    .map(m => ({ de: m.sender_id === cliente ? 'cliente' : 'pro', texto: suTexto(m, cliente, 1000) }));

/** Precios que propone por escrito («te lo dejo en 250 €»). Se ignoran los de extras, muy por debajo. */
export function preciosEnTexto(texto: string, actual: number): number[] {
  const vistos = [...texto.matchAll(/(?<![\d.,])(\d{1,3}(?:\.\d{3})+|\d{2,6})(?:,\d{1,2})?\s*(?:€|euros?\b)/gi)].map(m => Number(m[1].replace(/\./g, '')));
  return [...new Set(vistos)].filter(p => p !== actual && p >= actual * 0.4 && p <= actual * 3).slice(0, 3);
}

// --- Textos -----------------------------------------------------------------

export const DUDAS: Record<string, string> = {
  musica: '¿Pones la música que yo te diga?', muestra: '¿Me mandas una muestra de cómo pinchas?', alarga: '¿Y si la fiesta se alarga?',
  sitio: '¿Qué necesitas en el sitio?', trabajos: '¿Me enseñas algún trabajo tuyo?', incluye: '¿Qué incluye exactamente el precio?',
};
export const AJUSTES: Record<string, string> = {
  menos_horas: 'Son menos horas.', hay_altavoces: 'En el sitio ya hay altavoces.', sin_luces: 'No necesito luces.',
  menos_gente: 'Seremos menos gente.', tope: 'Tengo un tope de dinero.',
};
export const MOTIVOS_NINGUNO = ['precio', 'estilo', 'mas_gente'];

export function textoDuda(opciones: string[], libre: string): string | null {
  const propio = libre.replace(/^[\s[]+/, '').replace(/[ \t]+/g, ' ').trim().slice(0, 300);
  const lineas = [...new Set(opciones)].map(o => DUDAS[o]).filter(Boolean).slice(0, 3);
  const t = [...lineas, propio].filter(Boolean).join('\n').slice(0, 400).trim();
  return t || null;
}

export const euros = (n: number) => n.toLocaleString('es-ES', { useGrouping: 'always', maximumFractionDigits: 2 } as unknown as Intl.NumberFormatOptions);

export function textoAjuste(opciones: string[], tope: number | null): string | null {
  const lineas = [...new Set(opciones)].filter(o => AJUSTES[o]).map(o => (o === 'tope' && tope ? `Mi tope son ${euros(tope)} €.` : AJUSTES[o]));
  return lineas.length ? `¿Me ajustas el precio? ${lineas.join(' ')} Si te encaja, pulsa «Proponer» y mándame tu nuevo precio.` : null;
}

export interface Oferta { precio: number; total: boolean; horas: number | null; incluye: string[] | null; nota: string | null }
export function textoOferta(o: Oferta): string {
  const trae = o.incluye?.length ? `, con ${o.incluye.join(' y ')}` : '';
  const precio = !o.total ? `desde ${euros(o.precio)} €` : o.horas ? `${euros(o.precio)} € por ${euros(o.horas)} ${o.horas === 1 ? 'hora' : 'horas'}` : `${euros(o.precio)} € en total`;
  // El chat no admite más de 1.000 letras: con una nota larga no se guardaba nada.
  return `Sí, puedo. Mi precio: ${precio}${trae}.${o.nota ? ` ${o.nota}` : ''}`.slice(0, 1000);
}

// --- Plazos y estado --------------------------------------------------------

/** El elegido no ha confirmado: a las 24 h, o a las 3 h si quedan menos de 3 días. */
export function tocaAvisarSinConfirmar(quieroAt: string, fecha: string | null, ahora = Date.now()): boolean {
  if (!fechaValida(fecha)) return false;
  const fiesta = Date.parse(`${fecha}T23:59:59Z`), t = Date.parse(quieroAt);
  if (!Number.isFinite(t) || ahora > fiesta) return false;
  return ahora - t >= (fiesta - t < 3 * DIA ? 3 : 24) * HORA;
}

export const CONFIRMADOS = ['confirmed', 'accepted', 'completed', 'closed'];
export function estadoFiesta(filas: { status: string; relevada_at?: string | null }[]): 'abierta' | 'esperando' | 'cancelada' | 'sin_nadie' {
  if (filas.some(f => f.status === 'disponible' || CONFIRMADOS.includes(f.status))) return 'abierta';
  if (filas.some(f => f.status === 'pending')) return 'esperando';
  return filas.some(f => f.status === 'cancelled' && !f.relevada_at) ? 'cancelada' : 'sin_nadie';
}

/** Con alguien nuevo tras «No me convence ninguno», a los apartados ya no se les cuenta. */
export function sinApartados<T extends { status: string; descartada_at?: string | null }>(filas: T[]): T[] {
  return filas.some(f => f.descartada_at) ? filas.filter(f => !f.descartada_at) : filas;
}

// --- Guardar la fecha ---------------------------------------------------------

const calFecha = (f: string, mas = 0) => new Date(Date.parse(`${f}T12:00:00Z`) + mas * 86_400_000).toISOString().slice(0, 10).replace(/-/g, '');
export interface Cita { titulo: string; fecha: string; ciudad: string; detalle: string }
/** Todo el día: el horario lo escribe el cliente a mano y una hora mal leída sería peor que ninguna. */
export function enlaceCalendario(c: Cita): string {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: c.titulo, dates: `${calFecha(c.fecha)}/${calFecha(c.fecha, 1)}`, location: c.ciudad, details: c.detalle });
  return `https://calendar.google.com/calendar/render?${q}`;
}
export function archivoCalendario(c: Cita, uid: string): string {
  const limpio = (s: string) => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//XPEAK//Tu fiesta//ES', 'BEGIN:VEVENT', `UID:${uid}@xpeak.es`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART;VALUE=DATE:${calFecha(c.fecha)}`, `DTEND;VALUE=DATE:${calFecha(c.fecha, 1)}`,
    `SUMMARY:${limpio(c.titulo)}`, `LOCATION:${limpio(c.ciudad)}`, `DESCRIPTION:${limpio(c.detalle)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
export const citaDe = (c: { evento: string; horario: string; nombre: string; fecha: string; ciudad: string }): Cita => ({
  titulo: c.evento ? `${c.evento} con ${c.nombre}` : `Fiesta con ${c.nombre}`, fecha: c.fecha, ciudad: c.ciudad,
  detalle: [c.horario && `Horario: ${c.horario}.`, 'Organizado con XPEAK.'].filter(Boolean).join(' '),
});
