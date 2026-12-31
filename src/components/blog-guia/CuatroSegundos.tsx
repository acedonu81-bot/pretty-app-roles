import { useEffect, useRef, useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const TROZOS = [
  { id: 'vida', t: 'Llevo pinchando desde los doce años y la música es mi pasión.', seg: 5 },
  { id: 'noche', t: 'Estuve el jueves pasado: tenéis house hasta la una y luego se va la gente.', seg: 3 },
  { id: 'enlace', t: 'Un enlace con mi mix, un vídeo y lo que cobro.', seg: 2 },
  { id: 'adjunto', t: 'Te adjunto el mix (140 MB).', seg: 2 },
  { id: 'fecha', t: 'Puedo abrir el jueves 14. Vivo a diez minutos.', seg: 2 },
  { id: 'loquesea', t: 'Toco por lo que sea, o por las copas.', seg: 2 },
];

function contesta(p: string[]): { dice: string; bien: boolean } {
  const si = (id: string) => p.includes(id);
  const seg = TROZOS.filter(t => si(t.id)).reduce((s, t) => s + t.seg, 0);
  if (seg > 8) return { dice: 'Ha leído la primera línea, ha visto lo que quedaba debajo y ha cerrado. Quita la mitad.', bien: false };
  if (si('adjunto') && !si('enlace')) return { dice: 'Está en la calle con dos rayas de cobertura. No se va a bajar 140 megas.', bien: false };
  if (si('loquesea')) return { dice: '«Si no vale nada, será por algo». Eso ha pensado. Y ha seguido con el siguiente.', bien: false };
  if (si('noche') && si('enlace') && si('fecha')) return { dice: '«Pásate el jueves y hablamos». Has estado allí, le has dado un enlace y una fecha. No le has pedido que piense.', bien: true };
  if (si('noche') && si('enlace')) return { dice: 'Ha abierto el enlace. Le ha gustado. No te contesta porque no sabe qué le estás pidiendo: pon un día.', bien: false };
  if (!si('noche')) return { dice: 'Le vale igual para su sala que para la de enfrente. Hoy le han llegado cuatro iguales.', bien: false };
  return { dice: 'Sabes de qué hablas, pero no tiene dónde oírte. Lo deja para luego, y luego no llega.', bien: false };
}

/** Montas el mensaje al programador de una sala con trozos sueltos y ves qué hace con él. */
export default function CuatroSegundos({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'cuatro_segundos');
  const [puestos, setPuestos] = useState<string[]>(['vida']);
  const [estado, setEstado] = useState<'escribe' | 'lee' | 'fin'>('escribe');
  const espera = useRef<number>();
  useEffect(() => () => clearTimeout(espera.current), []);
  const r = contesta(puestos);
  const toca = (id: string) => { clearTimeout(espera.current); setEstado('escribe'); setPuestos(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id])); };
  const envia = () => { setEstado('lee'); sonar('/sounds/guias/mensaje-sale.mp3'); espera.current = window.setTimeout(() => { setEstado('fin'); if (r.bien) sonar('/sounds/guias/mensaje-llega.mp3'); }, 1800); };
  return (
    <MarcoPieza zona={zona} color="#4C1D95" foto="bolos-3" alt="Cabina de una discoteca vista desde dentro, con el público bailando en azul" titulo="Te lee cuatro segundos" derecha
      sobre={estado !== 'escribe' && <p className="absolute left-3 right-8 bottom-3 sm:left-6 sm:bottom-6 sm:right-16 rounded-2xl rounded-br-none px-4 py-3 text-base sm:text-xl font-bold" style={{ background: '#fff', color: '#161412' }}>{estado === 'lee' ? 'Leyendo…' : r.bien ? 'Pásate el jueves y hablamos.' : 'Visto.'}</p>}
      creditos={<>El programador es inventado; su bandeja de entrada, no tanto. Avisos hechos con la boca por Froey_ en Freesound (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/dj-crowd" target="_blank" rel="noopener noreferrer">Burst</a>.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Escribes al que lleva los jueves de una sala. Toca lo que quieras poner.</p>
      <div className="flex flex-col gap-2 mt-3">{TROZOS.map(t => { const si = puestos.includes(t.id); return (
        <button key={t.id} type="button" aria-pressed={si} onClick={() => toca(t.id)} className="text-left px-4 py-2 text-base font-bold leading-snug" style={si ? { background: '#fff', color: '#161412' } : { border: '2px solid rgba(255,255,255,.5)' }}>{t.t}</button>); })}</div>
      <div className="mt-4"><button type="button" onClick={envia} disabled={estado === 'lee' || puestos.length === 0} className="px-7 py-3 text-lg font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}>{estado === 'fin' ? 'Enviarlo otra vez' : 'Enviar'}</button></div>
      <p className="text-lg sm:text-xl leading-snug mt-3 min-h-[6rem]" aria-live="polite">{estado === 'fin' && <b style={{ color: r.bien ? '#BBF7D0' : '#FFD84D' }}>{r.dice}</b>}</p>
    </MarcoPieza>
  );
}
