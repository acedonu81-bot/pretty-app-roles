import { claveLugar, type Coords } from './repartoCercania.ts';

// Coordenadas por clave de lugar (tabla geo_lugares). Si el lugar del evento no
// está, se busca una vez en OpenStreetMap (solo el nombre del sitio, nada del
// cliente) y se guarda, también si no existe (lat NULL) para no repetir. Con
// buscarFuera = false solo se miran las que ya están guardadas.
// deno-lint-ignore no-explicit-any
export async function coordenadas(admin: any, lugares: (string | null)[], buscarFuera = true): Promise<Map<string, Coords>> {
  const claves = [...new Set(lugares.map(claveLugar).filter(c => c.length >= 3))];
  const out = new Map<string, Coords>();
  if (!claves.length) return out;
  const { data } = await admin.from('geo_lugares').select('clave, lat, lng').in('clave', claves);
  const vistas = new Set<string>();
  for (const r of (data ?? []) as { clave: string; lat: number | null; lng: number | null }[]) {
    vistas.add(r.clave);
    if (r.lat !== null && r.lng !== null) out.set(r.clave, { lat: r.lat, lng: r.lng });
  }
  const evento = claveLugar(lugares[0]);
  if (buscarFuera && evento.length >= 3 && !vistas.has(evento)) {
    try {
      const url = 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q: `${evento}, España`, format: 'json', limit: '1', countrycodes: 'es' });
      const r = await fetch(url, { headers: { 'User-Agent': 'xpeak-reparto/1.0' }, signal: AbortSignal.timeout(4000) });
      const j = r.ok ? await r.json() as { lat: string; lon: string }[] : null;
      if (j) {
        const c = j[0] ? { lat: Number(j[0].lat), lng: Number(j[0].lon) } : null;
        await admin.from('geo_lugares').upsert({ clave: evento, lat: c?.lat ?? null, lng: c?.lng ?? null });
        if (c) out.set(evento, c);
      }
    } catch (e) { console.warn('[coordenadas] sin coordenadas de', evento, e); }
  }
  return out;
}
