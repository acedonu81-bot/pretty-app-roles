// Reglas de las invitaciones de pago (26 dic 2026). Sin red ni Deno: las usan igual el
// servidor, que decide, y la web, que solo las enseña.

export type ClaveServicio = 'invitacion' | 'canciones' | 'album' | 'dedicatorias' | 'resumen';
export interface Servicio { clave: string; nombre: string; centimos: number; requiere: string | null; a_la_venta: boolean }

/** Solo para enseñarlo. Lo que se cobra sale de servicios_evento; un test comprueba que coinciden. */
export const PRECIO_INVITACION = 999;
export const TOPE = 1999;
const MINIMO_STRIPE = 50;

export const TIPOS = {
  'Cumpleaños': (e?: string) => (e ? `cumple ${e}` : 'celebra su cumpleaños'),
  'Aniversario': () => 'celebran su aniversario',
  'Comunión': () => 'hace la comunión',
  'Bautizo': () => 'se bautiza',
  'Graduación': () => 'se gradúa',
  'Despedida': () => 'se despide',
  'Fiesta privada': () => 'te invita a su fiesta',
  'Evento de empresa': () => 'te invita a su evento',
  'Otra celebración': () => 'te invita a celebrarlo',
} as const;
export type Tipo = keyof typeof TIPOS;

export const PLANTILLAS = ['espejos', 'hinchable', 'eclipse', 'bodegon', 'papel', 'gala', 'cabina', 'globos', 'cartel', 'verbena', 'tarta', 'piscina', 'embarque', 'marquesina', 'arcade'] as const;
export type IdPlantilla = typeof PLANTILLAS[number];

export interface DatosInvitacion {
  tipo: Tipo; nombre: string; edad: string; fecha: string; hora: string;
  lugar: string; mensaje: string; acompanantes: boolean;
}

export const LIMITES = { nombre: 28, lugar: 90, mensaje: 300, invitado: 60, acompanantes: 5 } as const;

export const frase = (d: Pick<DatosInvitacion, 'tipo' | 'edad'>): string => (TIPOS[d.tipo] ?? TIPOS['Otra celebración'])(d.edad);
export const titulo = (d: DatosInvitacion): string => `${d.nombre} ${frase(d)}`;

// Quita caracteres de control y los que dan la vuelta al texto; junta espacios.
export const limpiar = (v: unknown, max: number, saltos = false): string => {
  let s = String(v ?? '').normalize('NFC').replace(/[\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '');
  // eslint-disable-next-line no-control-regex
  s = saltos ? s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/[\u0000-\u001F\u007F]/g, ' ');
  return [...s.replace(/[ \u00A0]+/g, ' ').trim()].slice(0, max).join('');
};

const DIA = /^\d{4}-\d{2}-\d{2}$/;
export const hoyMadrid = (ahora = new Date()): string => ahora.toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
export const sumaDias = (dia: string, n: number): string => {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const diaReal = (s: string) => DIA.test(s) && !isNaN(Date.parse(`${s}T12:00:00Z`)) && sumaDias(s, 0) === s;

export type Validacion<T> = { ok: true; datos: T } | { ok: false; campo: string; error: string };

/** `minimo`: primer día admitido. Al crear es hoy; al editar, una fiesta ya empezada no se bloquea. */
export function validarDatos(v: unknown, hoy: string, minimo = hoy): Validacion<DatosInvitacion> {
  const d = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const mal = (campo: string, error: string) => ({ ok: false as const, campo, error });
  const tipo = String(d.tipo ?? '') as Tipo;
  if (!Object.prototype.hasOwnProperty.call(TIPOS, tipo)) return mal('tipo', 'Elige qué celebráis.');
  const nombre = limpiar(d.nombre, LIMITES.nombre);
  if (!nombre) return mal('nombre', 'Falta el nombre.');
  const edad = tipo === 'Cumpleaños' ? limpiar(d.edad, 3) : '';
  if (edad && !/^[1-9]\d{0,2}$/.test(edad)) return mal('edad', 'La edad va en números.');
  const fecha = String(d.fecha ?? '');
  if (!diaReal(fecha)) return mal('fecha', 'Falta la fecha.');
  if (fecha < minimo) return mal('fecha', 'Esa fecha ya ha pasado.');
  if (fecha > sumaDias(hoy, 730)) return mal('fecha', 'La fecha tiene que ser de los próximos dos años.');
  const hora = String(d.hora ?? '').slice(0, 5);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return mal('hora', 'Falta la hora.');
  const lugar = limpiar(d.lugar, LIMITES.lugar);
  if (lugar.length < 3) return mal('lugar', 'Falta el lugar.');
  return { ok: true, datos: { tipo, nombre, edad, fecha, hora, lugar, mensaje: limpiar(d.mensaje, LIMITES.mensaje, true), acompanantes: d.acompanantes === true } };
}

export const plantillaValida = (p: unknown): p is IdPlantilla => PLANTILLAS.includes(p as IdPlantilla);

export function correoValido(v: unknown): string | null {
  const c = String(v ?? '').trim().toLowerCase();
  return c.length <= 254 && /^[^\s@<>"',;:\\]+@[^\s@<>"',;:\\]+\.[^\s@<>"',;:\\.]{2,}$/.test(c) ? c : null;
}

/** El mismo buzón escrito de otra forma (ana+1@, a.n.a@gmail.com). Solo para contar, nunca para escribir. */
export function buzon(correo: string): string {
  const [u, d] = correo.split('@');
  const gmail = d === 'gmail.com' || d === 'googlemail.com';
  const base = u.split('+')[0];
  return `${gmail ? base.replace(/\./g, '') : base}@${gmail ? 'gmail.com' : d}`;
}

/** Una conexión IPv6 tiene millones de direcciones: se cuenta su red (/64), no cada una. */
export function redDe(ip: string): string {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [a, b] = ip.toLowerCase().split('::');
  const izq = a ? a.split(':') : [], der = b ? b.split(':') : [];
  const todo = b === undefined ? izq : [...izq, ...Array(Math.max(0, 8 - izq.length - der.length)).fill('0'), ...der];
  return todo.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}

export function validarRespuesta(v: unknown, admiteAcompanantes: boolean): Validacion<{ nombre: string; viene: boolean; acompanantes: number }> {
  const r = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const nombre = limpiar(r.nombre, LIMITES.invitado);
  if (nombre.length < 2) return { ok: false, campo: 'nombre', error: 'Escribe tu nombre para que sepan quién eres.' };
  if (typeof r.viene !== 'boolean') return { ok: false, campo: 'viene', error: 'Di si vienes o no.' };
  const n = Number(r.acompanantes ?? 0);
  const acompanantes = r.viene && admiteAcompanantes && Number.isInteger(n) ? Math.max(0, Math.min(LIMITES.acompanantes, n)) : 0;
  return { ok: true, datos: { nombre, viene: r.viene, acompanantes } };
}

export interface Calculo { conceptos: string[]; total: number; aCobrar: number }

/**
 * Lo que se cobra al querer `extras`. `ya` son los conceptos pagados y `pagado` lo que costaron.
 * Nadie pasa de 19,99 € por evento, y por debajo de 0,50 € (mínimo de Stripe) no se cobra.
 * Lanza si algo no está a la venta: el navegador no decide ni precios ni catálogo.
 */
export function calcular(servicios: Servicio[], extras: string[], ya: string[] = [], pagado = 0): Calculo {
  const porClave = new Map(servicios.map(s => [s.clave, s]));
  const quiere = new Set<string>(['invitacion', ...ya, ...extras]);
  for (const k of [...quiere]) {
    const s = porClave.get(k);
    if (!s) throw new Error(`servicio_desconocido:${k}`);
    if (s.requiere) quiere.add(s.requiere);
  }
  const conceptos = servicios.filter(s => quiere.has(s.clave) && !ya.includes(s.clave)).map(s => s.clave);
  for (const k of conceptos) if (!porClave.get(k)!.a_la_venta) throw new Error(`no_a_la_venta:${k}`);
  const total = Math.min(TOPE, [...quiere].reduce((a, k) => a + porClave.get(k)!.centimos, 0));
  const dif = Math.max(0, total - pagado);
  return { conceptos, total, aCobrar: dif < MINIMO_STRIPE ? 0 : dif };
}

export const euros = (centimos: number): string => `${(centimos / 100).toFixed(2).replace('.', ',')} €`;

const GUARDAN_MAS = ['album', 'dedicatorias', 'resumen'];
/** 30 días después de la fiesta, o 90 si lleva álbum, dedicatorias o resumen. */
export const fechaBorrado = (fecha: string, conceptos: string[] = []): string =>
  sumaDias(fecha, conceptos.some(c => GUARDAN_MAS.includes(c)) ? 90 : 30);

export const fechaLarga = (dia: string, o: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }): string =>
  diaReal(dia) ? new Date(`${dia}T12:00:00Z`).toLocaleDateString('es-ES', { ...o, timeZone: 'UTC' }) : '';

export interface FilaRespuesta { nombre: string; viene: boolean; acompanantes: number }
export const cuentaInvitados = (rs: FilaRespuesta[]) => {
  const si = rs.filter(r => r.viene);
  return { personas: si.reduce((a, r) => a + 1 + r.acompanantes, 0), si: si.length, no: rs.length - si.length };
};

/** CSV para Excel en español. Un nombre que empiece como fórmula se neutraliza. */
export function csvInvitados(rs: FilaRespuesta[]): string {
  const q = (s: string) => `"${s.replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  return '\uFEFFNombre;Respuesta;Acompañantes\r\n' + rs.map(r => [q(r.nombre), r.viene ? 'Viene' : 'No viene', r.acompanantes].join(';')).join('\r\n');
}

/** Cita de calendario en hora «flotante»: la del lugar de la fiesta, sin convertir de zona. */
export function calendario(d: DatosInvitacion, url: string, ahora = new Date()): string {
  const x = (s: string) => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const ini = d.fecha.replace(/-/g, '') + 'T' + d.hora.replace(':', '') + '00';
  const f = new Date(`${d.fecha}T${d.hora}:00Z`);
  f.setUTCHours(f.getUTCHours() + 4);
  const compacto = (y: Date) => y.toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//XPEAK//Invitaciones//ES', 'BEGIN:VEVENT', `UID:${url.split('/').pop()}@xpeak.es`,
    `DTSTAMP:${compacto(ahora)}`, `DTSTART:${ini}`, `DTEND:${compacto(f).replace('Z', '')}`, `SUMMARY:${x(titulo(d))}`,
    `LOCATION:${x(d.lugar)}`, `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
