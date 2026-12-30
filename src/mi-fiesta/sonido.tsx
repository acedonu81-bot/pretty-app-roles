import { useEffect, useState } from 'react';
import { esArchivoSubido, sesionDeFicha } from '@/lib/sesionFicha';
import { parseStreamUrl, resolveHearthisProfile, resolveHearthisTrack, resolveSoundcloudShort } from '@/lib/streaming';
import type { Pro } from './api';

export const MUSICA = ['dj', 'grupo-musical', 'disco-movil'];
export interface Fuente { url: string; archivo: boolean }
/** La misma sesión que suena en su ficha del directorio. */
export function fuenteDe(p: Pro): Fuente | null {
  if (!MUSICA.includes(p.rol)) return null;
  const url = sesionDeFicha(p.sesiones, p.audio, p.sesionElegida);
  return url ? { url, archivo: esArchivoSubido(url) } : null;
}

const ALTO: Record<string, number> = { SoundCloud: 166, Mixcloud: 120, HearThis: 150 };
export const sitioDe = (url: string) => parseStreamUrl(url)?.type ?? 'su página';

async function reproductor(url: string): Promise<string | null> {
  const p = parseStreamUrl(url);
  if (!p || !(p.type in ALTO)) return null;
  let e: string | null = p.embedUrl;
  if (p.needsResolve) {
    e = p._soundcloudShort ? await resolveSoundcloudShort(p._soundcloudShort)
      : p.isProfile ? await resolveHearthisProfile(p._hearthisUser!) : await resolveHearthisTrack(p._hearthisUser!, p._hearthisSlug!);
  }
  if (!e) return null;
  if (p.type === 'SoundCloud') return e.replace('visual=true', 'visual=false').replace('auto_play=false', 'auto_play=true');
  return p.type === 'Mixcloud' ? `${e}&autoplay=1` : e;
}

/** Sesiones que viven fuera: su propio reproductor, a la vista, y si no carga, el enlace. */
export function SesionFuera({ url, nombre }: { url: string; nombre: string }) {
  const [src, setSrc] = useState<string | null | undefined>(undefined);
  const sitio = sitioDe(url);
  useEffect(() => {
    let vivo = true;
    reproductor(url).then(r => { if (vivo) setSrc(r); });
    return () => { vivo = false; };
  }, [url]);
  return (
    <>
      <div className="fuera" style={{ height: src === null ? 0 : ALTO[sitio] ?? 166 }}>
        {src && <iframe src={src} title={`Sesión de ${nombre} en ${sitio}`} allow="autoplay" />}
        {src === undefined && <span>Cargando su sesión…</span>}
      </div>
      <a className="enlace" href={/^https?:/i.test(url) ? url : `https://${url}`} target="_blank" rel="noopener noreferrer">
        {src === null ? `Escúchalo en ${sitio}` : `Abrir en ${sitio}`}
      </a>
    </>
  );
}
