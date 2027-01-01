import { relExterno } from '@/lib/relExterno';
import { useState } from 'react';
import { EN_VIVO, MAGO, MENU_EMPRESA, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const GENTE = [
  { id: 'jefa', nombre: 'La jefa', dice: 'Voy, pero a las diez me marcho para que respiréis.' },
  { id: 'becario', nombre: 'El becario', dice: 'Yo me apunto a todo. Es gratis, ¿no?' },
  { id: 'conta', nombre: 'La de contabilidad', dice: 'Si hay que hacer el ridículo, tengo médico.' },
  { id: 'padre', nombre: 'El que recoge a los niños', dice: 'A las cinco tengo que estar en la puerta del cole.' },
  { id: 'rodilla', nombre: 'El de la rodilla', dice: 'Sentado aguanto lo que haga falta.' },
  { id: 'nueva', nombre: 'La que entró el lunes', dice: 'No conozco a nadie. ¿Con quién me siento?' },
  { id: 'remoto', nombre: 'El que vive en Cuenca', dice: 'Si acaba antes del último tren, cuenta conmigo.' },
  { id: 'nobebe', nombre: 'La que no bebe', dice: 'Dos horas oliendo copas no es mi plan.' },
] as const;
type Persona = typeof GENTE[number]['id'];
const PLANES: { nombre: string; van: Persona[]; precio?: string; nota: string }[] = [
  { nombre: 'Paintball', van: ['becario', 'jefa'], nota: 'Es el plan que propone siempre la misma persona. Mira quién se queda en la oficina.' },
  { nombre: 'Escape room', van: ['becario', 'jefa', 'nueva', 'remoto', 'nobebe'], nota: 'Buen plan para grupos de seis. Con cuarenta personas, treinta y cuatro esperan fuera.' },
  { nombre: 'Cata de vinos', van: ['jefa', 'conta', 'rodilla', 'becario', 'remoto'], nota: 'Funciona, y deja fuera a quien no bebe sin que nadie se lo pregunte.' },
  { nombre: 'Cena y copas', van: ['jefa', 'becario', 'rodilla', 'nobebe', 'nueva'], precio: `Una disco móvil, 4 horas: ${rangoDiscoMovil(4)}`, nota: 'Los que bailan se lo pasan de cine. Los que tienen tren o niños no llegan al postre.' },
  { nombre: 'Comida con mago por las mesas', van: ['jefa', 'conta', 'padre', 'rodilla', 'nueva', 'remoto', 'nobebe', 'becario'], precio: `Mago: ${MAGO.rango}. Menú en Madrid: ${MENU_EMPRESA.madrid} por persona`, nota: 'De día, sentados y sin sacar a nadie. La nueva ya tiene de qué hablar con los de su mesa.' },
  { nombre: 'Comida con música en directo', van: ['jefa', 'conta', 'padre', 'rodilla', 'remoto', 'nobebe', 'becario'], precio: `Un dúo: ${EN_VIVO.duo}`, nota: 'Cómodo para todos. A la nueva le falta algo que la mezcle: siéntala tú.' },
  { nombre: 'Concurso de cocina', van: ['becario', 'nueva', 'nobebe', 'conta', 'padre', 'remoto', 'jefa'], nota: 'Te comes lo que haces y se habla con las manos ocupadas. Pide que haya taburetes.' },
];
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel={relExterno(href)}>{t}</a>;

/** Eliges un plan de empresa y ves quién de la oficina se apunta y quién se busca una excusa. */
export default function QuienSeApunta({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'quien_se_apunta');
  const [plan, setPlan] = useState(0);
  const [persona, setPersona] = useState<Persona>('conta');
  const p = PLANES[plan], van = p.van.length;
  const elige = (n: number) => {
    setPlan(n);
    const falta = GENTE.find(g => !PLANES[n].van.includes(g.id));
    if (falta) setPersona(falta.id);
    const todos = PLANES[n].van.length === GENTE.length;
    sonar(`/sounds/guias/${todos ? 'aplauso' : 'risas'}-oficina.mp3`, { volumen: todos ? 1 : Math.max(0.12, (PLANES[n].van.length - 1) / 7) });
  };
  const quien = GENTE.find(g => g.id === persona)!;
  return (
    <MarcoPieza zona={zona} color="#B45309" foto="ideasemp-2" alt="Un grupo de compañeros de oficina abrazados en círculo, visto desde el suelo" titulo="¿Quién se apunta de verdad?" derecha
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black" style={{ background: '#FFD84D', color: '#161412' }}><span className="text-3xl sm:text-5xl tabular-nums">{van} de 8</span></p>}
      creditos={<>La oficina es inventada, aunque te suene. Precio del mago: {enlace(MAGO.url, 'Cronoshare')}. Menús: {enlace(MENU_EMPRESA.urlMadrid, 'Vozpópuli')}. Dúo: {enlace(EN_VIVO.url, 'Musiqua')}. Disco móvil: las que publican su tarifa en XPEAK. Risas de {enlace('https://freesound.org/people/craigsmith/sounds/480754/', 'craigsmith')} y aplauso de {enlace('https://freesound.org/people/miuziqa/sounds/858309/', 'miuziqa')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/from-below-of-cheerful-multiethnic-coworkers-embracing-each-other-in-circle-during-team-building-in-office-3931556/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Elige un plan y mira la oficina. Toca a cada uno para saber qué piensa.</p>
      <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Planes">{PLANES.map((x, n) => (
        <button key={x.nombre} type="button" aria-pressed={plan === n} onClick={() => elige(n)} className="px-3 py-2 text-base font-black" style={{ background: plan === n ? '#FFD84D' : 'transparent', color: plan === n ? '#161412' : '#fff', border: `2px solid ${plan === n ? '#FFD84D' : '#fff'}` }}>{x.nombre}</button>))}</div>
      <div className="grid sm:grid-cols-2 gap-x-6 mt-6">{GENTE.map(g => {
        const va = p.van.includes(g.id);
        return (
          <button key={g.id} type="button" aria-pressed={persona === g.id} onClick={() => setPersona(g.id)} className="flex justify-between gap-3 py-2 text-left text-base font-bold" style={{ borderTop: '1px solid rgba(255,255,255,.45)', textDecoration: persona === g.id ? 'underline' : undefined, textUnderlineOffset: 4 }}>
            <span>{g.nombre}</span><span className="px-2 shrink-0" style={{ background: va ? '#fff' : 'transparent', color: va ? '#7C2D12' : '#fff' }}>{va ? 'Va' : 'No va'}</span>
          </button>);
      })}</div>
      <div aria-live="polite" className="mt-5 min-h-[12rem]">
        <p className="text-xl font-black leading-snug">«{quien.dice}»</p>
        <p className="text-lg leading-snug mt-3">{p.nota}</p>
        {p.precio && <p className="text-lg font-black mt-3">{p.precio}</p>}
      </div>
    </MarcoPieza>
  );
}
