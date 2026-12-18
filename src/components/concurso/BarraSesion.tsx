import { useEffect, useMemo, useRef, useState } from 'react';
import { Music, Pause, Play, X } from 'lucide-react';
import { useSoundcloudWidget } from '@/hooks/useSoundcloudWidget';
import { useMixcloudWidget } from '@/hooks/useMixcloudWidget';
import { useHearthisWidget } from '@/hooks/useHearthisWidget';
import { useContadorEscucha } from '@/hooks/useContadorEscucha';
import { leerHearthis } from '@/lib/hearthisDatos';
import { ALTO_HEARTHIS } from '@/lib/altoHearthis';
import type { Sesion } from './ReproductorConcurso';

// La barra de abajo (14 dic 2026, opción B de Daniel en pequeño): foto, nombre,
// play y una onda que se toca para avanzar. SoundCloud y Mixcloud suenan en su
// reproductor, sin verse, y aquí se manejan. Va en chunk aparte.
export interface EstadoSesion { sonando: boolean; alternar: (() => void) | null; archivo: boolean }

const ALTO = 84;
const BARRAS = 40;
// Si en este tiempo no ha arrancado (iPhone puede bloquearlo), se enseña el
// reproductor original para poder tocarlo.
const ESPERA_ARRANQUE = 6000;

const urlSoundcloud = (url: string) =>
  `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23d4af37&auto_play=true&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&show_artwork=false&visual=false`;

const srcSesion = (s: Sesion) => {
  if (!s.embedSrc) return urlSoundcloud(s.url);
  let src = s.embedSrc.replace('auto_play=false', 'auto_play=true').replace('visual=true', 'visual=false');
  if (/w\.soundcloud\.com\/player/.test(src) && !/auto_play=/.test(src)) src += `${src.includes('?') ? '&' : '?'}auto_play=true`;
  if (/mixcloud\.com|hearthis\.at/.test(src) && !/autoplay=/.test(src)) src += `${src.includes('?') ? '&' : '?'}autoplay=1`;
  return src;
};

// Onda de adorno, siempre la misma para cada sesión.
const ondaDeAdorno = (clave: string) => {
  let h = 7;
  for (const c of clave) h = (h * 31 + c.charCodeAt(0)) % 100003;
  return Array.from({ length: BARRAS }, () => { h = (h * 137 + 29) % 100003; return 25 + (h % 76); });
};

const reloj = (s: number) => {
  const t = Math.max(0, Math.floor(s || 0));
  const mm = Math.floor(t / 60) % 60, ss = String(t % 60).padStart(2, '0');
  return t >= 3600 ? `${Math.floor(t / 3600)}:${String(mm).padStart(2, '0')}:${ss}` : `${mm}:${ss}`;
};

const BarraSesion = ({ sesion, onCerrar, onEstado }: { sesion: Sesion; onCerrar: () => void; onEstado: (e: EstadoSesion) => void }) => {
  const ht = leerHearthis(sesion.embedSrc);
  const audioSrc = sesion.audioSrc ?? ht?.audio;
  const src = audioSrc ? '' : srcSesion(sesion);
  const esSc = /w\.soundcloud\.com/.test(src);
  const esMx = /mixcloud\.com/.test(src);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [audio, setAudio] = useState({ sonando: !!audioSrc, pos: 0, dur: 0 });
  const [iframe, setIframe] = useState<HTMLIFrameElement | null>(null);
  const sc = useSoundcloudWidget(esSc ? iframe : null, true);
  const mx = useMixcloudWidget(esMx ? iframe : null, true);
  const otro = useHearthisWidget(!audioSrc && !esSc && !esMx ? iframe : null);
  const widget = esSc ? sc : esMx ? mx : null;

  const sonando = audioSrc ? audio.sonando : (widget ?? otro).sonando;
  const posicion = audioSrc ? audio.pos : (widget ?? otro).posicion;
  const duracion = audioSrc ? audio.dur : widget?.duracion ?? 0;

  const alternarAudio = useMemo(() => () => {
    const a = audioRef.current;
    if (a) { if (a.paused) void a.play(); else a.pause(); }
  }, []);
  const alternar = audioSrc ? alternarAudio : widget?.alternar ?? null;
  const saltar = (s: number) => {
    if (audioSrc) { if (audioRef.current) audioRef.current.currentTime = s; setAudio(a => ({ ...a, pos: s })); }
    else widget?.saltar(s);
  };

  useContadorEscucha(sesion.escucha?.djUserId, sesion.escucha?.setUrl ?? sesion.url, sonando, posicion);
  useEffect(() => { onEstado({ sonando, alternar, archivo: !!audioSrc }); }, [sonando, alternar, audioSrc, onEstado]);

  const [haSonado, setHaSonado] = useState(false);
  const [atascado, setAtascado] = useState(false);
  useEffect(() => { if (sonando) { setHaSonado(true); setAtascado(false); } }, [sonando]);
  useEffect(() => {
    if (audioSrc || haSonado) return;
    const t = setTimeout(() => setAtascado(true), ESPERA_ARRANQUE);
    return () => clearTimeout(t);
  }, [audioSrc, haSonado]);
  // Lo que no se maneja desde fuera (otras plataformas) se ve siempre.
  const aLaVista = !audioSrc && (atascado || (!esSc && !esMx));
  // YouTube, Spotify y demás: no se pueden pausar ni mover desde fuera, así que el play y la onda
  // de la barra no harían nada (marcaban 0:00 con el vídeo en marcha). Se queda solo el suyo (18 dic 2026).
  const sinControles = !audioSrc && !esSc && !esMx && !/hearthis\.at/.test(src);
  const altoWidget = sesion.alto ?? (esSc ? 166 : /hearthis\.at/.test(src) ? ALTO_HEARTHIS : 120);
  const alto = ALTO - (sinControles ? 40 : 0) + (aLaVista ? altoWidget : 0);

  // Hueco para que la barra no tape el final de la página (ver index.css).
  useEffect(() => {
    const el = document.documentElement;
    el.toggleAttribute('data-reproductor', true);
    el.style.setProperty('--reproductor-h', `${alto + 16}px`);
    return () => { el.removeAttribute('data-reproductor'); el.style.removeProperty('--reproductor-h'); };
  }, [alto]);

  // Archivos subidos a XPEAK: su onda de verdad, si se calculó al subirlos.
  const [picos, setPicos] = useState<number[] | null>(null);
  useEffect(() => {
    if (!sesion.audioSrc) return;
    let vivo = true;
    import('@/integrations/supabase/client')
      .then(({ supabase }) => supabase.from('set_ondas').select('picos').eq('set_url', sesion.url).maybeSingle())
      .then(({ data }) => {
        const p = (data as { picos?: number[] } | null)?.picos;
        if (vivo && p?.length) setPicos(Array.from({ length: BARRAS }, (_, i) => Math.max(12, p[Math.floor((i * p.length) / BARRAS)])));
      }, () => {});
    return () => { vivo = false; };
  }, [sesion.audioSrc, sesion.url]);
  const onda = useMemo(() => picos ?? ondaDeAdorno(sesion.url), [picos, sesion.url]);

  const parte = duracion ? Math.min(1, posicion / duracion) : 0;
  const nombre = sesion.autor ?? sesion.titulo;
  const segunda = ht?.titulo ?? (sesion.autor ? sesion.titulo : sesion.subtitulo?.split(' · ')[0]);
  const titulo = segunda?.toLowerCase() === nombre.toLowerCase() ? '' : segunda;
  const foto = sesion.foto ?? ht?.foto;

  return (
    <div role="region" aria-label="Reproductor de sesiones" className="barra-sesion">
      <div className="flex items-center gap-2">
        {foto
          ? <img src={foto} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
          : <span className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center" style={{ background: '#FBF3DD', color: '#8B6A00' }}><Music size={15} /></span>}
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[0.8125rem] font-black truncate" style={{ color: '#111' }}>{nombre}</p>
          {titulo && <p className="text-[0.6875rem] font-semibold truncate" style={{ color: '#8B6A00' }}>{titulo}</p>}
        </div>
        <button type="button" onClick={onCerrar} aria-label="Cerrar el reproductor"
          className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ color: '#8a8373' }}>
          <X size={16} />
        </button>
      </div>
      {!sinControles && <div className="flex items-center gap-2 mt-1">
        <button type="button" onClick={() => alternar?.()} aria-label={sonando ? 'Pausar' : 'Reproducir'}
          className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#F5D77A,#D4AF37)', color: '#2a1d00' }}>
          {sonando ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" style={{ marginLeft: 1 }} />}
        </button>
        <span className="barra-tiempo">{reloj(posicion)}</span>
        <div className="relative flex-1 min-w-0 h-7 flex items-center gap-[2px]">
          {onda.map((h, i) => <i key={i} className={`barra-pico${i / BARRAS < parte ? ' barra-pico-oida' : ''}`} style={{ height: `${h}%` }} />)}
          <input type="range" aria-label="Avanzar la sesión" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            min={0} max={Math.floor(duracion) || 1} value={Math.floor(Math.min(posicion, duracion))} disabled={!duracion}
            onChange={e => saltar(Number(e.target.value))} />
        </div>
        <span className="barra-tiempo">{duracion ? reloj(duracion) : ''}</span>
      </div>}

      {audioSrc ? (
        <audio ref={audioRef} src={audioSrc} autoPlay preload="metadata"
          onPlay={() => setAudio(a => ({ ...a, sonando: true }))} onPause={() => setAudio(a => ({ ...a, sonando: false }))}
          onLoadedMetadata={e => { const d = e.currentTarget.duration; setAudio(a => ({ ...a, dur: Number.isFinite(d) ? d : 0 })); }}
          onTimeUpdate={e => { const t = e.currentTarget.currentTime; setAudio(a => ({ ...a, pos: t })); }}
          onEnded={() => setAudio(a => ({ ...a, sonando: false, pos: 0 }))} />
      ) : (
        // Sin verse pero dentro de la pantalla: fuera de ella Mixcloud no termina de
        // cargar, y display:none corta el audio. El * de allow: Mixcloud redirige a
        // otro origen y sin él pierde el permiso para sonar.
        <iframe ref={setIframe} title={sesion.titulo} src={src} allow="autoplay *; encrypted-media *" width="100%" height={altoWidget}
          tabIndex={aLaVista ? 0 : -1}
          style={aLaVista ? { border: 0, display: 'block', marginTop: 6, borderRadius: 10 } : { border: 0, position: 'fixed', left: 0, bottom: 0, width: 360, maxWidth: '100%', opacity: 0.01, pointerEvents: 'none', zIndex: -1 }} />
      )}
    </div>
  );
};

export default BarraSesion;
