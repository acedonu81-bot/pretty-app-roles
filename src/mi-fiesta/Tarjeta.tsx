import { useEffect, useState } from 'react';
import { fotoOptimizada } from '@/lib/imagen';
import type { Pro } from './api';
import { Avance } from './Avance';
import { Pausa, Play } from './iconos';
import { euros } from './reglas';
import { MUSICA, fuenteDe } from './sonido';
import { trae, trasPrecio, fechaLarga } from './textos';

export const quieto = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
export const COLORES = ['#F2A0EE', '#FFB879', '#F6D27A', '#9FE0C4', '#A9C7FF'];

/** Sus fotos, que se van turnando. Las que no cargan se quitan; sin ninguna, su inicial sobre su color. */
export function Fotos({ p, activa }: { p: Pro; activa: boolean }) {
  const [rotas, setRotas] = useState<string[]>([]);
  const [k, setK] = useState(0);
  const [vista, setVista] = useState(activa);
  useEffect(() => { if (activa) setVista(true); }, [activa]);
  // Las demás fotos se bajan al llegar a él, no todas de golpe.
  const fotos = p.fotos.filter(f => !rotas.includes(f)).slice(0, vista ? 3 : 1);
  useEffect(() => {
    if (!activa || fotos.length < 2 || quieto()) return;
    const r = window.setInterval(() => { if (!document.hidden) setK(n => n + 1); }, 5200);
    return () => window.clearInterval(r);
  }, [activa, fotos.length]);
  if (!fotos.length) return <div className="fotos sin"><b aria-hidden="true">{p.nombre.charAt(0).toUpperCase()}</b></div>;
  return (
    <div className="fotos">
      {fotos.map((f, i) => (
        <img key={f} src={fotoOptimizada(f, 1000)} alt={i === 0 ? p.nombre : ''} draggable={false} className={i === k % fotos.length ? 'on' : ''}
          onError={() => setRotas(r => [...r, f])} />
      ))}
    </div>
  );
}

/** Su foto en pequeño, con la inicial detrás por si no carga. */
export const Cara = ({ p }: { p: Pro }) => {
  const [mal, setMal] = useState(false);
  return <>{p.nombre.charAt(0).toUpperCase()}{p.fotos[0] && !mal && <img src={fotoOptimizada(p.fotos[0], 300)} alt="" draggable={false} onError={() => setMal(true)} />}</>;
};

const BARRAS = Array.from({ length: 30 }, (_, i) => 0.28 + 0.62 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));
export function Ondas() {
  return <span className="ondas" aria-hidden="true">{BARRAS.map((h, i) => <i key={i} style={{ height: `${Math.round(h * 100)}%`, animationDelay: `${-(i * 137) % 900}ms`, animationDuration: `${560 + (i * 71) % 420}ms` }} />)}</span>;
}

/** Lo que trae. Si se ha explayado, tres líneas y el resto al tocar. */
function Trae({ texto }: { texto: string }) {
  const [todo, setTodo] = useState(false);
  if (texto.length < 150 || todo) return <p className="inc">{texto}</p>;
  return <button className="inc" onClick={() => setTodo(true)}><span>{texto}</span><u>Leer todo</u></button>;
}

export interface AccionesTarjeta {
  suena: (p: Pro) => void; elige: (p: Pro) => void; duda: (p: Pro, con?: string) => void; ajuste: (p: Pro) => void; ninguno: () => void; verElegido: (p: Pro) => void;
}
interface Props extends AccionesTarjeta { p: Pro; activa: boolean; sonando: boolean; cargando: boolean; falla: boolean; ocupado: boolean; unico: boolean; elegido: string | null; audio: HTMLAudioElement | null }

export function Tarjeta({ p, activa, sonando, cargando, falla, ocupado, unico, elegido, audio, ...a }: Props) {
  const fuente = fuenteDe(p);
  const hecho = p.situacion === 'confirmado' || p.situacion === 'elegido';
  const largo = p.nombre.length;
  const suyos = p.hilo?.filter(m => m.de === 'pro').length ?? 1;
  const linea = p.situacion === 'propone'
    ? [p.otraFecha && `Te propone el ${fechaLarga(p.otraFecha)}`, p.otraCiudad && `${p.otraFecha ? 'en' : 'Te propone'} ${p.otraCiudad}`].filter(Boolean).join(' ') || 'Es su propuesta para ti'
    : trae(p);
  return (
    <>
      <Fotos p={p} activa={activa} />
      <div className={`luz${sonando ? ' on' : ''}`} /><div className="velo" />
      <div className="ab">
        <h1 className={`nom${largo > 16 ? ' xl' : largo > 7 ? ' l' : ''}`}>{p.nombre}</h1>
        {p.precio ? <p className="pre"><b>{euros(p.precio)} €</b><span>{p.situacion !== 'propone' ? trasPrecio(p) : p.otraFecha || p.otraCiudad ? 'precio total' : 'te propone'}</span></p>
          : <p className="pre"><span>Aún no ha puesto precio</span></p>}
        {linea && <Trae texto={linea.endsWith('.') || p.situacion !== 'propone' ? linea : `${linea}.`} />}
        {p.mensaje?.de === 'pro' && !hecho && <button className="dice" onClick={() => a.duda(p)}><b>{suyos > 1 ? `Te ha escrito ${suyos} mensajes` : 'Te ha escrito'}</b><span>{p.mensaje.texto}</span></button>}
        {fuente ? (
          <div className={`play${sonando ? ' on' : ''}`}>
            <button className="pulsa" aria-label={sonando ? `Parar la sesión de ${p.nombre}` : undefined} onClick={() => a.suena(p)}>
              <span className="bo">{sonando ? <Pausa /> : <Play />}</span>
              {(!sonando || cargando || !audio) && <><span className="tx">{falla ? 'No carga ahora' : cargando ? 'Cargando…' : p.rol === 'dj' ? 'Escucha cómo pincha' : 'Escucha cómo suena'}</span><Ondas /></>}
            </button>
            {sonando && !cargando && audio && <Avance audio={audio} nombre={p.nombre} />}
          </div>
        ) : MUSICA.includes(p.rol) && !hecho && !p.mensaje && !p.cubierto && (
          <div className="play"><button className="pulsa" onClick={() => a.duda(p, 'muestra')}><span className="bo"><Play /></span><span className="tx">Pídele una muestra</span></button></div>
        )}
        {hecho ? <button className="oro" onClick={() => a.verElegido(p)}>{p.situacion === 'confirmado' ? 'Ver mi fiesta' : 'Le has elegido. Ver'}</button>
          : p.cubierto ? <><p className="cub">Ya tienes a {elegido ?? 'otro profesional'} para esto.</p><button className="oro claro" onClick={() => a.duda(p)}>Escribirle</button></>
          : <>
            {p.precio ? <button className="oro" disabled={ocupado} onClick={() => a.elige(p)}>{ocupado ? 'Un momento…' : p.situacion === 'propone' ? `Acepto ${euros(p.precio)} €` : 'Lo quiero'}</button>
              : <button className="oro" onClick={() => a.duda(p, 'incluye')}>Pedirle precio</button>}
            <div className="dos"><button onClick={() => a.duda(p)}>Tengo una duda</button>
              {p.precio ? <button onClick={() => a.ajuste(p)}>¿Me lo ajustas?</button> : <button onClick={a.ninguno}>No me convence</button>}</div>
            {unico && !!p.precio && <button className="otro" onClick={a.ninguno}>No me convence, quiero ver más</button>}
          </>}
      </div>
    </>
  );
}
