import { useEffect, useState } from 'react';
import { Building2, Grape, Ship, TrainFront, Truck } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla, type Pista } from './useMezcla';

/** Lo que Hacienda deja sin impuestos por gastar tu coche (Orden HFP/792/2023, BOE). */
const KM = { euros: 0.26, url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2023-16461' };
/** Túneles del Garraf (C-32), tarifa desde el 1 de enero de 2027, por viaje. */
const PEAJE = { euros: '8,79 €', url: 'https://www.motor16.com/las-ultimas-noticias/peajes-c32-c16-subida-2027/' };
const mar = (volumen: number): Pista => ({ id: 'mar', src: '/sounds/guias/olas-playa.mp3', volumen });
const bar = (volumen: number): Pista => ({ id: 'bar', src: '/sounds/guias/terraza-bar.mp3', volumen });
/** Kilómetros por carretera desde la Sagrada Família, calculados con OSRM el 31 dic 2026. */
const SITIOS = [
  { id: 'maresme', nombre: 'Maresme', hasta: 'Calella', km: 54, min: 43, Icon: TrainFront, foto: 'bcnboda-3', alt: 'Una playa del Maresme con el mar en calma', pistas: [mar(0.9)],
    pega: 'El tren va pegado a la playa', dice: 'Para una ceremonia en la arena, mirad el horario de la R1. Y espuma en el micro: el viento del mar entra por los altavoces.' },
  { id: 'penedes', nombre: 'Penedès', hasta: 'Vilafranca', km: 54, min: 48, Icon: Grape, foto: 'bcnboda-2', alt: 'Filas de viñas del Penedès bajo un cielo con nubes', pistas: [{ id: 'grillos', src: '/sounds/guias/villa-grillos.mp3', volumen: 0.7 }] as Pista[],
    pega: 'La luz de una masía', dice: 'Altavoces, focos y la cocina del catering tiran del mismo cuadro. Preguntad qué potencia hay, o llega el baile y salta todo.' },
  { id: 'garraf', nombre: 'Garraf', hasta: 'Sitges', km: 40, min: 41, Icon: Ship, foto: 'bcnboda-sitges', alt: 'La iglesia de Sitges sobre el mar', pistas: [mar(0.5), bar(0.5)],
    pega: 'Descargar en el centro', dice: 'Calles estrechas, vecinos encima y hora para descargar. Que el hotel os diga por dónde entra una furgoneta y hasta qué hora.' },
  { id: 'ciudad', nombre: 'Barcelona', hasta: 'una azotea', km: 0, min: 0, Icon: Building2, foto: 'bcnboda-ciudad', alt: 'El Moll de la Fusta de Barcelona al atardecer', pistas: [bar(0.8)],
    pega: 'El ascensor', dice: 'Casi nada de carretera, pero dos altavoces de veinte kilos por una escalera. Preguntad si hay montacargas y si la terraza tiene limitador de sonido.' },
];
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Eliges dónde os casáis, la furgoneta hace el viaje y ves lo que cuesta y con qué se encuentra el DJ al llegar. */
export default function LoQueHayDeCamino({ articulo }: { articulo: string }) {
  const { zona, poner, callar } = useMezcla(articulo, 'camino_barcelona');
  const [cual, setCual] = useState(-1);
  const [paso, setPaso] = useState(0);
  const s = SITIOS[Math.max(0, cual)];
  const va = cual >= 0 && paso < 20;
  const llega = cual >= 0 && !va;
  useEffect(() => {
    if (!va) return;
    const t = window.setTimeout(() => setPaso(p => p + 1), 70);
    return () => clearTimeout(t);
  }, [va, paso]);
  const elige = (i: number) => { callar(); setCual(i); setPaso(SITIOS[i].km ? 0 : 20); void poner(SITIOS[i].pistas); };
  const parte = paso / 20;
  const km = Math.round(s.km * parte);
  const gasto = `${(s.km * 2 * KM.euros).toFixed(0)} €`;
  return (
    <MarcoPieza zona={zona} color="#075985" foto="bcnboda-4" alt="Una boda bajo una carpa transparente, con el mar de fondo" pos="50% 60%" titulo="¿Dónde os casáis?"
      sobre={<>{SITIOS.map((x, i) => <img key={x.id} src={`/images/blog/guias/${x.foto}.jpg`} alt={i === cual ? x.alt : ''} aria-hidden={i !== cual} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500" style={{ opacity: i === cual ? 1 : 0 }} />)}
        {cual >= 0 && <p className="absolute left-0 bottom-0 px-4 py-2 text-2xl sm:text-4xl font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{s.km ? `${km} km` : 'Aquí al lado'}</p>}</>}
      creditos={<>Kilómetros por carretera desde la Sagrada Família, según OpenStreetMap. El gasto es solo el coche, a {String(KM.euros).replace('.', ',')} € el kilómetro, que es lo que {enlace(KM.url, 'Hacienda deja sin impuestos')}. {enlace(PEAJE.url, 'Peaje de 2027')}. Olas de {enlace('https://freesound.org/people/amholma/sounds/376795/', 'amholma')}, grillos y terraza, en Freesound (CC0). Fotos: {enlace('https://commons.wikimedia.org/wiki/File:November_reflections.jpg', 'Azsuzs')} y {enlace('https://commons.wikimedia.org/wiki/File:006_Moll_de_la_Fusta_(Barcelona).jpg', 'Enric')} (CC BY-SA 4.0), {enlace("https://commons.wikimedia.org/wiki/File:Ca_n'Almirall_(Castellv%C3%AD_de_la_Marca)_-_8.jpg", 'Maria Rosa Ferré')} (CC BY-SA 2.0), {enlace('https://commons.wikimedia.org/wiki/File:Sant_Bartomeu_i_Santa_Tecla_de_Sitges_02.jpg', 'Kent Wang')} (CC BY 4.0) y {enlace('https://www.pexels.com/photo/people-on-wedding-ceremony-9714792/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Toca un sitio. La furgoneta del DJ sale de la Sagrada Família con los altavoces dentro.</p>
      <div role="group" aria-label="Dónde es la boda" className="grid grid-cols-2 gap-1.5 mt-4">{SITIOS.map(({ id, nombre, Icon }, i) => (
        <button key={id} type="button" aria-pressed={cual === i} onClick={() => elige(i)} className="flex items-center gap-2 px-4 py-3 text-lg font-black" style={cual === i ? { background: '#fff', color: '#161412' } : { background: '#FFD84D', color: '#161412' }}><Icon size={20} aria-hidden />{nombre}</button>))}</div>
      <div className="relative h-12 mt-5" aria-hidden>
        <span className="absolute left-0 right-0 bottom-1 h-2" style={{ background: 'repeating-linear-gradient(90deg,#fff 0 18px,transparent 18px 32px)', opacity: 0.7 }} />
        <span className="absolute bottom-2" style={{ left: `calc(${parte} * (100% - 40px))`, transition: 'left 70ms linear' }}><Truck size={38} strokeWidth={2.4} color="#FFD84D" /></span>
      </div>
      <div className="min-h-[11.5rem] mt-3" aria-live={va ? 'off' : 'polite'}>
        {va && <p className="text-xl font-black">Camino de {s.hasta}…</p>}
        {llega && <>
          <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{s.pega}</p>
          <p className="text-lg leading-snug font-bold mt-1">{s.dice}</p>
          <p className="text-base mt-2">{s.km ? <>Hasta {s.hasta} hay {s.km} km y unos {s.min} minutos. Ida y vuelta, el coche sale por unos <b>{gasto}</b>. {s.id === 'garraf' && <> Por los túneles del Garraf, {PEAJE.euros} más cada viaje.</>} Con eso ya sabéis si el suplemento es normal.</> : 'No hay desplazamiento que cobrar. Sí puede haber montaje.'}</p>
        </>}
      </div>
    </MarcoPieza>
  );
}
