import { useEffect, useMemo, useState } from 'react';
import { logEvent } from '@/lib/track';

export const RUTA_MAGOS = '/blog/mago-precio-eventos-espana';
export const medirBlogMagos = (que: string) => void logEvent('cta_click', RUTA_MAGOS, `blog_magos ${que}`);

/**
 * Truco del número: se piensa uno de dos cifras y se le resta la suma de sus
 * cifras. El resultado siempre es múltiplo de 9, y en la tabla todos los
 * múltiplos de 9 llevan la misma carita. En cada ronda cambia la carita
 * ganadora. El secreto no se cuenta en la página a propósito.
 */
const GANADORAS = ['😊', '😎', '🥳', '🤩'];
const RELLENO = ['😂', '😍', '🤔', '😴', '😱', '🤓', '😜', '🥶', '🤠', '👻', ...GANADORAS];

const crearTabla = (ganadora: string) =>
  Array.from({ length: 100 }, (_, n) => (n % 9 === 0 ? ganadora : RELLENO[Math.floor(Math.random() * RELLENO.length)]));

export function TrucoMental() {
  const [ronda, setRonda] = useState(0);
  const [fase, setFase] = useState<'elige' | 'concentra' | 'final'>('elige');
  const ganadora = GANADORAS[ronda % GANADORAS.length];
  const tabla = useMemo(() => crearTabla(ganadora), [ganadora, ronda]);

  useEffect(() => {
    if (fase !== 'concentra') return;
    const t = setTimeout(() => setFase('final'), 2200);
    return () => clearTimeout(t);
  }, [fase]);

  return (
    <section id="truco" className="px-3 py-10 text-center" style={{ background: '#5B21B6', color: '#fff' }}>
      <p className="text-2xl sm:text-4xl font-black mb-4" aria-live="polite">
        {fase === 'elige' && 'Antes de seguir: voy a leerte la mente'}
        {fase === 'concentra' && 'No dejes de pensar en tu carita…'}
        {fase === 'final' && '¡Es esta!'}
      </p>

      {fase === 'elige' && <>
        <ol className="max-w-xl mx-auto text-left list-decimal pl-6 space-y-1 text-base sm:text-lg mb-6">
          <li>Piensa un número de dos cifras. <span style={{ color: '#FDE68A' }}>Por ejemplo, 47.</span></li>
          <li>Réstale la suma de sus cifras. <span style={{ color: '#FDE68A' }}>47 − 4 − 7 = 36.</span></li>
          <li>Busca tu resultado en la tabla y <strong>memoriza su carita</strong>.</li>
        </ol>
        <div className="grid grid-cols-5 min-[420px]:grid-cols-10 gap-1 max-w-2xl mx-auto mb-6">
          {tabla.map((c, n) => (
            <span key={n} className="flex items-center justify-center gap-1 rounded-md py-1" style={{ background: 'rgba(255,255,255,0.12)' }}>
              <span className="text-xs font-bold" style={{ color: '#DDD6FE' }}>{n}</span>
              <span className="text-base">{c}</span>
            </span>
          ))}
        </div>
      </>}

      {fase === 'concentra' && <p className="text-8xl my-10 animate-spin inline-block" aria-hidden="true">🔮</p>}

      {fase === 'final' && <>
        <p className="leading-none my-6 animate-bounce" style={{ fontSize: 'clamp(8rem, 30vw, 14rem)' }}>{ganadora}</p>
        <p className="text-lg mb-6">Si esto te pasa en una pantalla, imagínalo con un mago a un palmo de ti.</p>
      </>}

      <div>
        <button type="button" disabled={fase === 'concentra'}
          onClick={() => {
            if (fase === 'elige') { medirBlogMagos('truco'); setFase('concentra'); }
            else { setRonda(r => r + 1); setFase('elige'); }
          }}
          className="px-8 py-3 rounded-full text-lg font-black transition-transform hover:scale-105 disabled:opacity-40"
          style={{ background: '#FDE68A', color: '#3B0764' }}>
          {fase === 'final' ? 'Otra vez, que no me lo creo' : 'Ya tengo mi carita: léeme la mente'}
        </button>
      </div>
    </section>
  );
}

export interface Reel { id: string; poster: string; titulo: string; mago: string; usuario: string }

/** Reel de Instagram: solo se carga al pulsar, antes no entra nada de Instagram. */
export function ReelMago({ id, poster, titulo, mago, usuario }: Reel) {
  const [activo, setActivo] = useState(false);
  return (
    <figure>
      <div className="relative w-full overflow-hidden rounded-xl" style={{ aspectRatio: activo ? '9 / 16' : '4 / 5', background: '#161412' }}>
        {activo ? (
          <iframe src={`https://www.instagram.com/reel/${id}/embed/`} title={`${titulo}, de ${mago}`}
            className="absolute inset-0 w-full h-full" allow="autoplay; encrypted-media" allowFullScreen />
        ) : (
          <button type="button" onClick={() => { medirBlogMagos(`video ${id}`); setActivo(true); }}
            className="absolute inset-0 w-full h-full" aria-label={`Ver vídeo: ${titulo}, de ${mago}`}>
            <img src={poster} alt="" loading="lazy" className="w-full h-full object-cover transition-transform hover:scale-105" />
          </button>
        )}
      </div>
      <figcaption className="mt-2">
        <span className="block text-base font-black" style={{ color: '#161412' }}>{titulo}</span>
        <a href={`https://www.instagram.com/${usuario}/`} target="_blank" rel="noopener" className="text-sm underline" style={{ color: '#5B21B6' }}>
          {mago} · @{usuario}
        </a>
      </figcaption>
    </figure>
  );
}

/** Rangos de la guía de Cronoshare (13 ene 2026). Son orientativos. */
export const PRECIOS_MAGIA = [
  { tipo: 'Cumpleaños infantil', tiempo: '45-60 min', min: 120, max: 250, color: '#DB2777' },
  { tipo: 'Magia de cerca', tiempo: '1-2 h', min: 150, max: 350, color: '#7C3AED' },
  { tipo: 'Magia de salón', tiempo: '30-60 min', min: 200, max: 400, color: '#2563EB' },
  { tipo: 'Cóctel de boda', tiempo: '1-2 h', min: 200, max: 450, color: '#0891B2' },
  { tipo: 'Mentalismo', tiempo: '45-90 min', min: 250, max: 500, color: '#059669' },
  { tipo: 'Show en el banquete', tiempo: '30-60 min', min: 300, max: 700, color: '#D97706' },
  { tipo: 'Evento de empresa', tiempo: '1-3 h', min: 350, max: 1500, color: '#DC2626' },
];

export function GraficoMagia({ fuente }: { fuente: string }) {
  const TOPE = 1500;
  return (
    <figure id="precios" className="my-10 scroll-mt-4">
      <figcaption className="mb-5">
        <span className="block text-2xl sm:text-3xl font-black" style={{ color: '#111' }}>Cuánto cuesta cada tipo de magia</span>
        <span className="text-sm" style={{ color: '#4b5563' }}>De lo más barato a lo más caro, en euros</span>
      </figcaption>
      <ul className="space-y-4">
        {PRECIOS_MAGIA.map(p => (
          <li key={p.tipo}>
            <div className="flex justify-between gap-3 text-sm mb-1">
              <span style={{ color: '#161412' }}><strong>{p.tipo}</strong> · {p.tiempo}</span>
              <strong className="whitespace-nowrap" style={{ color: p.color }}>{p.min} a {p.max.toLocaleString('es-ES')} €{p.max === TOPE ? ' o más' : ''}</strong>
            </div>
            <div className="relative h-4 rounded-full" style={{ background: '#F1EEE6' }}>
              <span className="absolute h-4 rounded-full" style={{ left: `${(p.min / TOPE) * 100}%`, width: `${((p.max - p.min) / TOPE) * 100}%`, background: p.color }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs mt-4" style={{ color: '#4b5563' }}>
        Fuente: <a href={fuente} target="_blank" rel="noopener" className="underline">Cronoshare, guía de precios de magos (enero de 2026)</a>. Son precios orientativos.
      </p>
    </figure>
  );
}
