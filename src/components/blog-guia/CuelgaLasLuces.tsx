import { useState } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type P = { x: number; y: number };
/** Los sitios de la mesa que hay que ver, en píxeles de la foto (1400 x 933). */
const MESA: P[] = [{ x: 300, y: 560 }, { x: 530, y: 520 }, { x: 750, y: 470 }, { x: 970, y: 420 }, { x: 1150, y: 385 }, { x: 1320, y: 340 }];
const RADIO = 235, CLAVOS = 5, SOLOS: P[] = [{ x: 70, y: 325 }, { x: 645, y: 200 }, { x: 1360, y: 130 }, { x: 1000, y: 110 }, { x: 640, y: 330 }];
/** Bombillas de una guirnalda que cuelga entre dos clavos, una cada 62 píxeles. */
function cuelga(a: P, b: P) {
  const largo = Math.hypot(b.x - a.x, b.y - a.y), cae = 40 + largo * .2, n = Math.max(2, Math.round(largo / 62));
  return { d: `M${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + cae * 2} ${b.x} ${b.y}`, luces: Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + 4 * cae * t * (1 - t) }; }) };
}

/** Una mesa de boda a oscuras: cuelgas guirnaldas de bombillas y la foto se enciende por donde pasan. */
export default function CuelgaLasLuces({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'cuelga_luces');
  const [clavos, setClavos] = useState<P[]>([]);
  const tiras = clavos.slice(1).map((p, i) => cuelga(clavos[i], p)), luces = tiras.flatMap((t, i) => t.luces.slice(i ? 1 : 0));
  const vistos = MESA.filter(m => luces.some(l => Math.hypot(l.x - m.x, l.y - m.y) < RADIO)).length;
  const lleno = clavos.length === CLAVOS, todo = vistos === MESA.length;

  const pon = (p: P) => { if (lleno || todo) return; setClavos(c => [...c, p]); if (clavos.length) sonar('/sounds/guias/interruptor-luz.mp3'); };
  const toca = (e: React.MouseEvent) => { const r = e.currentTarget.getBoundingClientRect(); pon({ x: (e.clientX - r.left) / r.width * 1400, y: (e.clientY - r.top) / r.height * 933 }); };
  const dice = clavos.length === 0 ? ['Son las diez de la noche', `Toca la foto para poner un clavo. Tienes ${CLAVOS}.`] : clavos.length === 1 ? ['Un clavo', 'Pon otro y cuelga la primera tira.']
    : todo ? [`${luces.length} bombillas`, clavos.length <= 3 ? `Con ${clavos.length} clavos ves toda la mesa. Eso se hace en una tarde con dos amigos y una escalera.` : 'La mesa entera encendida. Con las tiras más bajas, cerca de la mesa, te sobraba algún clavo.']
      : lleno ? [`${vistos} de ${MESA.length} sitios con luz`, 'Se han quedado a oscuras unos cuantos. Cuelga más bajo y a lo largo de la mesa.'] : [`${vistos} de ${MESA.length} sitios con luz`, `${luces.length} bombillas. Te ${CLAVOS - clavos.length === 1 ? 'queda un clavo' : `quedan ${CLAVOS - clavos.length} clavos`}.`];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#1E3A5F" titulo="Enciende la cena" pegada
      figura={
        <div data-vistos={vistos} onClick={toca} className="relative w-full overflow-hidden cursor-crosshair select-none" style={{ aspectRatio: '1400 / 933', overflow: 'hidden' }}>
          <svg viewBox="0 0 1400 933" className="absolute inset-0 w-full h-full" role="img" aria-label="Mesa larga con sillas blancas en un jardín, a oscuras, con las bombillas que has colgado">
            <defs>
              <radialGradient id="luz-g"><stop offset="0" stopColor="#fff" stopOpacity=".62" /><stop offset=".5" stopColor="#fff" stopOpacity=".26" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
              <radialGradient id="halo-g"><stop offset="0" stopColor="#FFE9A8" stopOpacity=".95" /><stop offset=".35" stopColor="#FFC861" stopOpacity=".45" /><stop offset="1" stopColor="#FFC861" stopOpacity="0" /></radialGradient>
              <mask id="luz-m"><rect width="1400" height="933" fill="#000" />{luces.map((l, i) => <circle key={i} cx={l.x} cy={l.y + 70} r={RADIO} fill="url(#luz-g)" />)}</mask>
            </defs>
            <image href="/images/blog/guias/lowco-noche.jpg" width="1400" height="933" />
            <image href="/images/blog/guias/lowco-calida.jpg" width="1400" height="933" mask="url(#luz-m)" />
            {tiras.map((t, i) => <path key={i} d={t.d} fill="none" stroke="#2B2118" strokeWidth="5" />)}
            {luces.map((l, i) => <g key={i}><circle cx={l.x} cy={l.y + 10} r="40" fill="url(#halo-g)" /><circle cx={l.x} cy={l.y + 10} r="10" fill="#FFF3CF" /></g>)}
            {clavos.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r="9" fill="#FFD84D" stroke="#161412" strokeWidth="3" />)}
          </svg>
        </div>}
      creditos={<>La noche y la luz cálida son filtros nuestros sobre una foto de día de {enlace('https://www.pexels.com/photo/table-in-yard-set-for-wedding-reception-26594093/', 'Pexels')}. Interruptor de {enlace('https://freesound.org/s/413851/', 'jaegrover')}, en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">La luz es lo que más cambia una boda barata. Cuélgala tú, a ver con cuántos clavos te apañas.</p>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg sm:text-xl leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {!lleno && !todo && <button type="button" onClick={() => pon(SOLOS[clavos.length])} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={am}><Lightbulb aria-hidden /> Pon uno por mí</button>}
        {clavos.length > 0 && <button type="button" onClick={() => setClavos([])} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={{ background: '#fff', color: '#1E3A5F' }}><RotateCcw aria-hidden /> Descolgar</button>}
      </div>
    </MarcoLibre>
  );
}
