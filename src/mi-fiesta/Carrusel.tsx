import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { Fiesta } from './api';
import { Izquierda } from './iconos';
import { euros } from './reglas';
import { COLORES, Cara, Tarjeta, type AccionesTarjeta } from './Tarjeta';
import { cuantos, faltan, fechaCorta, fechaLarga, mayuscula, trae, trasPrecio, tuEvento } from './textos';

export interface Mando { mueve: (d: 1 | -1) => void }
interface Props extends AccionesTarjeta {
  f: Fiesta; pos: number; ir: (n: number) => void; quieto: boolean; ocupado: boolean; audio: HTMLAudioElement | null;
  son: { id: string; estado: 'carga' | 'suena' | 'falla' } | null;
}

export const Carrusel = forwardRef<Mando, Props>(function Carrusel({ f, pos, ir, quieto, son, ocupado, audio, ...a }, ref) {
  const N = f.pros.length, varios = N > 1, ultimo = varios ? N : 0;
  const app = useRef<HTMLDivElement>(null), pista = useRef<HTMLDivElement>(null);
  const g = useRef({ x: 0, y: 0, dx: 0, lado: '' as '' | 'x' | 'y', cogido: false, movido: false, primera: true });
  const irA = (n: number) => ir(Math.max(0, Math.min(ultimo, n)));
  useImperativeHandle(ref, () => ({ mueve: d => irA(pos + d) }));

  const coloca = (animado: boolean) => {
    const p = pista.current;
    if (!p) return;
    p.style.transition = animado ? '' : 'none';
    p.style.transform = `translateX(${-pos * 100}%)`;
  };
  useLayoutEffect(() => { coloca(!g.current.primera); g.current.primera = false; }, [pos, N]);
  // Lo que no se ve no se puede tocar ni leer con el lector de pantalla.
  useEffect(() => {
    [...(pista.current?.children ?? [])].forEach((x, i) => { (x as HTMLElement).inert = i !== pos || quieto; });
    const arriba = app.current?.querySelector<HTMLElement>('.arr');
    if (arriba) arriba.inert = quieto;
  }, [pos, N, quieto]);

  useEffect(() => {
    const mueve = (e: PointerEvent) => {
      const s = g.current;
      if (!s.cogido) return;
      s.dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (!s.lado && Math.hypot(s.dx, dy) > 9) s.lado = Math.abs(s.dx) > Math.abs(dy) ? 'x' : 'y';
      if (s.lado !== 'x' || !pista.current || !app.current) return;
      s.movido = true;
      const tope = (pos === 0 && s.dx > 0) || (pos === ultimo && s.dx < 0) ? 0.25 : 1;
      pista.current.style.transition = 'none';
      pista.current.style.transform = `translateX(${-pos * app.current.clientWidth + s.dx * tope}px)`;
    };
    const suelta = () => {
      const s = g.current;
      if (!s.cogido) return;
      s.cogido = false;
      if (s.lado === 'x') {
        const n = Math.abs(s.dx) > (app.current?.clientWidth ?? 390) * 0.17 ? Math.max(0, Math.min(ultimo, pos + (s.dx < 0 ? 1 : -1))) : pos;
        if (n === pos) coloca(true); else ir(n);
      }
      // El toque con el que se arrastra no puede pulsar además el botón que había debajo.
      window.setTimeout(() => { s.movido = false; }, 30);
    };
    window.addEventListener('pointermove', mueve); window.addEventListener('pointerup', suelta); window.addEventListener('pointercancel', suelta);
    return () => { window.removeEventListener('pointermove', mueve); window.removeEventListener('pointerup', suelta); window.removeEventListener('pointercancel', suelta); };
  });

  const elegido = f.pros.find(p => p.situacion === 'confirmado')?.nombre ?? null;
  const comparando = varios && pos === N;
  const todos = cuantos(N);
  return (
    <div className="carr" ref={app}
      onPointerDown={e => { if (quieto || !e.isPrimary) return; Object.assign(g.current, { x: e.clientX, y: e.clientY, dx: 0, lado: '', cogido: true, movido: false }); }}
      onClickCapture={e => { if (g.current.movido) { e.preventDefault(); e.stopPropagation(); } }}>
      <div className="pista" ref={pista}>
        {f.pros.map((p, i) => (
          <section key={p.id} className="pan" aria-label={p.nombre} style={{ '--c': COLORES[i % COLORES.length] } as React.CSSProperties}>
            <Tarjeta p={p} activa={i === pos && !quieto} sonando={son?.id === p.id && son.estado !== 'falla'} cargando={son?.id === p.id && son.estado === 'carga'}
              falla={son?.id === p.id && son.estado === 'falla'} ocupado={ocupado} unico={!varios} elegido={elegido} audio={audio} {...a} />
          </section>
        ))}
        {varios && (
          <section className="pan jun" aria-label={`Comparar ${todos}`}>
            <h2>{mayuscula(todos)} juntos</h2>
            <p>Para {tuEvento(f.evento)} del {fechaLarga(f.fecha)}{f.ciudad ? ` en ${f.ciudad}` : ''}. {faltan(f.pendientes)}</p>
            {f.pros.map((p, i) => (
              <article className="fi" key={p.id} style={{ '--c': COLORES[i % COLORES.length] } as React.CSSProperties}>
                <button className="im" onClick={() => ir(i)} aria-label={`Ver a ${p.nombre}`}><Cara p={p} /></button>
                <div className="t">
                  <div className="l1"><b>{p.nombre}</b>{p.precio && <strong>{p.desde && <i>Desde </i>}{euros(p.precio)} €</strong>}</div>
                  <small>{[p.precio && !p.desde ? `${mayuscula(p.situacion === 'propone' ? 'te lo propone' : trasPrecio(p))}.` : '', trae(p)].filter(Boolean).join(' ') || 'Pregúntale qué incluye.'}</small>
                  <div className="bb">
                    {p.situacion === 'confirmado' || p.situacion === 'elegido' ? <button className="q" onClick={() => a.verElegido(p)}>{p.situacion === 'confirmado' ? 'Confirmado' : 'Elegido'}</button>
                      : p.precio && !p.cubierto ? <button className="q" disabled={ocupado} onClick={() => a.elige(p)}>{p.situacion === 'propone' ? 'Acepto' : 'Lo quiero'}</button> : null}
                    <button className="v" onClick={() => ir(i)}>Ver más</button>
                  </div>
                </div>
              </article>
            ))}
            {!elegido && <button className="nin" onClick={a.ninguno}>No me convence ninguno</button>}
          </section>
        )}
      </div>
      <div className={`arr${comparando ? ' osc' : ''}`}>
        {varios && <div className="ray" aria-hidden="true">{Array.from({ length: N + 1 }, (_, i) => <i key={i} className={i <= pos ? 'on' : ''} />)}</div>}
        <div className="inf"><span>{mayuscula(tuEvento(f.evento))}, {fechaCorta(f.fecha)}</span>
          {varios && <button onClick={() => ir(comparando ? 0 : N)}>{comparando ? <><Izquierda />Volver</> : `Comparar ${todos}`}</button>}</div>
      </div>
    </div>
  );
});
