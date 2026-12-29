import { useMemo, useState, type MouseEvent } from 'react';
import { PLANTILLA } from './plantillas';
import { hacerPieza } from './pieza';
import { titulo, type DatosInvitacion, type IdPlantilla } from './reglas';
import './fuentes.css';
import './portada.css';

interface Props {
  plantilla: IdPlantilla;
  datos: DatosInvitacion;
  /** Con movimiento y piezas que se tocan. Sin ella es una miniatura quieta. */
  viva?: boolean;
  /** Tapada hasta que se toca, si la plantilla tiene apertura. */
  cerrada?: boolean;
}

/** Al tocar: los globos explotan (y vuelven cuando no queda ninguno), las velas se apagan, el robot salta. */
function alTocar(e: MouseEvent<HTMLElement>) {
  const pieza = (e.target as HTMLElement).closest<HTMLElement>('.g, .v, .st, .toca, .sobre');
  if (!pieza) return;
  // Las piezas `.toca` repiten su animación cada vez que se tocan.
  if (pieza.matches('.toca')) {
    const c = e.currentTarget.querySelector<HTMLElement>('.c')!;
    c.classList.remove('tocada');
    void c.offsetWidth;
    c.classList.add('tocada');
    return;
  }
  if (pieza.matches('.v')) pieza.classList.toggle('off');
  else if (pieza.matches('.g')) {
    pieza.classList.add('pop');
    const todos = [...pieza.parentElement!.children];
    if (todos.every(g => g.classList.contains('pop'))) setTimeout(() => todos.forEach(g => g.classList.remove('pop')), 1400);
  } else if (pieza.matches('.st')) {
    const robot = e.currentTarget.querySelector('.jug');
    robot?.classList.remove('salta');
    void (robot as HTMLElement | null)?.getBoundingClientRect();
    robot?.classList.add('salta');
  }
}

export default function Portada({ plantilla, datos, viva = false, cerrada = false }: Props) {
  const p = PLANTILLA[plantilla] ?? PLANTILLA.verbena;
  const [abierta, setAbierta] = useState<'no' | 'abriendo' | 'si'>('no');
  // Los textos se escapan en hacerPieza; las plantillas son código nuestro.
  const { cuerpo, tapa } = useMemo(() => {
    const pieza = hacerPieza(datos, viva);
    return { cuerpo: { __html: p.html(pieza) }, tapa: cerrada && p.apertura ? { __html: p.apertura(pieza) } : null };
  }, [p, datos, viva, cerrada]);
  return (
    <div className={`cov t-${p.id}${viva ? ' live' : ''}`} onClick={viva ? alTocar : undefined}
      {...(viva ? {} : { role: 'img', 'aria-label': `${p.nombre}: ${titulo(datos)}` })}>
      <style dangerouslySetInnerHTML={{ __html: p.css }} />
      <div className="c" aria-hidden={viva ? undefined : true} dangerouslySetInnerHTML={cuerpo} />
      {tapa && abierta !== 'si' && (
        <div className={`tapa${abierta === 'abriendo' ? ' ab' : ''}`} dangerouslySetInnerHTML={tapa}
          onClick={() => { setAbierta('abriendo'); setTimeout(() => setAbierta('si'), 1200); }} />
      )}
    </div>
  );
}
