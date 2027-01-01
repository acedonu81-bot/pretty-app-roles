import { useState } from 'react';
import { Mountain, Volume2, VolumeX } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const CUMBRE = 1949;
const TRAMOS: [number, string, string][] = [
  [150, 'A pie de playa', 'Arena, sal y brisa. Altavoces sobre tarima, fundas a mano y el permiso de la playa pedido antes que el DJ.'],
  [599, 'Todavía se ve el mar', 'Fincas de medianías con sol. Mira la cuesta de entrada: una furgoneta cargada no sube por todas.'],
  [1200, 'Dentro de la nube', 'No llueve, pero moja. El vestido, los cables y los focos quedan húmedos. Carpa con lados y el equipo tapado hasta la hora.'],
  [1600, 'Se abre', 'El mismo día y a la misma hora, ha salido el sol. Trae chaqueta igualmente.'],
  [CUMBRE, 'Por encima del mar de nubes', 'Enfrente, el Teide. Al ponerse el sol baja el frío de golpe: la cena, dentro.'],
];
const suave = (a: number, b: number, x: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));

/** De la playa a la cumbre de Gran Canaria con una sola palanca: abajo sol, en medio nube, arriba sol. */
export default function SubeSobreLaNube({ articulo }: { articulo: string }) {
  const { zona, sonar, callar, medir } = useSonidos(articulo, 'sube_nube');
  const [m, setM] = useState(0);
  const [suena, setSuena] = useState(false);
  const [, titular, detalle] = TRAMOS.find(t => m <= t[0])!;
  const niebla = suave(450, 800, m), cumbre = suave(1180, 1600, m), velo = Math.min(suave(350, 900, m), 1 - suave(1150, 1550, m)) * .8;
  const musica = () => { if (suena) callar(); else sonar('/sounds/guias/timple.mp3', { bucle: true }); setSuena(!suena); };
  const capa = (f: string, o: number, pos: string) => <img src={`/images/blog/guias/${f}.jpg`} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: o, objectPosition: pos }} />;
  return (
    <MarcoPieza zona={zona} color="#1E4E79" foto="djlpa-playa" alt="Playa de Las Canteras con sombrillas y gente tomando el sol" pos="60% 50%" titulo="Sube por encima de la nube"
      sobre={<>
        {capa('djlpa-niebla', niebla, '50% 60%')}
        {capa('djlpa-cumbre', cumbre, '20% 40%')}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(rgba(240,244,248,.95), rgba(240,244,248,.55))', opacity: velo }} />
        <p className="absolute left-3 bottom-3 px-3 py-1 text-2xl sm:text-4xl font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{m.toLocaleString('es-ES')} m</p>
      </>}
      creditos={<>Timple y guitarra, «La Mascarita», de {enlace('https://freesound.org/people/tedmasterweb/sounds/845704/', 'tedmasterweb')} (CC0). Fotos: playa de {enlace('https://commons.wikimedia.org/wiki/File:Canteras_5335_Pan_(46886275114).jpg', 'Bengt Nyman')} (CC BY 2.0), mar de nubes desde Gran Canaria de {enlace('https://commons.wikimedia.org/wiki/File:Gran_canaria_mar_de_nubes.jpg', 'Patrick Hesse')} (CC BY-SA 2.0). El pinar con niebla es de {enlace('https://www.pexels.com/photo/green-pine-trees-with-fog-105813/', 'Pexels')} y no es de la isla. La franja más húmeda, entre 600 y 1.200 m, según {enlace('https://es.wikipedia.org/wiki/Clima_de_Canarias', 'Wikipedia')}; la nube sube y baja según el día.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">De la playa al Pico de las Nieves sin cambiar de isla. Arrastra y mira dónde os casáis.</p>
      <label htmlFor="altura" className="flex items-center gap-2 mt-6 text-base font-black"><Mountain aria-hidden /> Altura</label>
      <input id="altura" type="range" min={0} max={CUMBRE} step={1} value={m} onChange={e => { medir(); setM(+e.target.value); }} aria-valuetext={`${m} metros, ${titular}`} className="w-full h-10 mt-1 accent-[#FFD84D]" />
      <div className="flex justify-between text-sm font-bold"><span>Las Canteras</span><span>Pico de las Nieves</span></div>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{titular}</p>
        <p className="text-lg leading-snug font-bold mt-1">{detalle}</p>
      </div>
      <button type="button" aria-pressed={suena} onClick={musica} className="self-start flex items-center gap-2 mt-2 px-5 py-4 text-lg font-black" style={{ background: '#fff', color: '#1E4E79' }}>{suena ? <><VolumeX aria-hidden /> Parar el timple</> : <><Volume2 aria-hidden /> Con timple de fondo</>}</button>
    </MarcoPieza>
  );
}
