import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Send, PenSquare, Search, Check, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAltoLibreEnPanel } from '@/hooks/useAltoLibreEnPanel';

// Chats de la cuenta oficial XPEAK (29 oct 2026). Lo que se escribe aquí sale
// con remitente XPEAK, nunca con el nombre del admin: el envío lo hace
// admin_xpeak_enviar() en el servidor. Solo se ven conversaciones donde XPEAK
// participa; los chats entre usuarios siguen siendo privados.

export interface Conversacion {
  conversation_id: string;
  otro_id: string;
  nombre: string;
  rol: string | null;
  foto: string | null;
  ultimo_texto: string | null;
  ultimo_de_xpeak: boolean | null;
  ultimo_at: string;
  sin_leer: number | string;
}

interface Mensaje {
  id: string;
  de_xpeak: boolean;
  content: string | null;
  photo_url: string | null;
  video_url: string | null;
  created_at: string;
  leido: boolean;
}

interface Destino { user_id: string; display_name: string | null; role: string | null }

// Los acuerdos del chat van con marcado interno ([[acuerdo:...]]); aquí basta con saber qué pasó.
export const textoVisible = (t: string | null) => {
  if (!t) return '';
  if (t.startsWith('[[acuerdo:propuesto|')) return 'Propuesta de contrato';
  if (t.startsWith('[[acuerdo:cancelado|')) return 'Acuerdo cancelado';
  if (t.startsWith('[[acuerdo:aceptado|')) return 'Acuerdo aceptado';
  return t;
};

const hora = (iso: string) => {
  const d = new Date(iso);
  const hoy = new Date().toDateString() === d.toDateString();
  return hoy
    ? d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

// Cada persona con su color, siempre el mismo.
const COLORES = ['#0891B2', '#F43F5E', '#0D9488', '#EA580C', '#0284C7', '#D97706'];
const colorDe = (id: string) => COLORES[[...id].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORES.length];

function Avatar({ id, nombre, foto }: { id: string; nombre: string; foto?: string | null }) {
  const color = colorDe(id);
  return (
    <span aria-hidden className="grid h-10 w-10 flex-shrink-0 place-items-center overflow-hidden rounded-full text-base font-black text-white"
      style={{ background: color, boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${color}55` }}>
      {foto ? <img src={foto} alt="" referrerPolicy="no-referrer" loading="lazy" className="h-full w-full object-cover" /> : (nombre.trim()[0] ?? '?').toUpperCase()}
    </span>
  );
}

// bind: sin él, rpc pierde su `this` y cada llamada revienta antes de salir.
const rpc = supabase.rpc.bind(supabase) as any;

export default function AdminBandejaXpeak({ onSinLeer }: { onSinLeer?: (n: number) => void }) {
  const [convs, setConvs] = useState<Conversacion[] | null>(null);
  const [error, setError] = useState(false);
  const [activa, setActiva] = useState<Conversacion | null>(null);
  const [nuevo, setNuevo] = useState<Destino | null>(null);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [q, setQ] = useState('');
  const [resultados, setResultados] = useState<Destino[]>([]);
  const hiloRef = useRef<HTMLDivElement>(null);

  const cargarConvs = useCallback(async () => {
    const { data, error: e } = await rpc('admin_xpeak_conversaciones');
    if (e) { setError(true); setConvs([]); return; }
    const filas = (data as Conversacion[]) ?? [];
    setConvs(filas);
    onSinLeer?.(filas.reduce((s, c) => s + Number(c.sin_leer), 0));
  }, [onSinLeer]);

  const cargarHilo = useCallback(async (id: string) => {
    const { data } = await rpc('admin_xpeak_mensajes', { p_conversation: id });
    setMensajes((data as Mensaje[]) ?? []);
  }, []);

  useEffect(() => {
    cargarConvs();
    const t = setInterval(cargarConvs, 60_000);
    return () => clearInterval(t);
  }, [cargarConvs]);

  useEffect(() => {
    if (!activa) return;
    cargarHilo(activa.conversation_id).then(cargarConvs);
    const t = setInterval(() => cargarHilo(activa.conversation_id), 20_000);
    return () => clearInterval(t);
  }, [activa, cargarHilo, cargarConvs]);

  // En el móvil, con un chat abierto, ocupa el alto libre de la pantalla: sin la
  // barra inferior ni la cabecera del panel (index.css), y encogiendo cuando sale
  // el teclado. Antes la caja de escribir quedaba tapada (29 dic 2026).
  const enHilo = !!(activa || nuevo);
  useLayoutEffect(() => {
    const raiz = document.documentElement;
    raiz.toggleAttribute('data-chat-abierto', enHilo);
    return () => raiz.removeAttribute('data-chat-abierto');
  }, [enHilo]);
  const [cajaRef, alto] = useAltoLibreEnPanel<HTMLDivElement>(enHilo);

  // Solo baja el hilo, y solo si hay mensaje nuevo. scrollIntoView movía la página
  // entera en cada recarga (20 s) y te sacaba de la caja mientras escribías.
  const ultimoId = mensajes[mensajes.length - 1]?.id;
  useEffect(() => {
    const hilo = hiloRef.current;
    if (hilo) hilo.scrollTop = hilo.scrollHeight;
  }, [ultimoId, alto]);

  useEffect(() => {
    if (!buscando || q.trim().length < 2) { setResultados([]); return; }
    const t = setTimeout(async () => {
      const { data } = await (supabase.from('profiles') as any)
        .select('user_id, display_name, role')
        .ilike('display_name', `%${q.trim()}%`)
        .neq('user_id', 'b8c47c26-33bd-41d7-a869-ba6fa2d22667')
        .limit(8);
      setResultados((data as Destino[]) ?? []);
    }, 250);
    return () => clearTimeout(t);
  }, [q, buscando]);

  const destinatario = activa?.otro_id ?? nuevo?.user_id ?? null;
  const nombreDestino = activa?.nombre ?? nuevo?.display_name ?? '';

  const enviar = async () => {
    const limpio = texto.trim();
    if (!limpio || !destinatario || enviando) return;
    setEnviando(true);
    const { data, error: e } = await rpc('admin_xpeak_enviar', { p_destinatario: destinatario, p_texto: limpio });
    setEnviando(false);
    if (e) { toast.error('No se ha podido enviar'); return; }
    setTexto('');
    await cargarConvs();
    if (activa) { await cargarHilo(activa.conversation_id); return; }
    // Conversación nueva: abrirla ya con su id.
    setNuevo(null);
    setActiva({ conversation_id: data as string, otro_id: destinatario, nombre: nombreDestino, rol: nuevo?.role ?? null,
      foto: null, ultimo_texto: limpio, ultimo_de_xpeak: true, ultimo_at: new Date().toISOString(), sin_leer: 0 });
  };

  const cerrar = () => { setActiva(null); setNuevo(null); setMensajes([]); setTexto(''); };

  if (convs === null) return <p className="text-sm text-muted-foreground">Cargando…</p>;
  if (error) {
    return (
      <p className="text-sm rounded-xl p-4" style={{ background: 'rgba(217,119,6,0.08)', color: '#92400e' }}>
        La bandeja aún no está activa en la base de datos (falta aplicar la migración admin_bandeja_xpeak).
      </p>
    );
  }

  return (
    // minmax(0,1fr): sin él, un enlace largo ensanchaba la columna y cortaba los globos por la derecha.
    <div ref={cajaRef} className={`rounded-3xl bg-white border-2 overflow-hidden grid grid-cols-[minmax(0,1fr)] md:grid-cols-[300px_minmax(0,1fr)] sm:min-h-[480px] ${enHilo ? 'max-sm:h-[var(--alto-chat)] max-sm:min-h-[240px] max-sm:grid-rows-[minmax(0,1fr)]' : 'min-h-[480px]'}`}
      style={{ '--alto-chat': alto ? `${alto}px` : '70dvh', borderColor: '#67D3DF', boxShadow: '0 18px 40px -18px rgba(8,145,178,0.5)' } as React.CSSProperties}>
      {/* Lista */}
      <div className={`${enHilo ? 'hidden md:flex' : 'flex'} flex-col border-r`} style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
        <div className="flex items-center justify-between px-4 py-3" style={{ background: 'linear-gradient(100deg, #FFE3A3, #FFC9B5)' }}>
          <p className="flex items-center gap-2 text-sm font-extrabold" style={{ color: '#1f2937' }}>
            <img src="/xpeaky/xpeaky.png" alt="" className="h-9 w-9 object-contain motion-safe:animate-[bounce_2.4s_ease-in-out_infinite]" />
            Chats de XPEAK
          </p>
          <button onClick={() => { setBuscando(b => !b); setQ(''); }} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full transition-transform hover:scale-105"
            style={{ color: '#fff', background: '#0E7490' }}>
            <PenSquare size={13} /> Nuevo
          </button>
        </div>
        {buscando && (
          <div className="px-3 py-2 border-b" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
            <label className="flex items-center gap-2 rounded-lg px-2 py-1.5 border" style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
              <Search size={13} style={{ color: '#6b7280' }} />
              <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar usuario por nombre"
                className="flex-1 text-sm outline-none bg-transparent" />
            </label>
            {resultados.map(r => (
              <button key={r.user_id} className="w-full text-left text-sm px-2 py-1.5 rounded-lg hover:bg-black/5"
                onClick={() => {
                  setBuscando(false); setQ('');
                  const ya = convs.find(c => c.otro_id === r.user_id);
                  if (ya) { setNuevo(null); setActiva(ya); } else { setActiva(null); setMensajes([]); setNuevo(r); }
                }}>
                <b>{r.display_name || 'Sin nombre'}</b> <span style={{ color: '#6b7280' }}>· {r.role ?? 'sin rol'}</span>
              </button>
            ))}
          </div>
        )}
        <ul className="flex-1 overflow-y-auto" style={{ maxHeight: 560 }}>
          {convs.length === 0 && <li className="px-4 py-6 text-sm" style={{ color: '#6b7280' }}>Todavía no hay conversaciones.</li>}
          {convs.map(c => {
            const n = Number(c.sin_leer);
            const sel = activa?.conversation_id === c.conversation_id;
            return (
              <li key={c.conversation_id}>
                <button onClick={() => { setNuevo(null); setActiva(c); }}
                  className="w-full text-left px-4 py-3 border-b flex gap-3 items-center transition-colors hover:bg-blue-50"
                  style={{ borderColor: 'rgba(0,0,0,0.05)', background: sel ? '#D5F5F6' : undefined, boxShadow: sel ? `inset 5px 0 0 ${colorDe(c.otro_id)}` : undefined }}>
                  <Avatar id={c.otro_id} nombre={c.nombre} foto={c.foto} />
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center justify-between gap-2">
                      <b className="text-sm truncate" style={{ color: '#111' }}>{c.nombre}</b>
                      <span className="text-[0.7rem] tabular-nums flex-shrink-0" style={{ color: '#6b7280' }}>{hora(c.ultimo_at)}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="text-xs truncate flex-1" style={{ color: n ? '#111' : '#6b7280', fontWeight: n ? 700 : 400 }}>
                        {c.ultimo_de_xpeak ? 'Tú: ' : ''}{textoVisible(c.ultimo_texto) || 'Foto o vídeo'}
                      </span>
                      {n > 0 && (
                        <span className="rounded-full text-[0.7rem] font-black px-1.5" style={{ background: '#DB2777', color: '#fff' }}>{n}</span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Hilo */}
      <div className={`${enHilo ? 'flex' : 'hidden md:flex'} flex-col min-w-0 min-h-0`}>
        {!enHilo ? (
          <div className="m-auto flex flex-col items-center gap-3 px-6 text-center">
            <img src="/xpeaky/xpeaky.png" alt="" className="h-32 w-32 object-contain motion-safe:animate-[bounce_2.4s_ease-in-out_infinite]" />
            <p className="text-sm font-semibold" style={{ color: '#374151' }}>
              Elige una conversación o pulsa "Nuevo". Lo que escribas aquí le llega como XPEAK.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 px-4 py-2.5 text-white" style={{ background: 'linear-gradient(100deg, #0E7490, #0891B2 55%, #0D9488)' }}>
              <button onClick={cerrar} className="md:hidden p-1 -ml-1" aria-label="Volver"><ArrowLeft size={16} /></button>
              <Avatar id={destinatario ?? ''} nombre={nombreDestino || '?'} foto={activa?.foto} />
              <b className="min-w-0 truncate text-base">{nombreDestino || 'Sin nombre'}</b>
              {(activa?.rol ?? nuevo?.role) && (
                <span className="rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: '#FFD84D', color: '#1f2937' }}>{activa?.rol ?? nuevo?.role}</span>
              )}
            </div>
            <div ref={hiloRef} className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-2 sm:max-h-[480px]" style={{ background: 'linear-gradient(180deg, #CFF4F7 0%, #E8FAF6 45%, #FFF1D6 100%)' }}>
              {nuevo && <p className="text-xs text-center" style={{ color: '#6b7280' }}>Conversación nueva. El primer mensaje la abre.</p>}
              {mensajes.map(m => (
                <div key={m.id} className={`flex ${m.de_xpeak ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300 ${m.de_xpeak ? 'rounded-br-md' : 'rounded-bl-md'}`}
                    style={m.de_xpeak
                      ? { background: '#FF6B57', color: '#2B0A05', boxShadow: '0 6px 14px -8px rgba(255,107,87,0.9)' }
                      : { background: '#fff', border: `2px solid ${colorDe(activa?.otro_id ?? '')}`, color: '#111' }}>
                    {m.content && <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{textoVisible(m.content)}</p>}
                    {m.photo_url && <a href={m.photo_url} target="_blank" rel="noreferrer" className="text-xs underline">Ver foto</a>}
                    {m.video_url && <a href={m.video_url} target="_blank" rel="noreferrer" className="text-xs underline ml-2">Ver vídeo</a>}
                    <p className="text-[0.7rem] mt-1 flex items-center justify-end gap-1" style={{ color: m.de_xpeak ? '#4A1208' : '#6b7280' }}>
                      {hora(m.created_at)}
                      {/* Como WhatsApp: un tick enviado, doble de color leído. */}
                      {m.de_xpeak && (m.leido
                        ? <CheckCheck size={14} style={{ color: '#075985' }} aria-label="Leído" />
                        : <Check size={14} style={{ color: '#7C2D12' }} aria-label="Enviado" />)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-end gap-2 px-3 py-3 border-t" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
              {/* La caja crece con el texto: una copia invisible marca la altura. */}
              <div className="grid flex-1 min-w-0 max-h-24 sm:max-h-60 overflow-y-auto rounded-2xl border-2 bg-white transition-shadow focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.2)]" style={{ borderColor: '#0891B2' }}>
                <div aria-hidden className="invisible min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] px-3 py-2 text-base sm:text-sm [grid-area:1/1] sm:min-h-[4.75rem]">{texto + ' '}</div>
                <textarea value={texto} onChange={e => setTexto(e.target.value)} rows={1} maxLength={4000}
                  placeholder="Escribe como XPEAK…"
                  onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) enviar(); }}
                  className="resize-none overflow-hidden bg-transparent min-w-0 px-3 py-2 text-base sm:text-sm outline-none [grid-area:1/1]" />
              </div>
              <button onClick={enviar} disabled={!texto.trim() || enviando}
                className="flex flex-shrink-0 items-center gap-1 rounded-full px-4 sm:px-5 py-2.5 text-sm font-bold text-white transition-transform enabled:hover:scale-105 disabled:opacity-40"
                style={{ background: 'linear-gradient(100deg, #C2410C, #E11D48)' }}>
                <Send size={14} /> Enviar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
