import { useEffect, useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const FERIA = { casetas: 1040, url: 'https://www.ultimahora.es/noticias/comunidades/2026/04/21/2613521/ciudad-efimera-feria-sevilla-prepara-tras-alumbrao-para-recibir-miles-visitantes.html', fechas: 'https://sevillasecreta.co/cuando-empieza-feria-de-abril-sevilla-2027-fechas-calendario/' };
/** Los sábados de la primavera de 2027. Domingo de Resurrección, 28 de marzo; Pentecostés, 16 de mayo; Corpus, 27 de mayo.
 *  `llena`: de 0 a 1, lo difícil que es encontrar equipo. Es criterio nuestro y se dice. */
const SABADOS = [
  { dia: '20 de marzo', quien: 'Víspera del Domingo de Ramos', llena: 0.45, dice: 'La hostelería del centro ya ha llamado a todo el mundo para la semana siguiente. Cierra el equipo en enero.' },
  { dia: '27 de marzo', quien: 'Sábado Santo', llena: 0.7, dice: 'Bares hasta arriba y calles cortadas. Pregunta por dónde entra la furgoneta del catering.' },
  { dia: '3 de abril', quien: 'El hueco', llena: 0.25, dice: 'Ha acabado la Semana Santa y falta para la Feria. De los mejores sábados de toda la primavera.' },
  { dia: '10 de abril', quien: 'Quedan dos días para el pescaíto', llena: 0.65, dice: 'En el Real están montando y buscando gente. Quien te diga que sí hoy, que te lo diga por escrito.' },
  { dia: '17 de abril', quien: 'Sábado de Feria', llena: 1, dice: 'Cada caseta tiene su barra y su cocina. Si te casas este día, tu equipo tiene que estar cerrado antes de Navidad.' },
  { dia: '24 de abril', quien: 'La semana de después', llena: 0.3, dice: 'Media ciudad está descansando, pero los camareros vuelven a coger fechas. Es buen día para negociar.' },
  { dia: '1 de mayo', quien: 'Festivo', llena: 0.5, dice: 'Día del Trabajo y en sábado. Pregunta si te cobran recargo por festivo.' },
  { dia: '8 de mayo', quien: 'Comuniones', llena: 0.7, dice: 'Mayo tiene bodas y comuniones a la vez, y las dos piden camareros a la misma hora.' },
  { dia: '15 de mayo', quien: 'El fin de semana del Rocío', llena: 0.75, dice: 'Muchos sevillanos están en la aldea, invitados y camareros incluidos. Confirma tu lista antes que el menú.' },
  { dia: '22 de mayo', quien: 'Comuniones y bodas', llena: 0.7, dice: 'El sábado más normal de la temporada alta. Tres meses de antelación y no hay sustos.' },
  { dia: '29 de mayo', quien: 'Dos días después del Corpus', llena: 0.6, dice: 'Puente para muchos. Se encuentra equipo, pero no lo dejes para mayo.' },
];
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const rejilla = (color: string) => ({ backgroundImage: `radial-gradient(circle,${color} 38%,transparent 42%)`, backgroundSize: '2.5% 3.846154%' });

/** Eliges sábado de primavera y ves con quién compites por los camareros. El de Feria enciende las 1.040 casetas. */
export default function ElSabadoDeLaFeria({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'sabado_feria');
  const [i, setI] = useState(2);
  const s = SABADOS[i], feria = s.llena === 1;
  useEffect(() => { if (suena) { volumen('caballos', feria ? 0.9 : 0); volumen('bar', 0.15 + s.llena * 0.5); } }, [feria, s.llena, suena, volumen]);
  return (
    <MarcoPieza zona={zona} derecha color="#B91C1C" foto="camsev-1" alt="Calle de la Feria de Abril de noche, con farolillos verdes y blancos" pos="50% 40%" titulo="¿Qué sábado te casas?"
      sobre={<>
        <span aria-hidden className="absolute inset-0 transition-opacity duration-500" style={{ background: '#1E3A8A', mixBlendMode: 'multiply', opacity: 0.85 - s.llena * 0.85 }} />
        <p className="absolute left-0 bottom-0 px-4 py-2 text-2xl sm:text-4xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{s.dia}</p>
      </>}
      creditos={<>La Feria de 2026 tuvo {enlace(FERIA.url, '1.040 casetas')}, y la de 2027 va {enlace(FERIA.fechas, 'del 13 al 18 de abril')}. Lo difícil que está cada sábado es criterio nuestro, no un recuento. Caballos de la Feria grabados por {enlace('https://freesound.org/people/Elmer_Tom/sounds/787583/', 'Elmer_Tom')} y terraza, en Freesound (CC0). Foto: {enlace('https://commons.wikimedia.org/wiki/File:SevillaFeriaAbril2007Farolillos.jpg', 'Torchondo')} (CC BY 2.0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Cada punto es una caseta de la Feria. Todas buscan camareros a la vez, y tú también.</p>
      <div className="relative mt-5" style={{ aspectRatio: '40 / 17', ...rejilla('rgba(255,255,255,.22)') }} role="img" aria-label={feria ? '1.040 casetas encendidas' : 'La Feria, apagada'}>
        <span className="absolute inset-0 transition-[clip-path,opacity] duration-700" style={{ ...rejilla('#FFD84D'), clipPath: `inset(0 ${feria ? 0 : 100}% 0 0)`, opacity: feria ? 1 : 0 }} />
      </div>
      <label className="flex justify-between text-base font-bold mt-4" htmlFor="sev-dia"><span>Sábado</span><span>{s.dia}</span></label>
      <input id="sev-dia" type="range" min={0} max={SABADOS.length - 1} value={i} aria-valuetext={`${s.dia}, ${s.quien}`} onChange={e => setI(Number(e.target.value))} className="w-full h-9" style={{ accentColor: '#FFD84D' }} />
      <p className="text-sm font-bold mt-2">Encontrar equipo</p>
      <div className="flex gap-1 mt-1" aria-hidden>{Array.from({ length: 10 }, (_, n) => <span key={n} className="h-3 flex-1 transition-colors duration-300" style={{ background: n < Math.round(s.llena * 10) ? '#FFD84D' : '#7F1D1D' }} />)}</div>
      <div className="flex justify-between text-xs font-bold mt-1" aria-hidden><span>Fácil</span><span>Muy difícil</span></div>
      <div aria-live="polite" className="mt-3 min-h-[8.5rem]">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{s.quien}</p>
        <p className="text-lg leading-snug font-bold mt-1">{s.dice}</p>
      </div>
      <button type="button" onClick={() => suena ? callar() : void poner([{ id: 'caballos', src: '/sounds/guias/caballos-feria.mp3', volumen: feria ? 0.9 : 0 }, { id: 'bar', src: '/sounds/guias/terraza-bar.mp3', volumen: 0.15 + s.llena * 0.5 }])} className="self-start px-6 py-3 text-lg font-black mt-5" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? 'Silencio' : 'Con sonido'}</button>
    </MarcoPieza>
  );
}
