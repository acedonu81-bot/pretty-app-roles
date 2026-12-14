// De cada sesión de hearthis ya resuelta: el audio directo (para pausar y avanzar
// en la barra propia, su widget no deja), el título y la carátula. Archivo aparte
// para no arrastrar streaming.ts al paquete principal.
export interface DatosHearthis { audio: string; titulo?: string; foto?: string }

const datos = new Map<string, DatosHearthis>();

export function recordarHearthis(embed: string, d: { stream_url?: string; title?: string; thumb?: string }) {
  if (/^https:\/\/hearthis\.(at|app)\//.test(d.stream_url ?? '')) datos.set(embed, { audio: d.stream_url!, titulo: d.title, foto: d.thumb });
}

export const leerHearthis = (embed: string | undefined) => (embed ? datos.get(embed.split('?')[0]) : undefined);
