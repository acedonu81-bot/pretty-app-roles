import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import { useReproductorConcurso } from '@/components/concurso/ReproductorConcurso';

// Reproductor compacto dentro de la ficha del directorio (18 dic 2026, idea de Daniel): al elegir una producción
// del abanico "MIS PRODUCCIONES", se abre un hueco entre la foto y el texto con un resorte que empuja hacia abajo
// el resto de la ficha. La foto no se toca. Solo suena una producción a la vez en toda la página.

export interface ProduccionActiva {
  djUserId: string; url: string; titulo: string; plataforma: string; embed: string; spotify: boolean; img?: string;
}

let actual: ProduccionActiva | null = null;
const subs = new Set<() => void>();
const avisar = () => subs.forEach(f => f());
export const abrirProduccion = (p: ProduccionActiva) => { actual = p; avisar(); };
export const cerrarProduccion = () => { if (actual) { actual = null; avisar(); } };
export const useProduccionActiva = () =>
  useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => actual, () => null);

// Alto fijo según la plataforma: así el hueco se anima sin medir ni saltos de layout.
const CABECERA = 40, PIE = 8;
const altoIframe = (spotify: boolean) => (spotify ? 80 : 112);
const altoTotal = (spotify: boolean) => CABECERA + altoIframe(spotify) + PIE;

const ReproductorFicha = ({ djUserId }: { djUserId: string }) => {
  const act = useProduccionActiva();
  const mia = act && act.djUserId === djUserId ? act : null;
  const [ultima, setUltima] = useState<ProduccionActiva | null>(mia);
  const raiz = useRef<HTMLDivElement>(null);
  const abierta = useRef(false);
  const { sesion } = useReproductorConcurso();

  useEffect(() => { if (mia) setUltima(mia); }, [mia]);
  // Si arranca otra cosa en la barra de abajo, esta se cierra: nunca suenan dos a la vez.
  useEffect(() => { if (sesion && mia) cerrarProduccion(); }, [sesion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Solo al abrir (no al cambiar de producción): la foto del artista se asienta un poco, como si empujara.
  useEffect(() => {
    const abre = !!mia;
    if (abre && !abierta.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const foto = raiz.current?.previousElementSibling as HTMLElement | null;
      foto?.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(8px)', offset: .35 }, { transform: 'translateY(-2px)', offset: .7 }, { transform: 'translateY(0)' }], { duration: 560, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    }
    abierta.current = abre;
  }, [mia]);

  const p = mia ?? ultima;
  const H = p ? altoTotal(p.spotify) : 0;
  return (
    <div ref={raiz} className={`rf${mia ? ' rf-abierto' : ''}`} style={{ height: mia ? H : 0 }} role="region" aria-label="Reproductor de producciones" aria-hidden={!mia}>
      {p && (
        <div className="rf-in" style={{ height: H }}>
          <div className="rf-cab">
            {p.img ? <img src={p.img} alt="" className="rf-cover" /> : <span className="rf-cover rf-cover-vacio" />}
            <span className="rf-tit"><b>{p.titulo}</b><span>{p.plataforma}</span></span>
            <button type="button" className="rf-x" onClick={cerrarProduccion} aria-label="Cerrar el reproductor" tabIndex={mia ? 0 : -1}><X size={15} strokeWidth={3} /></button>
          </div>
          {mia && (
            <iframe key={mia.url} title={`Reproductor: ${mia.titulo}`} src={mia.embed} className="rf-frame" style={{ height: altoIframe(mia.spotify) }}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          )}
        </div>
      )}
    </div>
  );
};

export default ReproductorFicha;
