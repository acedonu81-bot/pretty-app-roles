// Contestar a una solicitud sin entrar (31 dic 2026). Reglas sin nada del servidor: las usan la
// función contestar-solicitud y la página (src/contestar).
import { fechaValida, leerPeticion } from './tuFiestaReglas.ts';
import { ocultarContacto } from './ocultarContacto.ts';

/** Los que llevan equipo de música: «Llevo el sonido», «Llevo luces». Igual que ROLES_MUSICA de src/lib. */
export const ROLES_SONIDO = ['dj', 'grupo-musical', 'disco-movil'];
export const NOTA_MAX = 140;

/** Entero entre 1 y 100.000, como en el panel y en la base. */
export function leerPrecio(v: unknown): number | null {
  const n = Math.round(Number(String(v ?? '').trim().replace(',', '.')));
  return Number.isFinite(n) && n >= 1 && n <= 100_000 ? n : null;
}
/** null: sin decir. undefined: mal escrito. Medias horas, entre 0,5 y 24. */
export function leerHoras(v: unknown): number | null | undefined {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const n = Math.round(Number(s.replace(',', '.')) * 2) / 2;
  return Number.isFinite(n) && n >= 0.5 && n <= 24 ? n : undefined;
}

export interface Pide { tipo: string; servicio: string; horario: string; horas: number | null; personas: string; musica: string; mensaje: string }

/** Lo que pide el cliente, separado. Su teléfono y su correo no salen: se ven al entrar, ya contestada. */
export function loQuePide(desc: string | null | undefined): Pide {
  const d = desc ?? '';
  const campo = (n: string) => ocultarContacto((new RegExp(`\\[${n}:\\s*([^\\]]+)\\]`, 'i').exec(d)?.[1] ?? '').trim());
  const p = leerPeticion(d);
  const mensaje = ocultarContacto(d
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/Cliente particular que busca .+? para un evento de tipo [^.]+\./, ' ')
    .replace(/\s+/g, ' ')).replace(/^[\s.·]+/, '').replace(/\.{2,}$/, '.').trim();
  return { ...p, horario: ocultarContacto(p.horario), personas: campo('Personas'), musica: campo('Música'), mensaje };
}

/** Quita las llaves de los enlaces (los firmados ?t=… y los de entrar de Supabase) antes de guardar un correo en el registro. */
export const taparLlaves = (html: string) => html.replace(/([?&#](?:amp;)?(?:t|token|token_hash|code|access_token|refresh_token)=)[\w.%~-]{16,}/gi, '$1oculta');

/** Hoy en España, 2027-01-16. */
export const hoyEspana = (ahora = Date.now()) => new Date(ahora).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
/** El mismo día de la fiesta todavía se puede contestar. Sin fecha, el enlace dura 60 días. */
export function yaPaso(fecha: string | null, firmado: number, ahora = Date.now()): boolean {
  return fechaValida(fecha) ? fecha < hoyEspana(ahora) : ahora - firmado > 60 * 86_400_000;
}
