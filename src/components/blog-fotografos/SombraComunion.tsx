import { useState } from 'react';
import type { Foto } from '@/components/blog-guia/GuiaRevista';
import { useSonidos } from '@/components/blog-guia/useSonidos';
import { alturaSol, enHora } from '@/lib/puestaDeSol';
import Escena, { Mando } from './Escena';
import type { Sitio } from './LuzDeTuBoda';

const MESES = ['abril', 'mayo', 'junio'];
const NINO = 130;

/** La sombra que hace un niño de 1,30 según la hora: si es corta, el sol le cae encima y le marca los ojos. */
export default function SombraComunion({ articulo, sitio, foto, color, titulo, intro, sombra }: {
  articulo: string; sitio: Sitio; foto: Foto; color: string; titulo: string; intro: string; sombra: string;
}) {
  const { zona, sonar, medir } = useSonidos(articulo, 'sombra_comunion');
  const [mes, setMes] = useState(1);
  const [hora, setHora] = useState(13 * 60 + 30);
  const grados = alturaSol(new Date(Date.UTC(2027, 3 + mes, 15)), hora, sitio.lat, sitio.lon, sitio.zona);
  const largo = grados > 1 ? NINO / Math.tan((grados * Math.PI) / 180) : Infinity;
  const corta = largo < NINO;
  const dice = grados <= 1 ? 'Ya no hay sol. A esta hora, foto dentro o con flash, y seguramente con el traje manchado de tarta.'
    : corta ? `El sol le cae encima. Se le marcan las ojeras y va a salir con los ojos cerrados. Llevadlo ${sombra}.`
      : largo < 330 ? 'Ya se puede. El sol viene de lado: ponedlo de espaldas a él y que mire a la sombra.'
        : 'La mejor luz del día, suave y de lado. Si aguanta despierto y limpio, esta es la foto del marco.';
  return (
    <Escena zona={zona} foto={foto} grados={grados} min={hora} rotulo="Hora de la foto" sonar={sonar} color={color} titulo={titulo}
      notas={<>Altura del sol del día 15 en {sitio.nombre}, calculada con la fórmula de la NOAA.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3 mb-5 max-w-2xl">{intro}</p>
      <div className="grid sm:grid-cols-2 gap-x-10 gap-y-3">
        <Mando id="sombra-mes" nombre="Mes" valor={mes} min={0} max={2} dice={MESES[mes]} alMover={n => { medir(); setMes(n); }} />
        <Mando id="sombra-hora" nombre="Hora" valor={hora} min={600} max={1290} paso={15} dice={enHora(hora)} alMover={n => { medir(); setHora(n); }} />
      </div>
      <div className="mt-5 space-y-2 text-sm font-bold" aria-hidden>
        <div className="flex items-center gap-3"><span className="h-5" style={{ width: '20%', background: '#fff' }} />Niño, 1,30 m</div>
        <div className="flex items-center gap-3"><span className="h-5 transition-[width] duration-300" style={{ width: `${Math.min(68, Number.isFinite(largo) ? (largo / NINO) * 20 : 0)}%`, background: '#161412' }} />{Number.isFinite(largo) && 'Sombra'}</div>
      </div>
      <p className="text-xl sm:text-2xl font-black mt-4">{Number.isFinite(largo) ? <>Su sombra mide <span style={{ color: '#FFD84D' }}>{(largo / 100).toFixed(2).replace('.', ',')} m</span></> : 'Sin sombra'}</p>
      <p className="text-lg leading-snug mt-2 min-h-[7rem] sm:min-h-[4.5rem] max-w-2xl" aria-live="polite">{dice}</p>
    </Escena>
  );
}
