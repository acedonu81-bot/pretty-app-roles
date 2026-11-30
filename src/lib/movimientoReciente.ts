// Formato de la tarjeta "Ver qué piden" de Movimiento reciente (30 nov 2026).

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

/** "2027-09-10" → "10 sept 2027". Lo que no sea fecha se deja tal cual. */
export function fechaLegible(f: string | undefined): string | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f ?? '');
  if (!m) return f || undefined;
  return `${Number(m[3])} ${MESES[Number(m[2]) - 1]} ${m[1]}`;
}

const hora = (h: string) => {
  const [hh, mm] = h.split(':');
  return `${hh.padStart(2, '0')}:${(mm ?? '00').padStart(2, '0')}`;
};

/** "23-3" → "23:00 a 03:00"; "22:30-2" → "22:30 a 02:00". Lo demás, tal cual. */
export function horarioLegible(h: string | undefined): string | undefined {
  const m = /^\s*(\d{1,2}(?::\d{2})?)\s*(?:-|a)\s*(\d{1,2}(?::\d{2})?)\s*$/.exec(h ?? '');
  if (!m) return h || undefined;
  return `${hora(m[1])} a ${hora(m[2])}`;
}

const CORTO: Record<string, string> = {
  dj: 'DJ', 'grupo-musical': 'grupo musical', 'disco-movil': 'disco móvil', camarero: 'camareros',
  staff: 'personal de sala', catering: 'catering', media: 'fotógrafo o vídeo', animador: 'animación',
  azafata: 'azafatas', mago: 'mago', 'food-truck': 'food truck', alquiler: 'alquiler de equipo',
};

/** Nombre corto del oficio para frases ("DJ", no "DJ / Artista / Música en Vivo"). */
export function servicioCorto(s: string | null | undefined): string {
  if (!s) return 'un profesional';
  return CORTO[s] ?? CORTO[s.toLowerCase()] ?? s;
}
