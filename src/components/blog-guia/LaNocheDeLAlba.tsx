import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const CC = 'https://commons.wikimedia.org/wiki/File:';
type Hora = { h: string; foto: string; alt: string; pos?: string; que: string; como: string; son?: string; oscuro?: boolean };
const MESA = { foto: 'camelc-mesa', alt: 'Una mesa larga puesta bajo las palmeras al anochecer' };
const COHETES = { foto: 'camelc-cohetes', alt: 'Cohetes dorados sobre los tejados de Elche', pos: '45% 60%', son: 'alba-cohetes' };
const HORAS: Hora[] = [
  { h: '21:00', ...MESA, que: 'Mesas puestas y copas llenas', como: 'Se recibe fuera. La bebida, ya en cubiteras: después no vas a cruzar la terraza con cajas.' },
  { h: '21:30', ...MESA, que: 'Todos sentados', como: 'Es la noche de empezar puntual. Lo que se retrase ahora te pilla a las once y cuarto.' },
  { h: '22:15', ...MESA, que: 'Sale el plato fuerte', como: 'Dos pases y seguidos. Nada que haya que trinchar en mesa.' },
  { h: '23:00', ...MESA, que: 'Mesas limpias', como: 'Se retira todo menos las copas. Toldos recogidos y manteles sin servilletas de papel.' },
  { h: '23:15', ...COHETES, que: 'Empiezan las palmeras', como: 'Desde las azoteas, por toda la ciudad. Ya nadie mira el plato. Se sirve solo bebida.' },
  { h: '23:40', foto: 'camelc-ciudad', alt: 'Elche de noche con palmeras de fuego sobre la ciudad', pos: '45% 50%', son: 'alba-cohetes', que: 'El cielo lleno', como: 'Hablar es imposible. Que el equipo se entienda por señas y se quede a cubierto.' },
  { h: '23:55', foto: 'camelc-ciudad', alt: 'La ciudad casi a oscuras', pos: '45% 50%', oscuro: true, que: 'Se apagan las luces', como: 'Las tuyas también. Nadie anda con bandejas: suena el Gloria Patri y todo el mundo está de pie.' },
  { h: '0:00', foto: 'camelc-virgen', alt: 'Una palmera blanca inmensa sobre el palmeral de Elche', pos: '50% 50%', son: 'alba-palmera', que: 'La Palmera de la Virgen', como: 'Sube desde la torre de Santa María. Un minuto sin servir ni recoger. Tus camareros también miran.' },
  { h: '0:10', foto: 'camelc-fin', alt: 'Fuegos artificiales entre los edificios de Elche', pos: '60% 55%', son: 'alba-cohetes', que: 'Sandía fría', como: 'Es lo que se come después. Cortada desde las once y en la nevera: se reparte en cinco minutos.' },
  { h: '0:45', ...MESA, que: 'Copas y baile', como: 'Ahora sí se abre la barra. Y se barre la terraza: caen cañas y cartón.' },
];

/** La noche del 13 de agosto en Elche, hora a hora, para quien está sirviendo. */
export default function LaNocheDeLAlba({ articulo }: { articulo: string }) {
  const { zona, sonar, callar, medir } = useSonidos(articulo, 'noche_alba');
  const [i, setI] = useState(0);
  const x = HORAS[i];
  const va = (n: number) => {
    setI(n); medir();
    const s = HORAS[n].son;
    if (!s) callar(); else if (s !== HORAS[i].son) sonar(`/sounds/guias/${s}.mp3`, { bucle: s === 'alba-cohetes' });
  };
  return (
    <MarcoPieza zona={zona} color="#4C1D95" foto={x.foto} alt={x.alt} pos={x.pos} apagada={x.oscuro} titulo="La Nit de l’Albà, sirviendo"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-3xl sm:text-6xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{x.h}</p>}
      creditos={<>Cada año el programa ajusta los minutos. Horas: {enlace('https://es.wikipedia.org/wiki/Nit_de_l%27Alb%C3%A0', 'Wikipedia')} y {enlace('https://www.comunitatvalenciana.com/es/alacant-alicante/elx-elche/fiestas/nit-de-l-alba', 'Turisme Comunitat Valenciana')}. Los consejos son nuestros. Fotos de Elche: Jcca76, {enlace(`${CC}Elche,_L'Alborada_2009.jpg`, '2009')} y {enlace(`${CC}Elche,_L'Alborada_2014.JPG`, '2014')}, y Ponscor, {enlace(`${CC}Nit_de_l'Albà_2025_01.jpg`, '2025')} (CC BY-SA 4.0), y {enlace(`${CC}Nit_de_L'Albà_Elche.jpg`, 'José Carlos Díez')} (dominio público). Mesa: {enlace('https://www.pexels.com/photo/a-dining-set-up-on-a-long-table-by-the-seaside-6127330/', 'Pexels')}. Cohetes grabados por {enlace('https://freesound.org/people/soundmary/sounds/117615/', 'soundmary')} y {enlace('https://freesound.org/people/jakubp.jp/sounds/552699/', 'jakubp.jp')}, en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Es 13 de agosto y das una cena en una terraza de Elche. Mueve el reloj y verás cuándo se sirve y cuándo no.</p>
      <label className="text-base font-bold mt-5" htmlFor="na-h">La hora</label>
      <div className="flex items-center gap-2">
        <button type="button" aria-label="Antes" disabled={!i} onClick={() => va(i - 1)} className="p-3 disabled:opacity-40" style={{ background: '#FFD84D', color: '#161412' }}><ChevronLeft aria-hidden /></button>
        <input id="na-h" type="range" min={0} max={HORAS.length - 1} value={i} aria-valuetext={x.h} onChange={e => va(Number(e.target.value))} className="w-full h-10" style={{ accentColor: '#FFD84D' }} />
        <button type="button" aria-label="Después" disabled={i === HORAS.length - 1} onClick={() => va(i + 1)} className="p-3 disabled:opacity-40" style={{ background: '#FFD84D', color: '#161412' }}><ChevronRight aria-hidden /></button>
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-5">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{x.que}</p>
        <p className="text-lg leading-snug font-bold mt-1">{x.como}</p>
      </div>
    </MarcoPieza>
  );
}
