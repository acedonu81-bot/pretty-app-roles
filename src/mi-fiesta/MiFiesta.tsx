import { useCallback, useEffect, useRef, useState } from 'react';
import { llamar, medir, type Fallo, type Fiesta, type Pro, type Respuesta } from './api';
import { Carrusel, type Mando } from './Carrusel';
import { Elegido } from './Elegido';
import { Hoja, type HojaAbierta, type TipoHoja } from './Hojas';
import { Pantalla } from './Pantallas';
import { fuenteDe } from './sonido';
import { porCanal } from './textos';

const hecho = (p: Pro) => p.situacion === 'confirmado' || p.situacion === 'elegido';
/** A quién enseñar al abrir: si ya eligió y no queda otra cosa por decidir, su elección. */
export function alAbrir(f: Fiesta): { pos: number; fin: string | null } {
  const suyo = f.pros.find(p => p.situacion === 'confirmado') ?? f.pros.find(p => p.situacion === 'elegido');
  const propone = f.pros.findIndex(p => p.situacion === 'propone' && !p.cubierto);
  if (propone >= 0) return { pos: propone, fin: null };
  if (!suyo) return { pos: 0, fin: null };
  const otroOficio = f.pros.findIndex(p => p.rol !== suyo.rol && p.situacion === 'libre' && !p.cubierto && !p.apartado);
  return otroOficio >= 0 ? { pos: otroOficio, fin: null } : { pos: f.pros.indexOf(suyo), fin: suyo.id };
}

export default function MiFiesta({ t }: { t: string }) {
  const [f, setF] = useState<Fiesta | null>(null);
  const [fallo, setFallo] = useState<Fallo | null>(null);
  const [pos, setPos] = useState(0);
  const [fin, setFin] = useState<string | null>(null);
  const [hoja, setHoja] = useState<HojaAbierta | null>(null);
  const [aviso, setAviso] = useState<{ n: number; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [antes, setAntes] = useState(false); // ver otra vez a los apartados
  const [son, setSon] = useState<{ id: string; estado: 'carga' | 'suena' | 'falla' } | null>(null);
  const enCurso = useRef(false), actual = useRef<Fiesta | null>(null), mando = useRef<Mando>(null), audio = useRef<HTMLAudioElement | null>(null);
  const cargada = useRef('');
  const posRef = useRef(0); posRef.current = pos;
  const libre = useRef(true); libre.current = !hoja && !ocupado;
  const oidas = useRef(new Set<string>());

  const avisa = useCallback((texto: string) => setAviso(a => ({ n: (a?.n ?? 0) + 1, texto })), []);
  useEffect(() => {
    if (!aviso) return;
    const r = window.setTimeout(() => setAviso(null), 4200);
    return () => window.clearTimeout(r);
  }, [aviso]);

  const para = useCallback(() => { audio.current?.pause(); setSon(null); }, []);

  /** Pone lo nuevo sin mover al cliente de donde está mirando. */
  const pon = useCallback((n: Fiesta) => {
    const viejo = actual.current;
    actual.current = n; setF(n); setFallo(null);
    if (!viejo) { const a = alAbrir(n); setPos(a.pos); setFin(a.fin); return; }
    const mirando = viejo.pros[posRef.current]?.id;
    const i = n.pros.findIndex(p => p.id === mirando);
    const enComparar = posRef.current >= viejo.pros.length;
    setPos(enComparar ? (n.pros.length > 1 ? n.pros.length : 0) : Math.max(0, i));
  }, []);

  const cargar = useCallback(async (refresco: boolean) => {
    if (enCurso.current) return;
    const r = await llamar(t, 'ver', refresco ? { refresco: true } : {});
    if (enCurso.current) return; // ha tocado algo mientras: manda lo suyo
    if (r.ok === false) { if (!refresco || (r.motivo !== 'red' && r.motivo !== 'error')) setFallo(r.motivo); return; }
    const viejo = actual.current;
    pon(r);
    if (!viejo) return;
    const suya = r.pros.find(p => p.situacion === 'confirmado' && viejo.pros.some(v => v.id === p.id && v.situacion !== 'confirmado'));
    const nuevo = r.pros.find(p => !viejo.pros.some(v => v.id === p.id));
    if (suya) { para(); setFin(suya.id); avisa(`${suya.nombre} ha confirmado`); }
    else if (nuevo) { setAntes(false); avisa(`${nuevo.nombre} también puede`); }
  }, [t, pon, avisa, para]);

  const muestra = !!f?.muestra;
  useEffect(() => { if (t) void cargar(false); else setFallo('invalido'); }, [t, cargar]);
  useEffect(() => {
    const mira = () => { if (!document.hidden && actual.current && libre.current) void cargar(true); };
    const r = window.setInterval(mira, muestra ? 9_000 : 60_000); // en la muestra, el DJ contesta enseguida
    document.addEventListener('visibilitychange', mira);
    return () => { window.clearInterval(r); document.removeEventListener('visibilitychange', mira); };
  }, [cargar, muestra]);
  // En segundo plano no sigue sonando.
  useEffect(() => { const calla = () => { if (document.hidden) para(); }; document.addEventListener('visibilitychange', calla); return () => document.removeEventListener('visibilitychange', calla); }, [para]);
  useEffect(() => { document.title = f ? `Tu ${f.evento ? f.evento.toLowerCase() : 'fiesta'} | XPEAK` : 'Tu fiesta | XPEAK'; }, [f]);
  // Fondo del teléfono (barra de arriba) según la pantalla.
  const oscura = !!f && !fallo && f.pros.length > 0 && !(f.pros.every(p => p.apartado) && !antes);
  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscura ? '#15120b' : '#FFF9EA'); }, [oscura]);

  const manda = async (accion: string, extra: Record<string, unknown>): Promise<Respuesta | null> => {
    if (enCurso.current) return null; // doble toque
    enCurso.current = true; setOcupado(true);
    try {
      const r = await llamar(t, accion, extra);
      if (r.ok !== false) { pon(r); return r; }
      if (r.motivo === 'red' || r.motivo === 'error') avisa('No ha llegado, puede ser la conexión. Toca otra vez.');
      else if (['invalido', 'caducado', 'apagado'].includes(r.motivo)) { setHoja(null); setFin(null); setFallo(r.motivo); }
      return r;
    } finally { enCurso.current = false; setOcupado(false); }
  };

  const nombreDe = (id: string) => actual.current?.pros.find(p => p.id === id)?.nombre ?? 'El profesional';

  const quiere = async (p: Pro, precio: number, visto = false) => {
    para();
    const r = await manda('quiero', { id: p.id, precio, oferta: p.oferta, ...(visto ? { otraFecha: p.otraFecha, otraCiudad: p.otraCiudad } : {}) });
    if (!r?.ok) return;
    switch (r.aviso) {
      case 'propuesto': case 'ya': case 'confirmado': setHoja(null); setFin(p.id); break;
      case 'cambio_fecha': case 'cambio_ciudad': setHoja({ tipo: 'propuesta', id: p.id }); break;
      case 'cambio_precio': setHoja(null); avisa(`${p.nombre} acaba de cambiar su propuesta. Míralo antes de decidir.`); break;
      case 'cubierta': setHoja(null); avisa('Ya tienes a otro profesional confirmado para esto.'); break;
      case 'limite': setHoja(null); avisa('Has cambiado muchas veces seguidas. Prueba dentro de un rato.'); break;
      default: setHoja(null); avisa(`${p.nombre} ya no está disponible.`);
    }
  };
  const elige = (p: Pro) => {
    if (p.situacion === 'propone' && (p.otraFecha || p.otraCiudad)) return abre('propuesta', p);
    if (p.otrosPrecios.length) return abre('precio', p);
    if (p.precio) void quiere(p, p.precio);
  };
  const abre = (tipo: TipoHoja, p?: Pro, con?: string) => { if (tipo !== 'sonido') para(); setHoja({ tipo, id: p?.id ?? '', con }); };

  const enviar = async (accion: 'duda' | 'ajuste' | 'ninguno', extra: Record<string, unknown>) => {
    const r = await manda(accion, extra);
    if (!r?.ok) return;
    setHoja(null);
    const n = nombreDe(String(extra.id ?? ''));
    if (accion === 'ninguno') {
      if (r.aviso === 'buscando' || r.aviso === 'ya') { setFin(null); setAntes(false); setPos(0); }
      else avisa('Ya tienes a un profesional confirmado.');
    } else if (r.aviso === 'limite') avisa('Has enviado muchos mensajes seguidos. Prueba dentro de un rato.');
    else if (r.aviso === 'no_disponible') avisa(`${n} ya no está disponible.`);
    else avisa(accion === 'ajuste' ? `Pedido. ${n} te contesta ${porCanal(r)}.` : `Enviado. ${n} te contesta ${porCanal(r)}.`);
  };

  const suena = (p: Pro) => {
    if (son?.id === p.id && son.estado !== 'falla') return para();
    const s = fuenteDe(p);
    if (!s) return;
    para();
    if (!oidas.current.has(p.id)) { oidas.current.add(p.id); medir(t, 'escucha', p.id); }
    if (!s.archivo) return abre('sonido', p);
    const a = audio.current ??= new Audio();
    a.onplaying = () => setSon({ id: p.id, estado: 'suena' });
    a.onended = () => setSon(null);
    a.onerror = () => setSon({ id: p.id, estado: 'falla' });
    // Tras una pausa sigue donde estaba; solo se carga de nuevo si es otra sesión o si falló.
    if (cargada.current !== s.url || a.error) { a.src = s.url; cargada.current = s.url; }
    setSon({ id: p.id, estado: 'carga' });
    a.play().catch((e: DOMException) => { if (e.name !== 'AbortError') setSon({ id: p.id, estado: 'falla' }); });
  };

  const ir = (n: number) => {
    if (n === pos) return;
    para(); setPos(n);
    if (f && n === f.pros.length && !oidas.current.has('compara')) { oidas.current.add('compara'); medir(t, 'compara'); }
  };

  const cerrar = useCallback(() => setHoja(null), []);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (hoja) cerrar(); else setFin(null); }
      if (hoja || fin || (e.target as HTMLElement).closest('input,textarea')) return;
      if (e.key === 'ArrowRight') mando.current?.mueve(1);
      if (e.key === 'ArrowLeft') mando.current?.mueve(-1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [hoja, fin, cerrar]);

  if (fallo) return <Pantalla que={fallo} reintenta={() => { setFallo(null); void cargar(false); }} />;
  if (!f) return <Pantalla que="cargando" />;
  if (!f.pros.length) return <Pantalla que={f.estado === 'abierta' ? 'sin_nadie' : f.estado} f={f} />;
  if (f.pros.every(p => p.apartado) && !antes) return <Pantalla que="buscando" f={f} reintenta={() => { setAntes(true); setPos(0); }} />;

  const elegido = f.pros.find(p => p.id === fin && hecho(p));
  const deHoja = hoja ? f.pros.find(p => p.id === hoja.id) : undefined;
  const suyo = f.pros.find(p => p.situacion === 'elegido');
  return (
    <div className="app">
      <Carrusel ref={mando} f={f} pos={pos} ir={ir} quieto={!!hoja || !!elegido} son={son} ocupado={ocupado} audio={audio.current}
        suena={suena} elige={elige} duda={(p, con) => abre('duda', p, con)} ajuste={p => abre('ajuste', p)} ninguno={() => abre('ninguno')} verElegido={p => { para(); setFin(p.id); }} />
      {elegido && <Elegido t={t} p={elegido} f={f} otros={f.pros.length > 1} volver={() => setFin(null)} escribir={() => abre('duda', elegido)} ninguno={() => abre('ninguno')} />}
      {hoja && (hoja.tipo === 'ninguno' || deHoja) && <Hoja key={`${hoja.tipo}${hoja.id}`} h={hoja} p={deHoja} f={f} ocupado={ocupado} elegido={suyo?.nombre ?? null} cerrar={cerrar} enviar={enviar} elige={quiere} />}
      {f.muestra && !hoja && <p className="muestra">Muestra: no se avisa a nadie</p>}
      <div className={`aviso${aviso ? ' on' : ''}`} role="status">{aviso?.texto}</div>
    </div>
  );
}
