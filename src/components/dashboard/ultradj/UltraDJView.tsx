import { useEffect, useMemo, useState } from 'react';
import { Music2, CalendarHeart, ListMusic, ImageIcon, Check, X, Ban, Clock, Download, Search, PlugZap, Crown } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import {
  uStatus, uLibrary, uSession, uArtScan, uArtStatus, uArtRun, uArtCancel, findInLibrary, fold,
  type UStatus, type UTrack, type USession, type UArtScan, type UArtJob,
} from '@/lib/ultradjLocal';

/**
 * UltraDJ dentro de XPEAK (PROTOTIPO, plan Gold).
 *
 * Dirección visual (2 dic 2026): el color viene de la TONALIDAD. La rueda
 * Camelot que usa cualquier DJ tiene 12 colores; cada canción lleva su
 * cuadrado de tonalidad en ese color. El elemento memorable es un vinilo cuyo
 * sello central es esa rueda. Superficies en crema dorado, bordes negros de
 * 2 px y sombras duras sin difuminar; los botones se hunden al pulsarlos.
 * Los datos de música son REALES (motor local); el evento, la lista del
 * cliente y los momentos son de ejemplo.
 */
const C = {
  paper: '#FFFFFF',   // tarjetas, como el resto del panel
  cream: '#FFF8E1',   // crema de marca para fondos suaves
  gold: '#E0BC4B',    // dorado de marca
  goldSoft: '#FBEBB5',
  coral: '#FFDCD6',
  coralStrong: '#FF9C8F',
  mint: '#D6F2E2',
  lilac: '#E6DEFF',
  ok: '#059669',
  black: '#0a0908',
};
const B = '1px solid rgba(10,9,8,0.12)';
const LINE = '1px solid rgba(10,9,8,0.08)';
/** Sombra suave con tinte dorado, la de las tarjetas de XPEAK. */
const shadow = (n: number) => `0 ${n * 2}px ${n * 5}px -${n}px rgba(184,148,30,0.30), 0 1px 2px rgba(10,9,8,0.05)`;

/** Color Camelot: matiz por número (1 a 12), A más intenso, B más claro. */
function camelot(key: string | null | undefined): string | null {
  const m = /^(\d{1,2})([AB])$/i.exec((key ?? '').trim());
  if (!m) return null;
  const hue = ((parseInt(m[1], 10) - 1) * 30 + 15) % 360;
  return m[2].toUpperCase() === 'A' ? `hsl(${hue} 80% 55%)` : `hsl(${hue} 90% 70%)`;
}
const card: React.CSSProperties = { background: C.paper, border: B, borderRadius: 24, boxShadow: shadow(6) };

type Tab = 'eventos' | 'musica' | 'sesion' | 'caratulas';
const TABS: { id: Tab; label: string; icon: typeof Music2 }[] = [
  { id: 'eventos', label: 'Eventos', icon: CalendarHeart },
  { id: 'musica', label: 'Mi música', icon: Music2 },
  { id: 'sesion', label: 'Sesión', icon: ListMusic },
  { id: 'caratulas', label: 'Carátulas', icon: ImageIcon },
];

// Evento de ejemplo: lo que el cliente habría marcado en "Prepara tu fiesta".
const OBLIGATORIAS: { artist: string; title: string; momento: string }[] = [
  { artist: 'Earth, Wind & Fire', title: 'September', momento: 'Entrada' },
  { artist: 'Marc Anthony', title: 'Vivir mi vida', momento: 'Pista' },
  { artist: 'Alvaro Soler', title: 'Sofia', momento: 'Pista' },
  { artist: 'Avicii', title: 'Wake Me Up', momento: 'Pista' },
  { artist: 'Bad Bunny', title: 'Tití me preguntó', momento: 'Pista' },
  { artist: 'Pitbull', title: 'Timber', momento: 'Pista' },
  { artist: 'Shakira', title: 'Hips Don\'t Lie', momento: 'Pista' },
  { artist: 'Daddy Yankee', title: 'Gasolina', momento: 'Pista' },
  { artist: 'Lasgo', title: 'Something', momento: 'Pista' },
  { artist: 'ATB', title: '9 PM', momento: 'Pista' },
];
const PROHIBIDAS = [
  { artist: 'Luis Fonsi', title: 'Despacito', motivo: 'La odia el novio' },
  { artist: 'Los del Río', title: 'Macarena', motivo: 'Sin motivo' },
];

/** Botón con sombra dura: se hunde al pulsar. */
function Btn({ children, onClick, disabled, primary, title }: {
  children: React.ReactNode; onClick?: () => void; disabled?: boolean; primary?: boolean; title?: string;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} title={title}
      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-black transition-[transform,box-shadow] duration-75 active:scale-[0.97] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black disabled:opacity-50 disabled:cursor-not-allowed"
      style={{ background: primary ? 'linear-gradient(135deg,#E8C85A,#C9A227)' : '#fff', color: C.black, border: primary ? '1px solid rgba(138,106,0,0.45)' : B, borderRadius: 999, boxShadow: shadow(3) }}>
      {children}
    </button>
  );
}

/** Cuadrado de tonalidad: el color es la tonalidad Camelot de la canción. */
function KeyChip({ k, size = 34, missing }: { k?: string | null; size?: number; missing?: boolean }) {
  const bg = missing
    ? `repeating-linear-gradient(135deg, ${C.coralStrong} 0 5px, #fff 5px 10px)`
    : camelot(k) ?? '#fff';
  return (
    <span className="grid place-items-center flex-shrink-0 font-black"
      style={{ width: size, height: size, background: bg, border: B, borderRadius: 10, boxShadow: '0 2px 6px -2px rgba(10,9,8,0.25)', fontSize: size > 36 ? 15 : 12, color: C.black }}>
      {missing ? <X size={size * 0.5} strokeWidth={3} /> : (k ?? '-')}
    </span>
  );
}

/**
 * Disco en vectores (SVG): nítido a cualquier tamaño y pantalla. Surcos finos,
 * separadores de pista, sello con la rueda Camelot y puntos de estroboscopio
 * en el borde. Gira despacio (una vuelta cada 28 s) y el reflejo de luz se
 * queda fijo encima, como en un plato real. Sin movimiento si el sistema pide
 * reducirlo.
 */
const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [200 + r * Math.cos(a), 200 + r * Math.sin(a)] as const;
};
const GROOVES = Array.from({ length: 62 }, (_, i) => 84 + i * 1.65);
const TRACK_GAPS = [108, 131, 152, 171];
const STROBE = Array.from({ length: 72 }, (_, i) => {
  const [x1, y1] = polar(189, i * 5), [x2, y2] = polar(193.5, i * 5);
  return { x1, y1, x2, y2, o: i % 2 ? 0.5 : 0.22 };
});

/* ───────────── Giradiscos ─────────────
 * Todo en vectores. La base y el brazo son SVG a escala 520x420; el disco va
 * en medio como capa propia para poder girar. Al cargar, el brazo baja del
 * reposo y apoya la aguja en el surco; después el disco gira una vuelta cada
 * 28 s. El LED del botón refleja si la biblioteca está conectada. Sin
 * movimiento si el sistema pide reducirlo (el brazo queda ya apoyado). */
const PIVOT = { x: 448, y: 74 };
const NEEDLE = { x: 282, y: 123 };
const ARM_DEG = (Math.atan2(PIVOT.y - NEEDLE.y, PIVOT.x - NEEDLE.x) * 180) / Math.PI;
const ARM_LEN = Math.hypot(PIVOT.x - NEEDLE.x, PIVOT.y - NEEDLE.y);

function Disc({ name }: { name: string }) {
  // El nombre cabe en un arco de unas 235 unidades: se reduce si es largo.
  const nameSize = Math.max(8.5, Math.min(19, 235 / (name.length * 0.72)));
  return (
    <>
      {/* base fija: cuerpo, surcos y separadores de pista */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" shapeRendering="geometricPrecision">
        <defs>
          <radialGradient id="udj-body" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#1b1b1b" /><stop offset="0.7" stopColor="#0f0f0f" /><stop offset="1" stopColor="#070707" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="199" fill="url(#udj-body)" />
        {GROOVES.map((r, i) => (
          <circle key={i} cx="200" cy="200" r={r} fill="none" stroke="#fff" strokeOpacity={i % 3 === 0 ? 0.085 : 0.04} strokeWidth="0.55" />
        ))}
        {TRACK_GAPS.map(r => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="#000" strokeOpacity="0.9" strokeWidth="2.6" />)}
        <circle cx="200" cy="200" r="198.4" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="1.2" />
      </svg>
      {/* capa que gira: sello con el nombre del DJ y estroboscopio */}
      <svg viewBox="0 0 400 400" className="udj-label absolute inset-0 h-full w-full" shapeRendering="geometricPrecision">
        {STROBE.map((t, i) => <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="#fff" strokeOpacity={t.o} strokeWidth="1.4" strokeLinecap="round" />)}
        <circle cx="200" cy="200" r="76" fill="url(#udj-label)" />
        <circle cx="200" cy="200" r="76" fill="none" stroke="#8A6A00" strokeOpacity="0.55" strokeWidth="1.4" />
        <circle cx="200" cy="200" r="70" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.8" />
        <circle cx="200" cy="200" r="30" fill="#FFF8E1" stroke="#8A6A00" strokeOpacity="0.4" strokeWidth="1" />
        <defs>
          <radialGradient id="udj-label" cx="35%" cy="30%" r="85%">
            <stop offset="0" stopColor="#FBE9A6" /><stop offset="0.55" stopColor="#E7C456" /><stop offset="1" stopColor="#C99D1E" />
          </radialGradient>
          <path id="udj-top" d="M146 200 a54 54 0 1 1 108 0 a54 54 0 1 1 -108 0" />
          <path id="udj-bottom" d="M142 200 a58 58 0 1 0 116 0 a58 58 0 1 0 -116 0" />
        </defs>
        <text fontSize={nameSize} fontWeight="800" fill="#0a0908" textAnchor="middle" fontFamily="Syne, Inter, sans-serif" letterSpacing="0.4">
          <textPath href="#udj-top" startOffset="25%">{name}</textPath>
        </text>
        <text fontSize="7.4" fontWeight="800" fill="#0a0908" fillOpacity="0.7" textAnchor="middle" letterSpacing="2.2" fontFamily="Inter, system-ui, sans-serif">
          <textPath href="#udj-bottom" startOffset="25%">ULTRADJ GOLD</textPath>
        </text>
        <circle cx="200" cy="200" r="6.5" fill="#0a0908" />
        <circle cx="200" cy="200" r="2.4" fill="#FFF8E1" />
      </svg>
      {/* reflejo de luz fijo (no gira), sin cubrir el sello */}
      <div className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: 'conic-gradient(from 18deg, transparent 0 6%, rgba(255,255,255,0.20) 13%, transparent 21%, transparent 50%, rgba(255,255,255,0.15) 63%, transparent 71%)',
          WebkitMaskImage: 'radial-gradient(circle, transparent 0 38%, #000 39%)', maskImage: 'radial-gradient(circle, transparent 0 38%, #000 39%)',
        }} />
    </>
  );
}

/** Brazo: tubo, contrapeso, base del pivote, cabezal y aguja. */
function Arm({ ghost }: { ghost?: boolean }) {
  const tube = ghost ? '#000' : 'url(#udj-tube)';
  return (
    <>
      <line x1={PIVOT.x} y1={PIVOT.y} x2={NEEDLE.x} y2={NEEDLE.y} stroke={ghost ? '#000' : '#8A6A00'} strokeOpacity={ghost ? 1 : 0.5} strokeWidth="8" strokeLinecap="round" />
      {!ghost && <line x1={PIVOT.x} y1={PIVOT.y} x2={NEEDLE.x} y2={NEEDLE.y} stroke={tube} strokeWidth="5" strokeLinecap="round" />}
      <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${ARM_DEG})`}>
        <rect x="22" y="-12" width="38" height="24" rx="6" fill={ghost ? '#000' : '#26231c'} />
        {!ghost && <rect x="26" y="-8" width="30" height="5" rx="2.5" fill="#fff" fillOpacity="0.22" />}
        <circle r="25" fill={ghost ? '#000' : 'url(#udj-metal)'} stroke={ghost ? 'none' : '#8A6A00'} strokeOpacity="0.5" />
        {!ghost && <><circle r="13" fill="#0a0908" /><circle r="4.2" fill="#E0BC4B" /></>}
      </g>
      <g transform={`translate(${NEEDLE.x} ${NEEDLE.y}) rotate(${ARM_DEG})`}>
        <rect x="-7" y="-8" width="42" height="16" rx="4" fill={ghost ? '#000' : '#26231c'} />
        {!ghost && (
          <>
            <rect x="-9" y="-6" width="18" height="12" rx="2.5" fill="#0a0908" stroke="#E0BC4B" strokeOpacity="0.8" strokeWidth="0.8" />
            <line x1="30" y1="-8" x2="34" y2="-20" stroke="#cfc8b4" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="-9" cy="0" r="2.1" fill="#E0BC4B" stroke="#0a0908" strokeWidth="0.8" />
          </>
        )}
      </g>
    </>
  );
}

function Turntable({ name, online }: { name: string; online: boolean }) {
  return (
    <>
      <style>{`
        @keyframes udj-drop{from{transform:rotate(-200deg)}to{transform:rotate(0)}}
        @keyframes udj-spin{to{transform:rotate(360deg)}}
        @keyframes udj-arm{0%{transform:rotate(38deg)}72%{transform:rotate(-1.8deg)}100%{transform:rotate(0)}}
        .udj-label{animation:udj-drop 1.4s cubic-bezier(.16,.84,.3,1) both,udj-spin 28s linear 1.4s infinite;will-change:transform}
        .udj-arm{transform-origin:${PIVOT.x}px ${PIVOT.y}px;animation:udj-arm 1.5s cubic-bezier(.45,0,.2,1) .55s both}
        .udj-deck{display:none}
        @container (min-width:640px){.udj-deck{display:block}}
        @media (prefers-reduced-motion:reduce){.udj-label,.udj-arm{animation:none}}`}</style>
      <div aria-hidden className="udj-deck absolute"
        style={{
          width: 'min(520px, 44cqw)', aspectRatio: '520 / 420', right: 24, top: '50%', transform: 'translateY(-50%)',
          borderRadius: 26, boxShadow: '0 30px 50px -16px rgba(10,9,8,0.55), 0 2px 8px rgba(10,9,8,0.25)',
        }}>
        {/* base, plato y controles */}
        <svg viewBox="0 0 520 420" className="absolute inset-0 h-full w-full" shapeRendering="geometricPrecision">
          <defs>
            <linearGradient id="udj-plinth" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FCF1C9" /><stop offset="0.5" stopColor="#EBCF72" /><stop offset="1" stopColor="#CFA93A" />
            </linearGradient>
            <radialGradient id="udj-metal" cx="40%" cy="35%" r="80%">
              <stop offset="0" stopColor="#FFF8E1" /><stop offset="0.6" stopColor="#E3C766" /><stop offset="1" stopColor="#B8941E" />
            </radialGradient>
            <linearGradient id="udj-tube" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#EFE7CF" /><stop offset="1" stopColor="#B9AE8C" />
            </linearGradient>
          </defs>
          <rect x="0.75" y="0.75" width="518.5" height="418.5" rx="26" fill="url(#udj-plinth)" stroke="#8A6A00" strokeOpacity="0.5" strokeWidth="1.5" />
          <rect x="6" y="6" width="508" height="408" rx="21" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1" />
          <circle cx="205" cy="215" r="190" fill="#8A6A00" fillOpacity="0.18" />
          <circle cx="205" cy="215" r="186" fill="url(#udj-metal)" stroke="#8A6A00" strokeOpacity="0.55" strokeWidth="1.2" />
          <circle cx="205" cy="215" r="172" fill="#0a0908" fillOpacity="0.35" />
          {/* botón de inicio con LED */}
          <circle cx="462" cy="352" r="19" fill="#0a0908" stroke="#E0BC4B" strokeOpacity="0.9" strokeWidth="2" />
          <circle cx="462" cy="352" r="12" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="1" />
          <circle cx="462" cy="318" r="4" fill={online ? '#16C47F' : '#9a9a9a'} stroke="#0a0908" strokeOpacity="0.6" strokeWidth="0.8" />
          {online && <circle cx="462" cy="318" r="8" fill="#16C47F" fillOpacity="0.28" />}
          {/* fader de pitch */}
          <rect x="487" y="148" width="10" height="150" rx="5" fill="#0a0908" fillOpacity="0.6" />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1="476" y1={152 + i * 18.5} x2="482" y2={152 + i * 18.5} stroke="#6B4E00" strokeOpacity="0.7" strokeWidth="1.2" />)}
          <rect x="479" y="204" width="26" height="15" rx="3.5" fill="url(#udj-tube)" stroke="#6B4E00" strokeOpacity="0.6" />
          <line x1="482" y1="211.5" x2="502" y2="211.5" stroke="#0a0908" strokeWidth="1.4" />
        </svg>
        {/* disco */}
        <div className="absolute rounded-full" style={{ left: `${(205 - 170) / 5.2}%`, top: `${(215 - 170) / 4.2}%`, width: `${340 / 5.2}%`, aspectRatio: '1', boxShadow: '0 6px 14px rgba(10,9,8,0.45)' }}>
          <Disc name={name} />
        </div>
        {/* brazo y su sombra */}
        <svg viewBox="0 0 520 420" className="absolute inset-0 h-full w-full pointer-events-none" shapeRendering="geometricPrecision">
          <defs><filter id="udj-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter></defs>
          <g className="udj-arm">
            <g filter="url(#udj-blur)" opacity="0.32" transform="translate(7 11)"><Arm ghost /></g>
            <Arm />
          </g>
        </svg>
      </div>
    </>
  );
}

function Hero({ online, total, name }: { online: boolean | null; total?: number; name: string }) {
  return (
    <div className="relative overflow-hidden mb-7" style={{ background: 'linear-gradient(115deg,#FFF6D6 0%,#F8E39A 52%,#EDC850 100%)', border: '1px solid rgba(212,175,55,0.55)', borderRadius: 28, boxShadow: shadow(8), containerType: 'inline-size' }}>
      <Turntable name={name} online={!!online} />
      <div className="relative z-10 p-6 sm:p-9 sm:max-w-[30rem]">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black" style={{ background: C.black, color: '#E0BC4B' }}>
          <Crown size={12} /> Gold
        </span>
        <h1 className="mt-3 text-[1.75rem] sm:text-[2.4rem] font-black leading-[1.08] tracking-tight" style={{ color: C.black }}>
          Tu música, lista para cada evento
        </h1>
        <p className="mt-3 text-[0.95rem] font-medium leading-relaxed" style={{ color: C.black }}>
          Lo que tu cliente pide y lo que prohíbe, cruzado con tu biblioteca. Tu música no sale de tu ordenador.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 text-sm font-black" style={{ background: '#fff', border: B, borderRadius: 999, boxShadow: shadow(3), color: C.black }}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: online ? C.ok : '#999' }} />
            {online === null ? 'Conectando' : online ? 'Biblioteca conectada' : 'Biblioteca sin conectar'}
          </span>
          {online && typeof total === 'number' && (
            <span className="text-sm font-black" style={{ color: C.black }}>{total.toLocaleString('es-ES')} canciones</span>
          )}
        </div>
      </div>
    </div>
  );
}

function Offline() {
  return (
    <div className="p-6 text-center" style={card}>
      <PlugZap size={28} className="mx-auto mb-2" style={{ color: C.black }} />
      <p className="text-lg font-black" style={{ color: C.black }}>Conecta tu biblioteca</p>
      <p className="text-sm mt-1 max-w-md mx-auto font-medium" style={{ color: C.black }}>
        En el prototipo se arranca el motor en tu Mac con <code className="font-mono font-bold">python3 main.py</code> en la carpeta de UltraDJ.
        En la versión final eliges tu carpeta de música y el navegador la lee sin subirla (Chrome o Edge).
      </p>
    </div>
  );
}

function Stat({ label, value, sub, bg }: { label: string; value: string | number; sub: string; bg: string }) {
  return (
    <div className="p-4" style={{ background: bg, border: B, borderRadius: 24, boxShadow: shadow(6) }}>
      <p className="text-sm font-black" style={{ color: C.black }}>{label}</p>
      <p className="text-4xl font-black leading-none mt-1.5 tabular-nums" style={{ color: C.black }}>{typeof value === 'number' ? value.toLocaleString('es-ES') : value}</p>
      <p className="text-xs font-bold mt-1.5" style={{ color: C.black }}>{sub}</p>
    </div>
  );
}

/* ───────────── Eventos ───────────── */
function EventosTab({ lib }: { lib: UTrack[] }) {
  const rows = useMemo(() => OBLIGATORIAS.map(o => ({ ...o, hit: findInLibrary(lib, o.artist, o.title) })), [lib]);
  const tengo = rows.filter(r => r.hit).length;
  return (
    <div className="space-y-6">
      <div className="p-5 sm:p-6" style={card}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 text-xs font-black" style={{ border: `1.5px dashed rgba(10,9,8,0.3)`, borderRadius: 999, color: C.black }}>Evento de ejemplo</span>
            <h2 className="text-2xl font-black mt-2 leading-tight" style={{ color: C.black }}>Boda de Laura y Pablo</h2>
            <p className="text-sm font-medium mt-0.5" style={{ color: C.black }}>Sábado 14 de junio, Finca El Olivar. Contratado por ACEPTO.</p>
          </div>
          <Btn disabled title="Próximamente"><Download size={14} /> Exportar a rekordbox o Engine</Btn>
        </div>

        <div className="mt-5">
          <p className="text-base font-black" style={{ color: C.black }}>
            Tienes {tengo} de {rows.length} canciones obligatorias
          </p>
          <div className="mt-2 flex gap-1.5" role="img" aria-label={`${tengo} de ${rows.length} obligatorias en tu biblioteca`}>
            {rows.map((r, i) => (
              <span key={i} className="flex-1 h-7"
                style={{ border: B, borderRadius: 8, background: r.hit ? C.ok : `repeating-linear-gradient(135deg, ${C.coralStrong} 0 5px, #fff 5px 10px)` }} />
            ))}
          </div>
          <p className="text-xs font-bold mt-2" style={{ color: C.black }}>Las {rows.length - tengo} que faltan, consíguelas antes del evento.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="p-5 sm:p-6" style={card}>
          <h3 className="text-lg font-black mb-3" style={{ color: C.black }}>Obligatorias</h3>
          <ul>
            {rows.map((r, i) => (
              <li key={i} className="flex items-center gap-3 py-2.5" style={{ borderTop: i ? `1px solid rgba(10,9,8,0.08)` : undefined }}>
                <KeyChip k={r.hit?.key} size={44} missing={!r.hit} />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.95rem] font-black truncate leading-tight" style={{ color: C.black }}>{r.title}</p>
                  <p className="text-xs font-semibold truncate" style={{ color: C.black }}>
                    {r.artist}{r.hit ? `, ${r.hit.bpm ?? '-'} BPM` : ', no la tienes'}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 text-xs font-black flex-shrink-0"
                  style={{ background: r.momento === 'Entrada' ? C.goldSoft : C.cream, border: B, borderRadius: 999, color: C.black }}>{r.momento}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          <div className="p-5" style={{ background: C.coral, border: B, borderRadius: 24, boxShadow: shadow(6) }}>
            <h3 className="text-lg font-black mb-2 flex items-center gap-2" style={{ color: C.black }}><Ban size={18} strokeWidth={3} /> Prohibidas</h3>
            {PROHIBIDAS.map((p, i) => (
              <div key={i} className="py-2" style={{ borderTop: i ? `1px solid rgba(10,9,8,0.08)` : undefined }}>
                <p className="text-[0.95rem] font-black leading-tight" style={{ color: C.black }}>{p.title}</p>
                <p className="text-xs font-semibold" style={{ color: C.black }}>{p.artist}. {p.motivo}. Se excluye de la sesión.</p>
              </div>
            ))}
          </div>
          <div className="p-5" style={{ background: C.lilac, border: B, borderRadius: 24, boxShadow: shadow(6) }}>
            <h3 className="text-lg font-black mb-2 flex items-center gap-2" style={{ color: C.black }}><Clock size={18} strokeWidth={3} /> Momentos</h3>
            {[['20:30', 'Entrada de los novios'], ['21:15', 'Primer baile'], ['23:00', 'Corte de tarta']].map(([h, t]) => (
              <div key={h} className="flex items-center gap-3 py-1.5">
                <span className="px-2 py-0.5 text-sm font-black tabular-nums" style={{ background: '#fff', border: B, borderRadius: 8, color: C.black }}>{h}</span>
                <span className="text-sm font-bold" style={{ color: C.black }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Mi música ───────────── */
function MusicaTab({ lib, status }: { lib: UTrack[]; status: UStatus | null }) {
  const [q, setQ] = useState('');
  const shown = useMemo(() => { const f = fold(q); return f ? lib.filter(t => fold(`${t.artist} ${t.title}`).includes(f)) : lib; }, [lib, q]);
  const letter = (t: UTrack) => { if (!t.artist) return 'Sin artista'; const c = fold(t.artist).charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Stat label="Canciones" value={status?.total ?? lib.length} sub="en tu biblioteca" bg={C.goldSoft} />
        <Stat label="Sin BPM" value={status?.no_bpm ?? 0} sub="por analizar" bg={C.mint} />
        <Stat label="Ocultas" value={(status?.missing ?? 0) + (status?.duplicates ?? 0)} sub="ya no están o están repetidas" bg={C.lilac} />
      </div>
      <div style={card}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5" style={{ borderBottom: B }}>
          <span className="text-base font-black" style={{ color: C.black }}>{shown.length.toLocaleString('es-ES')} canciones de la A a la Z</span>
          <div className="relative w-full sm:w-72">
            <Search size={15} strokeWidth={3} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: C.black }} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar artista o canción" aria-label="Buscar en tu biblioteca"
              className="w-full pl-10 pr-3 py-2 text-base sm:text-sm font-bold outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black placeholder:text-black/50"
              style={{ background: '#fff', border: B, borderRadius: 999, boxShadow: shadow(3), color: C.black }} />
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto px-3 pb-3">
          {shown.slice(0, 600).map((t, i, arr) => (
            <div key={t.path}>
              {(i === 0 || letter(arr[i - 1]) !== letter(t)) && (
                <div className="sticky top-0 z-10 pt-2 pb-1" style={{ background: C.paper }}>
                  <span className="inline-block px-2.5 py-0.5 text-sm font-black" style={{ background: C.black, color: '#E0BC4B', borderRadius: 8 }}>{letter(t)}</span>
                </div>
              )}
              <div className="flex items-center gap-3 px-1.5 py-1.5 rounded-xl hover:bg-black/[0.05]">
                <KeyChip k={t.key} size={32} />
                <p className="min-w-0 flex-1 truncate text-sm leading-tight" style={{ color: C.black }}>
                  <span className="font-black">{t.title}</span>
                  {t.artist && <span className="font-semibold">, {t.artist}</span>}
                </p>
                <span className="w-12 text-right text-sm font-black tabular-nums" style={{ color: C.black }}>{t.bpm ?? '-'}</span>
              </div>
            </div>
          ))}
          {shown.length > 600 && <p className="text-center text-xs font-bold py-3" style={{ color: C.black }}>Se muestran 600. Afina la búsqueda para ver el resto.</p>}
        </div>
      </div>
    </div>
  );
}

/* ───────────── Sesión ───────────── */
const FASE: Record<string, { bg: string; label: string }> = {
  'warm-up': { bg: C.mint, label: 'Calentar' },
  build: { bg: '#FBEBB5', label: 'Subir' },
  peak: { bg: C.coral, label: 'Pico' },
  sustain: { bg: '#FFE3C2', label: 'Mantener' },
  outro: { bg: C.lilac, label: 'Cierre' },
};
function SesionTab() {
  const [s, setS] = useState<USession | null>(null);
  const [busy, setBusy] = useState(false);
  const gen = async () => { setBusy(true); try { setS(await uSession(90)); } finally { setBusy(false); } };
  return (
    <div style={card}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5" style={{ borderBottom: B }}>
        <span className="text-base font-black" style={{ color: C.black }}>
          {s ? `${s.n} canciones, ${s.total}` : 'Session Advisor'}
        </span>
        <Btn primary onClick={gen} disabled={busy}>{busy ? 'Generando' : s ? 'Otra sesión' : 'Generar sesión de 90 min'}</Btn>
      </div>
      <div className="px-4 py-2">
        {!s && <p className="text-sm font-bold text-center py-10 max-w-md mx-auto" style={{ color: C.black }}>Ordena tu música por curva de energía, tonalidad compatible y BPM cercano.</p>}
        {s?.tracks.map((t, i) => (
          <div key={t.num} className="flex items-center gap-3 py-2" style={{ borderTop: i ? `1px solid rgba(10,9,8,0.08)` : undefined }}>
            <KeyChip k={t.key} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-black leading-tight" style={{ color: C.black }}>{t.title}</p>
              <p className="truncate text-xs font-semibold" style={{ color: C.black }}>{t.artist}</p>
            </div>
            <span className="hidden sm:inline-block px-2.5 py-0.5 text-xs font-black" style={{ background: FASE[t.phase]?.bg ?? '#fff', border: B, borderRadius: 999, color: C.black }}>{FASE[t.phase]?.label ?? t.phase}</span>
            <span className="w-12 text-right text-sm font-black tabular-nums" style={{ color: C.black }}>{t.bpm}</span>
            <span className="w-11 text-right text-xs font-bold tabular-nums" style={{ color: C.black }}>{t.at}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────── Carátulas ───────────── */
function CaratulasTab() {
  const [scan, setScan] = useState<UArtScan | null>(null);
  const [job, setJob] = useState<UArtJob>({ state: 'idle' });
  const running = job.state === 'running' || job.state === 'starting';
  useEffect(() => { uArtScan().then(setScan).catch(() => {}); uArtStatus().then(setJob).catch(() => {}); }, []);
  useEffect(() => { if (!running) return; const t = setInterval(() => uArtStatus().then(setJob).catch(() => {}), 1000); return () => clearInterval(t); }, [running]);
  const start = async (apply: boolean) => {
    if (apply && !window.confirm(`Se escribirán las portadas dentro de tus archivos de música (hasta ${scan?.need ?? 0}). Solo se tocan canciones sin portada o con el logo de un canal. ¿Continuar?`)) return;
    setJob(await uArtRun(apply));
  };
  const pct = job.total ? Math.round(((job.done ?? 0) / job.total) * 100) : 0;
  return (
    <div className="p-5 sm:p-6" style={card}>
      <h3 className="text-xl font-black" style={{ color: C.black }}>Arreglar carátulas</h3>
      <p className="text-sm font-medium mt-1 max-w-xl" style={{ color: C.black }}>
        Busca la portada de cada canción en MusicBrainz y Cover Art Archive, fuentes abiertas, y la guarda dentro del archivo. Solo MP3 y M4A.
      </p>
      {scan && (
        <div className="mt-4 inline-flex items-baseline gap-2 px-4 py-2" style={{ background: C.goldSoft, border: '1px solid rgba(184,148,30,0.45)', borderRadius: 16, boxShadow: shadow(4) }}>
          <span className="text-3xl font-black tabular-nums" style={{ color: C.black }}>{scan.need}</span>
          <span className="text-sm font-black" style={{ color: C.black }}>de {scan.checked} necesitan carátula</span>
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        {running
          ? <Btn onClick={() => uArtCancel()}>Parar</Btn>
          : <>
              <Btn onClick={() => start(false)}>Probar sin tocar nada</Btn>
              <Btn primary onClick={() => start(true)}>Arreglar carátulas</Btn>
            </>}
      </div>
      {job.state !== 'idle' && (
        <div className="mt-5">
          <div className="h-3 overflow-hidden" style={{ border: B, borderRadius: 999, background: '#fff' }}>
            <div className="h-full" style={{ width: `${pct}%`, background: C.gold, transition: 'width .4s' }} />
          </div>
          <p className="text-sm font-black mt-2" style={{ color: C.black }}>
            {job.state === 'done' ? 'Terminado' : job.state === 'error' ? `Error: ${job.error}` : job.state === 'cancelled' ? 'Parado' : 'Buscando'}.
            {' '}{job.done ?? 0} de {job.total ?? 0}, {job.found ?? 0} con portada{job.apply ? `, ${job.written ?? 0} escritas` : '. Simulación: no se ha escrito nada'}.
          </p>
          {job.recent?.map((r, i) => (
            <p key={i} className="text-xs truncate mt-1 font-semibold" style={{ color: C.black, opacity: r.found ? 1 : 0.5 }}>
              {r.written ? 'Escrita' : r.found ? 'Encontrada' : 'Sin coincidencia'}: {r.name}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function UltraDJView() {
  // Nombre artístico del DJ que entra. 'DJ Poly' solo sale en la vista previa sin sesión.
  const { display_name } = useProfile();
  const nombre = display_name?.trim() || 'DJ Poly';
  const [tab, setTab] = useState<Tab>('eventos');
  const [online, setOnline] = useState<boolean | null>(null);
  const [status, setStatus] = useState<UStatus | null>(null);
  const [lib, setLib] = useState<UTrack[]>([]);
  useEffect(() => {
    uStatus().then(s => { setStatus(s); setOnline(true); return uLibrary(); }).then(setLib).catch(() => setOnline(false));
  }, []);
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6">
      <div>
        <Hero online={online} total={status?.total} name={nombre} />
        <div className="flex gap-3 overflow-x-auto pb-3 -mx-1 px-1 mb-3" role="tablist">
          {TABS.map(t => {
            const on = tab === t.id;
            return (
              <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-black whitespace-nowrap transition-shadow duration-150 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-black"
                style={{
                  background: on ? C.black : C.paper, color: on ? '#E0BC4B' : C.black, border: on ? '1px solid #000' : B, borderRadius: 999,
                  boxShadow: on ? shadow(4) : shadow(2),
                }}>
                <t.icon size={16} strokeWidth={2.75} /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="mt-2">
          {online === false ? <Offline /> : (
            <>
              {tab === 'eventos' && <EventosTab lib={lib} />}
              {tab === 'musica' && <MusicaTab lib={lib} status={status} />}
              {tab === 'sesion' && <SesionTab />}
              {tab === 'caratulas' && <CaratulasTab />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
