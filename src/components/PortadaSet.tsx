import { useEffect, useState } from 'react';
import { parseStreamUrl } from '@/lib/streaming';
import { fotoOptimizada } from '@/lib/imagen';

// Carátula de una sesión (13 dic 2026). Sin imagen subida a XPEAK salía un
// icono vacío aunque el set tuviera su carátula en SoundCloud. Orden: la subida
// a XPEAK, la de SoundCloud, Mixcloud o hearthis y, si no hay ninguna, color con ondas.

const COLORES = [['#7C3AED', '#DB2777'], ['#F97316', '#DB2777'], ['#0EA5E9', '#4F46E5'], ['#059669', '#0EA5E9']];
const BARRAS = [34, 70, 48, 78, 22, 40, 62, 28, 54];

const pedidas = new Map<string, Promise<string | null>>();

type Respuesta = { thumbnail_url?: string; pictures?: { large?: string }; artwork_url?: string; thumb?: string };

/** Dónde preguntar por la imagen de un set y qué campo de la respuesta la trae. */
function origen(url: string): { api: string; leer: (d: Respuesta) => string | undefined } | null {
  const tipo = parseStreamUrl(url)?.type;
  const limpia = url.split('?')[0];
  if (tipo === 'SoundCloud') {
    return { api: `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(limpia)}&maxheight=300`, leer: d => d.thumbnail_url };
  }
  const ruta = () => new URL(/^https?:/i.test(limpia) ? limpia : `https://${limpia}`).pathname.replace(/^\/+|\/+$/g, '');
  if (tipo === 'Mixcloud') return { api: `https://api.mixcloud.com/${ruta()}/`, leer: d => d.pictures?.large };
  if (tipo === 'HearThis') return { api: `https://api-v2.hearthis.at/${ruta()}/`, leer: d => d.artwork_url || d.thumb };
  return null;
}

function caratulaRemota({ api, leer }: NonNullable<ReturnType<typeof origen>>): Promise<string | null> {
  let p = pedidas.get(api);
  if (!p) {
    p = fetch(api)
      .then(r => (r.ok ? r.json() : null))
      .then((d: Respuesta | null) => {
        const img = d ? leer(d) : undefined;
        return img && !img.includes('placeholder') ? img : null;
      })
      .catch(() => { pedidas.delete(api); return null; });
    pedidas.set(api, p);
  }
  return p;
}

const PortadaSet = ({ url, titulo, numero, portada, sonando = false }: {
  url: string;
  titulo: string;
  numero: number;
  /** Carátula subida a XPEAK. */
  portada?: string | null;
  sonando?: boolean;
}) => {
  const [remota, setRemota] = useState<string | null>(null);
  const [rota, setRota] = useState(false);

  useEffect(() => {
    setRemota(null);
    setRota(false);
    const de = portada ? null : origen(url);
    if (!de) return;
    let vivo = true;
    void caratulaRemota(de).then(img => { if (vivo) setRemota(img); });
    return () => { vivo = false; };
  }, [url, portada]);

  const src = portada ? fotoOptimizada(portada, 320) : remota;

  if (src && !rota) {
    // Las que no son cuadradas (cartel vertical, etc.) se ven enteras sobre su copia desenfocada.
    return (
      <div className="relative w-full h-full overflow-hidden">
        <img src={src} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 w-full h-full object-cover scale-125" style={{ filter: 'blur(14px)' }} />
        <img src={src} alt={`Portada de ${titulo}`} loading="lazy" onError={() => setRota(true)} className="absolute inset-0 w-full h-full object-contain" />
      </div>
    );
  }

  const [a, b] = COLORES[Math.max(numero - 1, 0) % COLORES.length];
  return (
    <div data-testid="portada-ondas" aria-hidden="true" className="w-full h-full flex items-center justify-center gap-[3px]" style={{ background: `linear-gradient(135deg,${a},${b})` }}>
      {sonando && <style>{'@keyframes onda-set{to{transform:scaleY(.35)}}@media (prefers-reduced-motion:reduce){[data-testid="portada-ondas"] i{animation:none!important}}'}</style>}
      {BARRAS.map((alto, i) => (
        <i key={i} className="w-[4px] sm:w-[5px] rounded-full bg-white" style={{ height: `${alto}%`, animation: sonando ? `onda-set .7s ease-in-out ${i % 2 ? '.25s' : '0s'} infinite alternate` : undefined }} />
      ))}
    </div>
  );
};

export default PortadaSet;
