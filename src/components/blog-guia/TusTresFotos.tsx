import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const FOTOS = [
  { id: 'e', alt: 'Brochas de maquillaje sobre una mesa', url: 'https://www.pexels.com/photo/set-of-makeup-brushes-on-table-7446422/', suma: 0, dice: 'Brochas. Las tienen todas las maquilladoras y todas las droguerías.' },
  { id: 'a', alt: 'Novia de perfil con el pelo recogido mientras la maquillan', url: 'https://www.pexels.com/photo/41699325/', suma: 2, dice: 'Una novia de verdad, peinada y vestida. Es lo que viene a buscar.' },
  { id: 'd', alt: 'Retrato de estudio de una modelo con ojos claros y piel brillante', url: 'https://www.pexels.com/photo/close-up-shot-of-a-woman-s-face-3928305/', suma: 1, dice: 'Preciosa. Pero es una modelo con luz de estudio, y ella se casa en un restaurante.' },
  { id: 'b', alt: 'Una maquilladora pinta los ojos a una novia con vestido rojo bordado', url: 'https://www.pexels.com/photo/bridal-makeup-application-close-up-34025162/', suma: 2, dice: 'Tus manos trabajando y otra boda distinta. Dice que sabes hacer más de una cara.' },
  { id: 'f', alt: 'Maletín de maquillaje abierto', url: 'https://www.pexels.com/photo/professional-makeup-artist-organizing-kit-37377914/', suma: 0, dice: 'Un maletín ordenado. Habla bien de ti, pero no de cómo maquillas.' },
  { id: 'c', alt: 'Piel, ceja y labios maquillados vistos de muy cerca', url: 'https://www.pexels.com/photo/close-up-portrait-of-a-face-of-a-model-wearing-makeup-7582123/', suma: 2, dice: 'De cerca se ve la piel, con sus pecas. Nadie más se atreve a enseñarla así.' },
];

/** Las tres fotos de arriba del perfil de una maquilladora, miradas como las mira una novia. */
export default function TusTresFotos({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'tus_tres_fotos');
  const [van, setVan] = useState<string[]>([]);
  const ultima = FOTOS.find(f => f.id === van[van.length - 1]);
  const lleno = van.length === 3, suma = FOTOS.filter(f => van.includes(f.id)).reduce((s, f) => s + f.suma, 0);
  const toca = (id: string) => {
    if (van.includes(id)) { setVan(van.filter(v => v !== id)); return; }
    if (lleno) return;
    sonar('/sounds/guias/camara.mp3', { volumen: .7 }); setVan([...van, id]);
  };
  const cierre = suma === 6 ? ['Te escribe', 'Una cara, otra cara y la piel de cerca. En tres segundos sabe si le gustas.'] : suma >= 4 ? ['Se lo piensa', 'Hay dos que convencen y una que no dice nada. Cambia la que menos habla de tu trabajo.'] : ['Pasa a la siguiente', 'Son fotos bonitas, pero no se imagina a sí misma en ninguna.'];
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#86198F', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:items-center max-w-[100rem] mx-auto">
        <div className="grid grid-cols-3 gap-1 p-1 max-lg:portrait:sticky max-lg:portrait:top-0 max-lg:portrait:z-10" style={{ background: '#fff' }}>
          {FOTOS.map(f => {
            const n = van.indexOf(f.id);
            return <button key={f.id} type="button" aria-pressed={n >= 0} aria-label={f.alt} onClick={() => toca(f.id)} className="relative overflow-hidden" style={{ aspectRatio: '1' }}>
              <img src={`/images/blog/guias/mclien-foto-${f.id}.jpg`} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: lleno && n < 0 ? .35 : 1 }} />
              {n >= 0 && <><span className="absolute inset-0" style={{ border: '6px solid #FFD84D' }} /><span className="absolute left-2 top-2 w-9 h-9 grid place-items-center text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{n + 1}</span></>}
            </button>;
          })}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Elige tus tres fotos</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">Son las primeras que ve una novia en tu perfil. Solo caben tres.</p>
          <div aria-live="polite" className="min-h-[11rem] mt-5">
            <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{lleno ? cierre[0] : van.length ? `Llevas ${van.length}` : 'Ponte en su sitio'}</p>
            {ultima && <p className="text-lg leading-snug font-bold mt-1">{ultima.dice}</p>}
            <p className="text-lg leading-snug mt-1">{lleno ? cierre[1] : van.length ? '' : 'Se casa en seis meses, está en el autobús y tiene doce perfiles abiertos.'}</p>
          </div>
          {van.length > 0 && <button type="button" onClick={() => setVan([])} className="flex items-center gap-2 px-5 py-3 text-lg font-black" style={lleno ? { background: '#FFD84D', color: '#161412' } : { border: '2px solid #fff' }}><RotateCcw aria-hidden /> Otras tres</button>}
          <p className="text-xs leading-relaxed mt-5">La novia es inventada y las opiniones son nuestras. Fotos de Pexels: {FOTOS.map((f, i) => <span key={f.id}>{i ? ', ' : ''}{enlace(f.url, String(i + 1))}</span>)}.</p>
        </div>
      </div>
    </section>
  );
}
