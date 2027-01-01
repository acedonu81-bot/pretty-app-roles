import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Cuánto frena el aire cada cosa, con qué fuerza sale y cómo se pinta. Alturas en fracciones de la foto. */
const COSAS = {
  arroz: { nombre: 'Arroz', k: .5, v: 1.9, n: 90, color: ['#FFFDF2', '#F3EBD3'], largo: 7, ancho: 2.2 },
  lavanda: { nombre: 'Lavanda', k: 2.6, v: 3.1, n: 80, color: ['#7C5CBF', '#5B3F99', '#9B82D6'], largo: 9, ancho: 4 },
  petalos: { nombre: 'Pétalos', k: 7, v: 5.6, n: 60, color: ['#F9C9D6', '#FFFFFF', '#F29CB4'], largo: 13, ancho: 9 },
} as const;
type Cosa = keyof typeof COSAS;
type P = { x: number; y: number; vx: number; vy: number; a: number; w: number; c: string };
const G = 3.3, ANCHO = 960, ALTO = 720;
type Foto = { cosa: Cosa; aire: number; seg: number };

/** Tiras arroz, lavanda o pétalos y haces la foto mientras vuelan: cada cosa cae a su velocidad. */
export default function TiraPetalos({ articulo }: { articulo: string }) {
  const { zona, poner, golpe, suena } = useMezcla(articulo, 'tira_petalos');
  const [cosa, setCosa] = useState<Cosa>('arroz');
  const [vuela, setVuela] = useState(false);
  const [foto, setFoto] = useState<Foto | null>(null);
  const lienzo = useRef<HTMLCanvasElement>(null), ps = useRef<P[]>([]), t0 = useRef(0), id = useRef(0);

  useEffect(() => () => cancelAnimationFrame(id.current), []);
  const pinta = (q: Cosa) => {
    const c = lienzo.current?.getContext('2d'); if (!c) return;
    c.clearRect(0, 0, ANCHO, ALTO);
    for (const p of ps.current) {
      c.save(); c.translate(p.x * ANCHO, p.y * ALTO); c.rotate(p.a); c.fillStyle = p.c; c.shadowColor = 'rgba(40,40,60,.45)'; c.shadowBlur = 3;
      c.beginPath(); c.ellipse(0, 0, COSAS[q].largo, COSAS[q].ancho * (q === 'petalos' ? .45 + .55 * Math.abs(Math.cos(p.a * 2)) : 1), 0, 0, 7); c.fill(); c.restore();
    }
  };
  const enAire = () => ps.current.filter(p => p.y < .9 && p.x > 0 && p.x < 1).length;
  const para = (q: Cosa) => { cancelAnimationFrame(id.current); setVuela(false); setFoto({ cosa: q, aire: enAire(), seg: (performance.now() - t0.current) / 1000 }); };
  const tira = (q: Cosa) => {
    cancelAnimationFrame(id.current); setCosa(q); setFoto(null); setVuela(true);
    if (!suena) void poner([{ id: 'campo', src: '/sounds/guias/jardin-pajaros.mp3', volumen: .6 }]);
    const m = COSAS[q];
    ps.current = Array.from({ length: m.n }, (_, i) => { const d = i % 2 ? 1 : -1; return { x: d > 0 ? .08 : .92, y: .86 + Math.random() * .1, vx: d * (.15 + Math.random() * .75) * (1 + m.k * .28), vy: -m.v * (.55 + Math.random() * .5), a: Math.random() * 6, w: (Math.random() - .5) * 9, c: m.color[i % m.color.length] }; });
    t0.current = performance.now(); let antes = t0.current;
    const anda = () => {
      const ahora = performance.now(), d = Math.min(.04, (ahora - antes) / 1000), seg = (ahora - t0.current) / 1000; antes = ahora;
      for (const p of ps.current) {
        if (p.y >= .97 && p.vy > 0) { p.y = .97; p.vx = 0; p.w = 0; continue; }
        p.vx += -p.vx * m.k * d; p.vy += (G - p.vy * m.k) * d; p.x += (p.vx + (m.k > 2 ? Math.sin(seg * 3 + p.w) * .05 : 0)) * d; p.y += p.vy * d; p.a += p.w * d;
      }
      pinta(q);
      if (seg > .6 && enAire() === 0) { para(q); return; }
      id.current = requestAnimationFrame(anda);
    };
    id.current = requestAnimationFrame(anda);
  };
  const dispara = () => { para(cosa); void golpe('/sounds/guias/camara.mp3', 1); };
  const pc = foto ? foto.aire / COSAS[foto.cosa].n : 0, seg = foto?.seg.toFixed(1).replace('.', ',');
  const dice = vuela ? ['Ahora', 'Dispara mientras está en el aire.'] : !foto ? ['¿Qué les tiráis?', 'Elige, y dispara antes de que llegue al suelo.']
    : foto.aire === 0 ? ['Todo en el suelo', `${COSAS[foto.cosa].nombre}: ${seg} segundos en el aire. ${foto.cosa === 'petalos' ? 'Y eso que es lo que más dura.' : 'Con pétalos tienes bastante más.'}`]
      : pc < .5 ? [`${foto.aire} en el aire`, `A los ${seg} segundos ya había caído la mayoría. El fotógrafo necesita una cuenta atrás: tres, dos, uno.`]
        : [`${foto.aire} en el aire`, foto.cosa === 'arroz' ? `A los ${seg} segundos, justo a tiempo. El arroz toca el suelo enseguida.` : `A los ${seg} segundos. Esa es la foto. ${foto.cosa === 'petalos' ? 'Con pétalos da tiempo a hacer varias.' : 'Y encima huele.'}`];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#14532D" titulo="La foto de los pétalos" pegada
      figura={
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: '4 / 3', overflow: 'hidden' }}>
          <img src="/images/blog/guias/djcac-cerezo.jpg" alt="Cerezos en flor en una ladera del valle del Jerte" className="absolute inset-0 w-full h-full object-cover" />
          <canvas ref={lienzo} width={ANCHO} height={ALTO} aria-hidden className="absolute inset-0 w-full h-full" />
          {foto && <div className="absolute inset-0 pointer-events-none" style={{ border: '12px solid #fff' }} />}
        </div>}
      creditos={<>La caída está calculada con el peso y el freno del aire de cada cosa, a ojo. Cerezos del Jerte, foto de {enlace('https://commons.wikimedia.org/wiki/File:Cerezos_en_flor._Valle_del_Jerte._Cáceres.jpg', 'Frobles')}, en dominio público. Pájaros de {enlace('https://freesound.org/people/SamuelGremaud/sounds/459489/', 'SamuelGremaud')} y cámara de Robo9418, en Freesound (CC0).</>}>
      <div className="grid grid-cols-3 gap-2 mt-4">{(Object.keys(COSAS) as Cosa[]).map(q => <button key={q} type="button" disabled={vuela} onClick={() => tira(q)} className="px-2 py-4 text-lg sm:text-xl font-black disabled:opacity-50" style={{ background: '#fff', color: '#14532D' }}>{COSAS[q].nombre}</button>)}</div>
      <button type="button" disabled={!vuela && !foto} onPointerDown={e => { if (vuela) { e.preventDefault(); dispara(); } }} onClick={() => (vuela ? dispara() : foto && !foto.aire && tira(foto.cosa))} className="flex items-center justify-center gap-2 px-6 py-5 mt-2 text-xl font-black disabled:opacity-50" style={am}>{foto && !foto.aire ? <><RotateCcw aria-hidden /> Otra vez</> : <><Camera aria-hidden /> Hacer la foto</>}</button>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg sm:text-xl leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
    </MarcoLibre>
  );
}
