import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fiesta, Pro } from './api';
import { Listo } from './iconos';
import { AJUSTES, DUDAS, euros } from './reglas';
import { MUSICA, SesionFuera, fuenteDe } from './sonido';
import { fechaLarga, mayuscula, porCanal } from './textos';

export type TipoHoja = 'duda' | 'ajuste' | 'ninguno' | 'precio' | 'propuesta' | 'sonido';
export interface HojaAbierta { tipo: TipoHoja; id: string; con?: string }

const Opcion = ({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) => (
  <button type="button" className={`opc${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}><span>{children}</span><Listo /></button>
);

/** Todo lo que os habéis escrito, con lo último a la vista. */
function Hilo({ p }: { p: Pro }) {
  const caja = useRef<HTMLDivElement>(null);
  const l = p.hilo ?? (p.mensaje ? [p.mensaje] : []);
  useEffect(() => { if (caja.current) caja.current.scrollTop = caja.current.scrollHeight; }, [l.length]);
  if (!l.length) return null;
  return <div className="hilo" ref={caja} tabIndex={0} role="group" aria-label={`Conversación con ${p.nombre}`}>
    {l.map((m, i) => <p key={i} className={m.de}>{m.de !== l[i - 1]?.de && <b>{m.de === 'pro' ? p.nombre : 'Tú'}</b>}{m.texto}</p>)}
  </div>;
}

interface Props {
  h: HojaAbierta; p: Pro | undefined; f: Fiesta; ocupado: boolean; elegido: string | null;
  cerrar: () => void; enviar: (accion: 'duda' | 'ajuste' | 'ninguno', extra: Record<string, unknown>) => void;
  elige: (p: Pro, precio: number, visto?: boolean) => void;
}

export function Hoja({ h, p, f, ocupado, elegido, cerrar, enviar, elige }: Props) {
  const [marcadas, setMarcadas] = useState<string[]>(h.con ? [h.con] : []);
  const [texto, setTexto] = useState('');
  const [tope, setTope] = useState('');
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    caja.current?.focus({ preventScroll: true });
    return () => { if (antes?.isConnected) antes.focus({ preventScroll: true }); };
  }, []);
  const toca = (o: string) => setMarcadas(m => (m.includes(o) ? m.filter(x => x !== o) : [...m, o]));
  const opciones = (l: string[], t: Record<string, string>) => l.map(o => <Opcion key={o} on={marcadas.includes(o)} onClick={() => toca(o)}>{t[o].replace(/\.$/, '')}</Opcion>);
  const musical = MUSICA.includes(p?.rol ?? '');
  const boton = (t: string, vale: boolean, alPulsar: () => void) => <button type="button" className="oro" disabled={ocupado || !vale} onClick={alPulsar}>{ocupado ? 'Enviando…' : t}</button>;

  let dentro: ReactNode = null;
  if (h.tipo === 'ninguno') {
    const M: Record<string, string> = { precio: 'Se me va de precio', estilo: 'Busco otro estilo', mas_gente: 'Quiero ver a más gente' };
    dentro = <>
      <h3>Te buscamos más</h3>
      <p>{elegido ? `Se retira lo que le has dicho a ${elegido}. ` : ''}¿Qué no te encaja? Se lo pasamos a otros profesionales y te avisamos {porCanal(f)}.</p>
      {opciones(Object.keys(M), M)}
      {boton('Buscar más', true, () => enviar('ninguno', { motivos: marcadas }))}
    </>;
  } else if (p && h.tipo === 'duda') {
    const lista = p.situacion === 'confirmado' ? [] : musical ? [...(fuenteDe(p) ? [] : ['muestra']), 'musica', 'alarga', 'sitio'].slice(0, 3) : ['trabajos', 'incluye', 'sitio'];
    if (h.con && !lista.includes(h.con)) lista.unshift(h.con);
    dentro = <>
      <h3>{p.situacion === 'libre' || p.situacion === 'propone' ? `¿Qué quieres saber de ${p.nombre}?` : `Escríbele a ${p.nombre}`}</h3>
      <Hilo p={p} />
      <p>{lista.length ? 'Toca una o escribe la tuya. ' : ''}Te contesta {porCanal(f)}.</p>
      {opciones(lista, DUDAS)}
      <textarea aria-label={`Tu mensaje para ${p.nombre}`} placeholder={lista.length ? 'Escribe tu pregunta' : 'Escribe aquí'} maxLength={300} value={texto} onChange={e => setTexto(e.target.value)} />
      {boton('Enviar', marcadas.length > 0 || !!texto.trim(), () => enviar('duda', { id: p.id, opciones: marcadas, texto }))}
    </>;
  } else if (p && h.tipo === 'ajuste') {
    const lista = musical ? ['menos_horas', 'hay_altavoces', 'sin_luces', 'tope'] : ['menos_horas', 'menos_gente', 'tope'];
    const t = Math.round(Number(tope.replace(/\./g, '').replace(',', '.')));
    const conTope = marcadas.includes('tope'), topeVale = !conTope || (t >= 1 && t <= 100_000);
    dentro = <>
      <h3>{p.nombre} pide {p.desde ? 'desde ' : ''}{euros(p.precio ?? 0)} €</h3>
      <p>Dile qué puede cambiar y te manda otro precio {porCanal(f)}.</p>
      {opciones(lista, { ...AJUSTES })}
      {conTope && <label className="tope">Mi tope<span><input inputMode="decimal" value={tope} onChange={e => setTope(e.target.value)} aria-label="Tu tope en euros" />€</span></label>}
      {boton('Pedir otro precio', marcadas.length > 0 && topeVale, () => enviar('ajuste', { id: p.id, opciones: marcadas, tope: conTope ? t : null }))}
    </>;
  } else if (p && h.tipo === 'precio') {
    dentro = <>
      <h3>¿Con qué precio?</h3>
      <p>{p.nombre} ha escrito otro precio. Mira que sea el que habéis hablado.</p>
      {p.mensaje && <blockquote><b>{p.nombre}</b>{p.mensaje.texto}</blockquote>}
      {[...p.otrosPrecios, p.precio!].map((x, i) => <button type="button" key={x} className={i ? 'oro claro' : 'oro'} disabled={ocupado} onClick={() => elige(p, x)}>{ocupado ? 'Enviando…' : `Lo quiero por ${euros(x)} €`}</button>)}
    </>;
  } else if (p && h.tipo === 'propuesta') {
    dentro = <>
      <h3>{p.nombre} te propone un cambio</h3>
      <p>Míralo bien antes de aceptar.</p>
      <div className="dat">
        <div>Día<b>{mayuscula(fechaLarga(p.otraFecha ?? f.fecha))}{p.otraFecha && <em>Tú pediste el {fechaLarga(f.fecha)}</em>}</b></div>
        <div>Sitio<b>{p.otraCiudad ?? f.ciudad}{p.otraCiudad && <em>Tú pediste {f.ciudad}</em>}</b></div>
        <div>Precio total<b>{euros(p.precio ?? 0)} €</b></div>
      </div>
      {boton('Me va bien, acepto', !!p.precio, () => elige(p, p.precio!, true))}
    </>;
  } else if (p && h.tipo === 'sonido') {
    const s = fuenteDe(p);
    dentro = <><h3>Así suena {p.nombre}</h3>{s && <SesionFuera url={s.url} nombre={p.nombre} />}</>;
  }
  return (
    <>
      <div className="tapa" onClick={cerrar} />
      <div className="hoja" role="dialog" aria-modal="true" tabIndex={-1} ref={caja}>{dentro}<button type="button" className="cerrar" onClick={cerrar}>Cerrar</button></div>
    </>
  );
}
