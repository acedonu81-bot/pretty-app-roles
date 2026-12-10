import { useEffect, useState, type CSSProperties } from 'react';
import { recoger } from './truco27';
import { medirBlogMagos } from './Piezas';

const PALOS = ['♠', '♥', '♣', '♦'];
const VALORES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
type Naipe = { v: string; p: string };
const BARAJA: Naipe[] = PALOS.flatMap(p => VALORES.map(v => ({ v, p })));

const barajar = () => [...BARAJA].sort(() => Math.random() - 0.5).slice(0, 27);
const color = (n: Naipe) => (n.p === '♥' || n.p === '♦' ? '#C8102E' : '#14121A');
const nombre = (n: Naipe) =>
  `${({ A: 'as', J: 'jota', Q: 'reina', K: 'rey' } as Record<string, string>)[n.v] ?? n.v} de ${({ '♠': 'picas', '♥': 'corazones', '♣': 'tréboles', '♦': 'diamantes' } as Record<string, string>)[n.p]}`;

const DORSO: CSSProperties = {
  background: 'repeating-linear-gradient(45deg,#7C1D2E 0 6px,#94263A 6px 12px)',
  border: '4px solid #FFF8E7',
  boxShadow: '0 6px 16px rgba(0,0,0,0.35)',
};

// Dónde va cada palo en una baraja francesa: [columna, altura] en %.
const L = 28, C = 50, R = 72;
const PIPS: Record<string, [number, number][]> = {
  '2': [[C, 12], [C, 88]],
  '3': [[C, 12], [C, 50], [C, 88]],
  '4': [[L, 12], [R, 12], [L, 88], [R, 88]],
  '5': [[L, 12], [R, 12], [C, 50], [L, 88], [R, 88]],
  '6': [[L, 12], [R, 12], [L, 50], [R, 50], [L, 88], [R, 88]],
  '7': [[L, 12], [R, 12], [C, 31], [L, 50], [R, 50], [L, 88], [R, 88]],
  '8': [[L, 12], [R, 12], [C, 31], [L, 50], [R, 50], [C, 69], [L, 88], [R, 88]],
  '9': [[L, 10], [R, 10], [L, 37], [R, 37], [C, 50], [L, 63], [R, 63], [L, 90], [R, 90]],
  '10': [[L, 10], [R, 10], [C, 23], [L, 37], [R, 37], [L, 63], [R, 63], [C, 77], [L, 90], [R, 90]],
};

/** Carta grande para la revelación: índices en las esquinas y figura o palo en el centro. */
function CartaGrande({ n }: { n: Naipe }) {
  const figura = ({ J: '⚔️', Q: '👑', K: '👑' } as Record<string, string>)[n.v];
  const esquina = (
    <span className="flex flex-col items-center leading-none font-black">
      <span className="text-3xl">{n.v}</span><span className="text-2xl">{n.p}</span>
    </span>
  );
  return (
    <span className="block relative w-full h-full rounded-2xl" style={{ background: '#FFFDF7', color: color(n), border: '2px solid #D4AF37' }}>
      <span className="absolute top-2 left-2">{esquina}</span>
      <span className="absolute bottom-2 right-2 rotate-180">{esquina}</span>
      {PIPS[n.v] ? (
        <span className="absolute inset-x-6 inset-y-7">
          {PIPS[n.v].map(([x, y]) => (
            <span key={`${x}-${y}`} className="absolute text-4xl leading-none"
              style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%)${y > 50 ? ' rotate(180deg)' : ''}` }}>{n.p}</span>
          ))}
        </span>
      ) : figura ? (
        <span className="absolute inset-x-10 inset-y-8 flex flex-col items-center justify-center gap-1 rounded-lg leading-none"
          style={{ border: '2px solid #D4AF37', background: 'linear-gradient(160deg,#FFF3C4,#FFFDF7 50%,#FFF3C4)' }}>
          <span className="text-4xl">{figura}</span>
          <span className="text-5xl font-black" style={{ fontFamily: 'Georgia, serif' }}>{n.v}</span>
          <span className="text-4xl">{n.p}</span>
        </span>
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-8xl">{n.p}</span>
      )}
    </span>
  );
}

type Fase = 'numero' | 'reparto' | 'barajando' | 'listo' | 'contando' | 'final';

const FRASES = [
  'Piensa en una carta. Solo una. ¿En qué montón está? Tócalo.',
  'Bien. Las he mezclado. Búscala y toca su montón.',
  'Última vez. No parpadees. ¿Dónde está ahora?',
];

export default function TrucoCarta() {
  const [fase, setFase] = useState<Fase>('numero');
  const [numero, setNumero] = useState(0);
  const [ronda, setRonda] = useState(0);
  const [mazo, setMazo] = useState<Naipe[]>(barajar);
  const [cuenta, setCuenta] = useState(0);

  useEffect(() => {
    if (fase !== 'barajando') return;
    const t = setTimeout(() => setFase(ronda < 3 ? 'reparto' : 'listo'), 1300);
    return () => clearTimeout(t);
  }, [fase, ronda]);

  // Cuenta carta a carta, y frena en las tres últimas para que se note la tensión.
  useEffect(() => {
    if (fase !== 'contando') return;
    const quedan = numero - cuenta;
    const t = setTimeout(
      () => (quedan > 0 ? setCuenta(c => c + 1) : setFase('final')),
      quedan === 0 ? 1100 : quedan <= 3 ? 750 : 190,
    );
    return () => clearTimeout(t);
  }, [fase, cuenta, numero]);

  const elegirMonton = (m: number) => {
    setMazo(actual => recoger(actual, m, numero, ronda));
    setRonda(r => r + 1);
    setFase('barajando');
  };

  const otraVez = () => { setMazo(barajar()); setRonda(0); setCuenta(0); setNumero(0); setFase('numero'); };

  const carta = numero ? mazo[numero - 1] : mazo[0];
  const levantada = fase === 'final';

  return (
    <section id="truco" className="relative overflow-hidden px-3 py-12 text-center scroll-mt-0"
      style={{ background: 'radial-gradient(ellipse at 50% 30%,#1F8A5B 0%,#0F5C3C 55%,#0A4430 100%)', color: '#FFF8E7' }}>
      <style>{`
        @keyframes repartir { from { opacity:0; transform: translateY(-140px) rotate(-18deg) scale(.7) } to { opacity:1; transform:none } }
        @keyframes mezclar { 0%,100% { transform: translateX(0) rotate(0) } 25% { transform: translateX(-60px) rotate(-14deg) } 75% { transform: translateX(60px) rotate(14deg) } }
        @keyframes destello { 0% { opacity:0; transform: scale(.3) rotate(0) } 40% { opacity:1 } 100% { opacity:0; transform: scale(2.2) rotate(70deg) } }
        @keyframes volar { from { opacity:0; transform: translate(-90px,-30px) rotate(-25deg) } to { opacity:1; transform:none } }
        @media (prefers-reduced-motion: reduce) { #truco * { animation-duration: 1ms !important; transition-duration: 1ms !important } }
      `}</style>

      <p className="text-xs font-black uppercase tracking-[0.3em] mb-2" style={{ color: '#F5D77A' }}>Un truco antes de seguir</p>

      <div aria-live="polite">
        <h2 className="text-2xl sm:text-4xl font-black mb-3 max-w-3xl mx-auto">
          {fase === 'numero' && 'Tu carta va a aparecer en el número que tú digas'}
          {fase === 'reparto' && FRASES[ronda]}
          {fase === 'barajando' && ['', 'Interesante…', 'Ya casi la tengo…', 'La tengo.'][ronda]}
          {fase === 'listo' && `Dijiste el ${numero}. Vamos a contar.`}
          {fase === 'contando' && (cuenta < numero ? 'Cuenta conmigo…' : `Esta es la número ${numero}…`)}
          {fase === 'final' && `Tu carta. En la posición ${numero}.`}
        </h2>
      </div>

      {fase === 'numero' && <>
        <p className="text-base sm:text-lg mb-6" style={{ color: '#CDEBDC' }}>Yo no sé qué carta vas a pensar. Empieza por elegir tu número de la suerte.</p>
        <div className="grid grid-cols-7 sm:grid-cols-9 gap-2 max-w-md sm:max-w-lg mx-auto">
          {Array.from({ length: 27 }, (_, i) => i + 1).map(n => (
            <button key={n} type="button" onClick={() => { medirBlogMagos('truco empieza'); setNumero(n); setFase('reparto'); }}
              className="aspect-square rounded-full text-base sm:text-lg font-black transition-transform hover:scale-110"
              style={{ background: '#FFF8E7', color: '#0A4430', boxShadow: '0 3px 0 #D4AF37' }}>{n}</button>
          ))}
        </div>
      </>}

      {fase === 'reparto' && <>
        <p className="text-sm font-bold mb-5" style={{ color: '#F5D77A' }}>Vuelta {ronda + 1} de 3 · Tu número: {numero}</p>
        <div className="flex justify-center gap-3 sm:gap-8">
          {[0, 1, 2].map(m => (
            <button key={m} type="button" onClick={() => elegirMonton(m)} aria-label={`Mi carta está en el montón ${m + 1}: ${mazo.filter((_, i) => i % 3 === m).map(nombre).join(', ')}`}
              className="group flex flex-col items-center rounded-2xl p-1.5 sm:p-3 transition-all hover:-translate-y-2 hover:bg-white/10">
              <span className="block relative w-[5.4rem] sm:w-32" style={{ height: 'calc(8 * 2.1rem + 7.5rem)' }}>
                {mazo.filter((_, i) => i % 3 === m).map((n, fila) => (
                  <span key={`${ronda}-${n.v}${n.p}`} className="absolute left-0 w-full h-[7.5rem] rounded-lg text-left px-2 pt-1 font-black"
                    style={{ top: `${fila * 2.1}rem`, background: '#FFFDF7', color: color(n), border: '1px solid #cfc8b4', boxShadow: '0 -3px 8px rgba(0,0,0,0.22)', animation: `repartir .35s ${(fila * 3 + m) * 0.045}s both` }}>
                    <span className="text-xl sm:text-2xl">{n.v}<span className="ml-1">{n.p}</span></span>
                    {fila === 8 && <span className="block text-5xl text-center mt-2">{n.p}</span>}
                  </span>
                ))}
              </span>
              <span className="mt-3 px-3 py-2 rounded-full text-xs sm:text-sm font-black" style={{ background: '#F5D77A', color: '#0A4430' }}>Está aquí</span>
            </button>
          ))}
        </div>
      </>}

      {fase === 'barajando' && (
        <div className="relative h-64 flex items-center justify-center" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className="absolute w-28 h-40 rounded-xl" style={{ ...DORSO, animation: `mezclar .65s ${i * 0.08}s ease-in-out 2` }} />
          ))}
        </div>
      )}

      {(fase === 'listo' || fase === 'contando' || fase === 'final') && (
        <div className="relative flex flex-col items-center py-4">
          {levantada && Array.from({ length: 14 }, (_, i) => (
            <span key={i} aria-hidden="true" className="absolute top-1/3 text-3xl pointer-events-none"
              style={{ left: `calc(50% + ${Math.cos((i / 14) * 6.28) * 150}px)`, marginTop: `${Math.sin((i / 14) * 6.28) * 140}px`, color: '#F5D77A', animation: `destello 1.6s ${i * 0.07}s both` }}>✦</span>
          ))}
          <div className="relative w-44 h-64" style={{ perspective: '900px' }}>
            {/* El montón que queda debajo */}
            {!levantada && [3, 2, 1].map(i => (
              <span key={i} className="absolute inset-0 rounded-2xl" style={{ ...DORSO, transform: `translate(${i * 5}px,${i * 5}px)` }} />
            ))}
            <div key={cuenta} className="absolute inset-0" style={{ animation: fase === 'contando' && cuenta > 0 ? 'volar .18s both' : undefined }}>
              <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d', transition: 'transform 1.1s cubic-bezier(.2,.8,.2,1.15)', transform: levantada ? 'rotateY(180deg) scale(1.12)' : 'none' }}>
                <span className="absolute inset-0 rounded-2xl flex items-center justify-center text-6xl font-black" style={{ ...DORSO, backfaceVisibility: 'hidden' }}>
                  <span style={{ color: '#F5D77A', textShadow: '0 2px 6px rgba(0,0,0,0.5)' }}>{fase === 'contando' && cuenta > 0 ? cuenta : 'X'}</span>
                </span>
                <span className="absolute inset-0" style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}>
                  {levantada && <CartaGrande n={carta} />}
                </span>
              </div>
            </div>
          </div>

          {fase === 'listo' && (
            <button type="button" onClick={() => setFase('contando')}
              className="mt-10 px-8 py-4 rounded-full text-lg font-black transition-transform hover:scale-105 animate-pulse"
              style={{ background: '#F5D77A', color: '#0A4430' }}>Cuenta hasta el {numero}</button>
          )}

          {levantada && <>
            <p className="mt-10 text-2xl sm:text-3xl font-black">El {nombre(carta)}. ¿A que sí?</p>
            <p className="mt-2 text-base max-w-md" style={{ color: '#CDEBDC' }}>Y esto es una pantalla. Imagínalo en tu fiesta, con tu baraja y a un palmo de tus ojos.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href="/directorio/mago" onClick={() => medirBlogMagos('truco quiero mago')} className="px-6 py-3 rounded-full text-base font-black" style={{ background: '#F5D77A', color: '#0A4430' }}>Quiero un mago así</a>
              <button type="button" onClick={otraVez} className="px-6 py-3 rounded-full text-base font-black" style={{ border: '2px solid #FFF8E7' }}>Otra vez, que no me lo creo</button>
            </div>
          </>}
        </div>
      )}
    </section>
  );
}
