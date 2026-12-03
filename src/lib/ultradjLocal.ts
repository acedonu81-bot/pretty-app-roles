// PROTOTIPO (2 dic 2026). Cliente del motor local de UltraDJ (~/Music/ultradj,
// `python3 main.py`, puerto 8765). Sirve para ver cómo quedaría UltraDJ dentro
// de XPEAK con música real. En el producto (Gold) esto se sustituye por la
// lectura de la carpeta en el navegador (File System Access API, Chrome/Edge):
// la música nunca sale del ordenador del DJ.
export const ULTRADJ_BASE =
  (typeof window !== 'undefined' && window.localStorage.getItem('ultradj.apiBase')) || 'http://localhost:8765';

export type UTrack = { artist: string; title: string; bpm: number | null; key: string | null; length: number | null; path: string };
export type UStatus = { total: number; no_bpm: number; missing?: number; duplicates?: number };
export type USessionTrack = { num: number; artist: string; title: string; bpm: number; key: string; energy: number; phase: string; length: string; at: string };
export type USession = { tracks: USessionTrack[]; total: string; n: number };
export type UArtScan = { checked: number; need: number; logos: number };
export type UArtJob = {
  state: 'idle' | 'starting' | 'running' | 'done' | 'error' | 'cancelled';
  apply?: boolean; total?: number; done?: number; found?: number; written?: number; error?: string;
  recent?: { name: string; found: boolean; written: boolean }[];
};

async function j<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${ULTRADJ_BASE}${path}`, { cache: 'no-store', ...init });
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  return res.json();
}

export const uStatus = () => j<UStatus>('/api/status');
export const uLibrary = () => j<UTrack[]>('/api/library');
export const uSession = (min = 90) => j<USession>(`/api/session?duration=${min}`);
export const uArtScan = () => j<UArtScan>('/api/artwork/scan');
export const uArtStatus = () => j<UArtJob>('/api/artwork/status');
export const uArtRun = (apply: boolean) => j<UArtJob>(`/api/artwork/run?apply=${apply}`, { method: 'POST' });
export const uArtCancel = () => j<{ ok: boolean }>('/api/artwork/cancel', { method: 'POST' });

export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/** ¿Está esta canción de la lista del cliente en la biblioteca del DJ? */
export function findInLibrary(lib: UTrack[], artist: string, title: string): UTrack | undefined {
  const t = fold(title), a = fold(artist).split(' ')[0];
  return lib.find(x => { const h = fold(`${x.artist} ${x.title}`); return h.includes(t) && h.includes(a); });
}
