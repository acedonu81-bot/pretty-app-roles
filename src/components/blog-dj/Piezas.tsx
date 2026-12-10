import { useState, type ReactNode } from 'react';
import { Lightbulb, Play } from 'lucide-react';
import { logEvent } from '@/lib/track';
import { TARIFAS } from '@/components/CalculadoraPrecioDJ';

const ARTICULO = '/blog/cuanto-cobra-un-dj-en-espana';
export const medirBlogDJ = (que: string) => void logEvent('cta_click', ARTICULO, `blog_dj ${que}`);

/**
 * Tarifa por hora de cada DJ de XPEAK, sin nombres. Consulta del 10 dic 2026:
 * perfiles dj/disco-movil públicos, sin demos ni admins, quitando los 0 y los
 * 40 €/h (valor por defecto del alta). Al actualizar, cambiar también TARIFAS
 * en CalculadoraPrecioDJ.
 */
export const TARIFAS_DJS = [15, 20, 25, 30, 35, 50, 50, 50, 50, 50, 60, 60, 60, 60, 60, 65, 65, 65, 70, 75, 75, 80, 80, 80, 80, 90, 97, 100, 100, 100, 100, 100, 100, 120, 150, 150, 150, 200, 350];

const TRAMOS = [
  { label: 'Menos de 50 €', min: 0, max: 49 },
  { label: '50 a 69 €', min: 50, max: 69 },
  { label: '70 a 89 €', min: 70, max: 89 },
  { label: '90 a 119 €', min: 90, max: 119 },
  { label: '120 € o más', min: 120, max: Infinity },
].map(t => ({ ...t, djs: TARIFAS_DJS.filter(r => r >= t.min && r <= t.max).length }));

/** Rotulador amarillo para la idea que hay que llevarse. */
export const Subrayado = ({ children }: { children: ReactNode }) => (
  <mark style={{ background: 'linear-gradient(transparent 55%, #FFE27A 55%)', color: 'inherit', fontWeight: 700 }}>{children}</mark>
);

export const DatoCurioso = ({ titulo = 'Dato curioso', color = '#7C3AED', children }: {
  titulo?: string; color?: string; children: ReactNode;
}) => (
  <aside className="my-10 sm:px-8">
    <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest mb-2" style={{ color }}>
      <Lightbulb size={16} /> {titulo}
    </p>
    <p className="text-2xl sm:text-3xl font-black leading-snug" style={{ color: '#161412' }}>{children}</p>
  </aside>
);

export const FotoAncha = ({ src, alt, pie }: { src: string; alt: string; pie: string }) => (
  <figure className="my-10">
    <img src={src} alt={alt} loading="lazy" className="w-full h-60 sm:h-[26rem] object-cover" />
    <figcaption className="text-sm italic mt-2" style={{ color: '#4b5563' }}>{pie}</figcaption>
  </figure>
);

const SEIS_HORAS = 6 * TARIFAS.mediana;
const APUESTAS = [200, SEIS_HORAS, 900];

export function GanchoPrecio() {
  const [voto, setVoto] = useState<number | null>(null);
  return (
    <section className="px-4 py-10 text-center" style={{ background: '#F4511E' }}>
      <p className="text-2xl sm:text-4xl font-black mb-2" style={{ color: '#fff' }}>Antes de seguir: ¿cuánto crees que cuestan 6 horas de DJ?</p>
      <p className="text-base font-bold mb-5" style={{ color: '#161412' }}>Toca tu apuesta.</p>
      <div className="flex justify-center gap-3 flex-wrap">
        {APUESTAS.map(a => (
          <button key={a} type="button" aria-pressed={voto === a}
            onClick={() => { if (voto === null) medirBlogDJ(`gancho ${a}`); setVoto(a); }}
            className="px-8 py-3 rounded-full text-2xl font-black transition-transform hover:scale-105"
            style={voto !== null && a === SEIS_HORAS
              ? { background: '#059669', color: '#fff' }
              : { background: '#fff', color: '#111', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', opacity: voto !== null && voto !== a ? 0.55 : 1 }}>
            {a} €
          </button>
        ))}
      </div>
      <p className="text-lg font-bold mt-5 min-h-[2rem]" aria-live="polite" style={{ color: '#fff' }}>
        {voto !== null && <>
          {voto === SEIS_HORAS ? '¡Clavado! ' : voto < SEIS_HORAS ? 'Te has quedado corto. ' : 'Menos de lo que pensabas. '}
          Lo habitual son unos <span style={{ background: '#FFD84D', color: '#161412', padding: '0 .35em' }}>{SEIS_HORAS} €</span>, según las tarifas de {TARIFAS.djs} DJs de XPEAK.
        </>}
      </p>
    </section>
  );
}

const COLORES = ['#60A5FA', '#2563EB', '#7C3AED', '#DB2777', '#D4AF37'];

export function GraficoTarifas() {
  const mayor = Math.max(...TRAMOS.map(t => t.djs));
  return (
    <figure id="precios" className="my-10 scroll-mt-4">
      <figcaption className="mb-4">
        <span className="block text-2xl sm:text-3xl font-black" style={{ color: '#111' }}>Lo que cobran por hora los DJs de XPEAK</span>
        <span className="text-sm" style={{ color: '#4b5563' }}>Número de DJs en cada tramo</span>
      </figcaption>
      <ul className="space-y-2.5">
        {TRAMOS.map((t, i) => (
          <li key={t.label} className="grid grid-cols-[6.5rem_1fr] sm:grid-cols-[8.5rem_1fr] items-center gap-3">
            <span className="text-xs sm:text-sm font-bold text-right" style={{ color: '#333' }}>{t.label}</span>
            <span className="flex items-center gap-2">
              <span className="h-7 rounded-r-lg" style={{ width: `${(t.djs / mayor) * 85}%`, background: COLORES[i] }} />
              <span className="text-sm font-black" style={{ color: '#111' }}>{t.djs}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs mt-4 leading-relaxed" style={{ color: '#4b5563' }}>
        Fuente: tarifas que han publicado {TARIFAS.djs} DJs en su perfil de XPEAK, consultadas en {TARIFAS.fecha}. La mayoría están en España; no es una encuesta de todo el sector.
      </p>
    </figure>
  );
}

export function ComparaTuTarifa() {
  const [tarifa, setTarifa] = useState(TARIFAS.mediana);
  const menos = TARIFAS_DJS.filter(r => r < tarifa).length;
  const pct = Math.round((menos / TARIFAS_DJS.length) * 100);
  return (
    <section id="compara" className="my-8 rounded-2xl p-5 sm:p-7 scroll-mt-4" style={{ background: '#ECFDF5', border: '2px solid #059669' }}>
      <h2 className="text-xl font-black mb-1" style={{ color: '#111' }}>¿Estás cobrando poco? Compruébalo</h2>
      <label htmlFor="mi-tarifa" className="block text-sm mb-3" style={{ color: '#374151' }}>
        Mueve la barra hasta lo que cobras por hora: <strong>{tarifa} €</strong>
      </label>
      <input id="mi-tarifa" type="range" min={20} max={200} step={5} value={tarifa}
        onChange={e => setTarifa(Number(e.target.value))}
        onPointerUp={() => medirBlogDJ(`compara ${tarifa}`)}
        className="w-full accent-[#059669] mb-4" />
      <p className="text-4xl font-black" style={{ color: '#047857' }}>{pct} %</p>
      <p className="text-base" style={{ color: '#1f2937' }}>de los DJs de XPEAK cobra menos que tú. La tarifa del medio son {TARIFAS.mediana} € la hora.</p>
    </section>
  );
}

/** YouTube solo se carga al pulsar: la página no pesa ni mete cookies antes. */
export function VideoLigero({ id, titulo, canal, alVer = () => medirBlogDJ(`video ${id}`) }: { id: string; titulo: string; canal: string; alVer?: () => void }) {
  const [activo, setActivo] = useState(false);
  return (
    <figure className="my-8">
      <div className="relative w-full overflow-hidden rounded-2xl" style={{ aspectRatio: '16 / 9', background: '#FBF3DD' }}>
        {activo ? (
          <iframe className="absolute inset-0 w-full h-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
            title={titulo} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : (
          <button type="button" onClick={() => { alVer(); setActivo(true); }}
            className="absolute inset-0 w-full h-full group" aria-label={`Ver vídeo: ${titulo}`}>
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="w-full h-full object-cover" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full flex items-center justify-center transition-transform group-hover:scale-110"
              style={{ background: '#DC2626' }}>
              <Play size={28} fill="#fff" color="#fff" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="text-xs mt-2" style={{ color: '#4b5563' }}>
        Vídeo: «{titulo}», de{' '}
        <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener" className="underline">{canal}</a> en YouTube.
      </figcaption>
    </figure>
  );
}
