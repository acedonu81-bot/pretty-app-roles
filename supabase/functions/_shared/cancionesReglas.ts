// Reglas de las canciones de una invitación (30 dic 2026). Sin red ni Deno: las usan el servidor y la web.
import { limpiar } from './invitacionReglas.ts';

export const MAX_CANCIONES = 3;
export const MAX_NO = 30;
export interface Hallada { titulo: string; artista: string }
export type EstadoCancion = 'normal' | 'fija' | 'fuera';
export interface Cancion extends Hallada { id: string; estado: EstadoCancion; votos: number }
export interface CancionInvitado extends Cancion { mia: boolean; votada: boolean }
export interface CancionPanel extends Cancion { quien: string }

export const llana = (t: string): string => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' y ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Para juntar repetidas: fuera «(Remastered 2009)», « - Live» y los invitados del artista. */
export function claves(titulo: string, artista: string): { t: string; a: string } {
  const corto = titulo.replace(/\s*[([][^)\]]*[)\]]/g, ' ').replace(/\s+-\s+.*$/, '');
  return { t: llana(corto) || llana(titulo) || titulo.toLowerCase(), a: llana(artista.split(/,|&| feat\.? | ft\.? | y | x | con /i)[0]) };
}

/** Lo que escribe la gente lo leen otros invitados: sin enlaces. */
const ENLACE = /https?:|www\.|\b[\w-]+\.(com|es|net|org|io|me|ly|gl|app|info)\b/i;
export function validarCancion(v: { titulo?: unknown; artista?: unknown }): Hallada | null {
  const titulo = limpiar(v.titulo, 80), artista = limpiar(v.artista, 60);
  return llana(titulo) && !ENLACE.test(`${titulo} ${artista}`) ? { titulo, artista } : null;
}

export function validarNo(v: unknown): string[] {
  const vistos = new Set<string>();
  return (Array.isArray(v) ? v : []).map(x => limpiar(x, 60)).filter(x => llana(x) && !vistos.has(llana(x)) && !!vistos.add(llana(x))).slice(0, MAX_NO);
}

const cerca = (a: string, b: string): boolean => { // una errata, o dos en palabras largas
  if (Math.abs(a.length - b.length) > 2 || a.length < 4) return a === b;
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(g[j - 1] + 1, f[j] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; }
  return f[b.length] <= (a.length >= 8 ? 2 : 1);
};
const VACIAS = new Set(['de', 'la', 'el', 'los', 'las', 'y', 'the', 'a', 'of']);
/** Todas las palabras buscadas tienen que estar, enteras, empezadas o con una errata. */
export function buscarEn(lista: readonly Hallada[], q: string, max = 4): Hallada[] {
  let palabras = llana(q).split(' ').filter(p => !VACIAS.has(p));
  if (!palabras.length) palabras = llana(q).split(' ').filter(Boolean);
  if (!palabras.length) return [];
  return lista.map(c => {
    const suyas = llana(`${c.titulo} ${c.artista}`).split(' ');
    let nota = 0;
    for (const p of palabras) {
      const n = suyas.includes(p) ? 3 : p.length > 1 && suyas.some(s => s.startsWith(p)) ? 2 : suyas.some(s => cerca(p, s)) ? 1 : 0;
      if (!n) return { c, nota: 0 };
      nota += n;
    }
    return { c, nota: nota + (llana(c.titulo).startsWith(palabras[0]) ? 1 : 0) };
  }).filter(x => x.nota).sort((a, b) => b.nota - a.nota).slice(0, max).map(x => x.c);
}

const VERSION = /karaoke|tribut|instrumental|originally performed|made famous|cover|piano|sped up|slowed|8 ?bit|lullaby|ringtone|cardio|workout|version flamenco|bachata version/i;
/** Una sola vez cada canción, y las imitaciones al final salvo que las pidan. */
export function ordenar(primero: Hallada[], despues: Hallada[], q: string, max = 6): Hallada[] {
  const pide = VERSION.test(q), rara = (h: Hallada) => !pide && VERSION.test(`${h.titulo} ${h.artista}`);
  const vistas = new Set<string>();
  return [...primero, ...despues.filter(h => !rara(h)), ...despues.filter(rara)].filter(h => {
    const k = claves(h.titulo, h.artista), id = `${k.t}|${k.a}`;
    return !vistas.has(id) && !!vistas.add(id);
  }).slice(0, max);
}
