import { useState } from 'react';
import { CAFE_EMPRESA } from '@/data/cateringEmpresa';
import { MENU_EMPRESA } from '@/data/preciosDjFuentes';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const hora = (h: number) => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
/** Qué hambre pilla el horario: el desayuno, la comida, la merienda o la cena. */
function toca(ini: number, fin: number): { que: string; por: string; precio?: string; suena: string } {
  const cafe = '/sounds/guias/cafetera.mp3', cena = '/sounds/guias/cena-gente.mp3';
  if (ini <= 15 && fin >= 21) return { que: 'Café, comida y algo más tarde', por: 'Es un día entero. Dos paradas con café, comida de verdad y picoteo al final, que a las nueve ya nadie se acuerda de la comida.', suena: cena };
  if (fin >= 21) return { que: ini >= 20 ? 'Una cena' : 'Un cóctel que cene', por: ini >= 20 ? 'A esa hora vienen con hambre. Si pones cuatro canapés, a las once están todos en una hamburguesería.' : 'Empieza de tarde y se junta con la cena. O pones comida para cenar, o lo dices en la invitación.', precio: ini >= 20 ? `${MENU_EMPRESA.madrid} por persona en un menú de empresa en Madrid` : undefined, suena: cena };
  if (ini <= 13 && fin >= 14.5) return { que: ini <= 11 ? 'Café a media mañana y comida' : 'La comida', por: 'Se te ha metido la hora de comer en medio. Si no hay nada, se van a comer fuera y no vuelve ni la mitad.', suena: cena };
  if (ini >= 15 && fin - ini >= 2) return { que: 'Café y algo dulce', por: 'La hora mala: todos con sueño. El café, a la mitad y no al principio, que si no nadie entra a tiempo.', precio: `${CAFE_EMPRESA.rango} por persona`, suena: cafe };
  if (fin - ini <= 1.5) return { que: 'Agua y café', por: 'Para una hora y pico no hace falta más. Gasta en que el café esté bueno y caliente.', precio: `desde ${CAFE_EMPRESA.desde} por persona`, suena: cafe };
  return { que: 'Un café con algo de comer', por: 'A media mañana la gente ha desayunado a las siete. Bollería, fruta y algo salado, y quince minutos más de los que habías puesto.', precio: `${CAFE_EMPRESA.rango} por persona`, suena: cafe };
}

/** Hora de empezar y de acabar: sale qué hay que servir, y se oye. */
export default function RelojDelHambre({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'reloj_del_hambre');
  const [ini, setIni] = useState(9.5);
  const [dura, setDura] = useState(3);
  const fin = Math.min(24, ini + dura);
  const t = toca(ini, fin);
  return (
    <MarcoPieza zona={zona} color="#92400E" foto="cateringemp-3" alt="Gente de pie charlando junto a las mesas del café en un descanso" titulo="El reloj del hambre"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 text-2xl sm:text-4xl font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{hora(ini)} a {hora(fin % 24)}</p>}
      creditos={<>Café: lo que publican <a className="underline" href={CAFE_EMPRESA.urls.upf} target="_blank" rel="noopener noreferrer">una universidad de Barcelona</a>, <a className="underline" href={CAFE_EMPRESA.urls.only} target="_blank" rel="noopener noreferrer">Only You</a> y <a className="underline" href={CAFE_EMPRESA.urls.silken} target="_blank" rel="noopener noreferrer">Silken</a> para 2026. Menú: <a className="underline" href={MENU_EMPRESA.urlMadrid} target="_blank" rel="noopener noreferrer">Vozpópuli</a>. Cafetera de bassimat y cena de craigsmith, en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Coffe_and_Tea_break_mingle_(44490938811).jpg" target="_blank" rel="noopener noreferrer">SuSanA Secretariat</a>, CC BY-SA 2.0.</>}>
      <label className="block mt-4 text-lg font-black">Empieza a las {hora(ini)}
        <input type="range" min={8} max={22} step={0.5} value={ini} onChange={e => setIni(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
      <label className="block text-lg font-black">Dura {String(dura).replace('.', ',')} {dura === 1 ? 'hora' : 'horas'}
        <input type="range" min={1} max={12} step={0.5} value={dura} onChange={e => setDura(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
      <div className="mt-3 min-h-[13rem] sm:min-h-[12rem]" aria-live="polite">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{t.que}</p>
        <p className="text-lg sm:text-xl leading-snug mt-2">{t.por}</p>
        {t.precio && <p className="text-lg font-black mt-2">{t.precio}</p>}
      </div>
      <div className="mt-2"><button type="button" onClick={() => sonar(t.suena)} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>Oír cómo suena</button></div>
    </MarcoPieza>
  );
}
