import { euros } from './reglas';
import type { Fiesta, Pro } from './api';

const dia = (f: string, o: Intl.DateTimeFormatOptions) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-ES', { timeZone: 'UTC', ...o });
/** 16 de enero */
export const fechaCorta = (f: string) => dia(f, { day: 'numeric', month: 'long' });
/** sábado 16 de enero */
export const fechaLarga = (f: string) => dia(f, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** «tu cumpleaños», «tu fiesta privada». Sin saberlo, «tu fiesta». */
export function tuEvento(evento: string): string {
  const e = evento.trim();
  // «Pedida de mano», «Boda»… en minúscula; las siglas y nombres propios se quedan.
  return `tu ${e ? (/^[A-ZÁÉÍÓÚÑ]{2}/.test(e) ? e : e.charAt(0).toLowerCase() + e.slice(1)) : 'fiesta'}`;
}

/** «De 20:00 a 00:00» → «20:00 a 00:00». */
export const hora = (h: string) => mayuscula(h.replace(/^de\s+/i, '').trim());

export function trasPrecio(p: Pro): string {
  if (p.desde) return 'precio orientativo';
  if (p.horas) return `por ${euros(p.horas)} ${p.horas === 1 ? 'hora' : 'horas'}`;
  return 'precio total';
}
export function trae(p: Pro): string {
  const cosas = p.incluye.length ? `Trae ${p.incluye.join(' y ')}.` : '';
  const nota = p.nota.trim();
  return [cosas, nota && (/[.!?…]$/.test(nota) ? nota : `${nota}.`)].filter(Boolean).join(' ');
}

export const cuantos = (n: number) => (`los ${['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis'][n] ?? n}`);
export const porCanal = (f: Pick<Fiesta, 'canal'>) => (f.canal === 'whatsapp' ? 'por WhatsApp' : 'por correo');

export function faltan(n: number): string {
  return !n ? '' : n === 1 ? 'Queda un profesional por contestar.' : `Quedan ${n} profesionales por contestar.`;
}
