import { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const SITIOS = [
  { id: 'ceremonia', nombre: 'Ceremonia', foto: 'musbod-ceremonia', alt: 'Una pareja ante quien los casa, con los invitados sentados' },
  { id: 'coctel', nombre: 'Cóctel', foto: 'musbod-coctel', alt: 'Varias manos brindan en alto delante de un granero' },
  { id: 'cena', nombre: 'Cena', foto: 'musbod-cena', alt: 'Mesa de banquete con servilletas y flores' },
  { id: 'baile', nombre: 'Baile', foto: 'musbod-baile', alt: 'Una novia baila con el vestido al vuelo rodeada de amigos' },
] as const;
type Sitio = typeof SITIOS[number]['id'];
/** Cada audio, dónde encaja y qué pasa si se pone en otro sitio. */
const AUDIOS: { src: string; desde: number; que: string; va: Sitio; si: Record<Sitio, string> }[] = [
  { src: 'vivo-trio', desde: 0, que: 'Un trío de jazz', va: 'coctel', si: { ceremonia: 'Demasiado alegre para entrar. Para salir, perfecto.', coctel: 'Se oye, acompaña y deja hablar.', cena: 'Puede ser, si tocan bajito y la mesa de al lado no es la de la abuela.', baile: 'Mueven el pie y siguen sentados.' } },
  { src: 'cuarteto-iglesia', desde: 0, que: 'Un cuarteto de cuerda', va: 'ceremonia', si: { ceremonia: 'Para esto existe. Y no le hace falta enchufe.', coctel: 'Precioso los diez primeros minutos. Luego nadie lo oye.', cena: 'Queda serio. La cena pide algo que no haya que escuchar.', baile: 'Media sala pide el abrigo.' } },
  { src: 'disco-movil', desde: 4, que: 'Un DJ con la pista llena', va: 'baile', si: { ceremonia: 'El padrino se ha atragantado.', coctel: 'Así nadie se saluda. Todos gritan.', cena: 'El camarero no oye lo que le piden.', baile: 'Ahí. Y no antes: si suena dos horas, cansa.' } },
  { src: 'vivo-guitarra', desde: 0, que: 'Una guitarra sola', va: 'cena', si: { ceremonia: 'También vale, sobre todo en una civil y pequeña.', coctel: 'Al aire libre y con cien personas hablando, desaparece.', cena: 'Rellena el silencio entre plato y plato. Eso es todo lo que tiene que hacer.', baile: 'Para una rumba, sí. Para tres horas, no.' } },
];

/** Cuatro músicas sin decir cuáles son: las escuchas y eliges en qué rato de la boda va cada una. */
export default function ParaQueMomento({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'para_que_momento');
  const [n, setN] = useState(-1);
  const [pone, setPone] = useState<Sitio | null>(null);
  const [bien, setBien] = useState(0);
  const a = AUDIOS[Math.max(0, Math.min(3, n))], fin = n >= 4;
  const oye = (i: number) => { setPone(null); setN(i); if (i < 4) sonar(`/sounds/guias/${AUDIOS[i].src}.mp3`, { bucle: true, desde: AUDIOS[i].desde }); else callar(); };
  const elige = (s: Sitio) => { if (n < 0 || fin || pone) return; setPone(s); if (s === a.va) setBien(b => b + 1); };
  const am = { background: '#FFD84D', color: '#161412' };
  const dice = n < 0 ? ['Cuatro músicas', 'Te ponemos una. Toca la foto del rato en el que la pondrías.'] : fin ? [`${bien} de 4`, bien === 4 ? 'Tienes oído. Ya sabes qué pedir y para cuándo.' : 'No hay una sola manera buena. Lo que no falla es cambiar de música cuando la gente cambia de sitio.'] : !pone ? [`Suena la ${n + 1}`, '¿Dónde la pondrías?'] : [pone === a.va ? 'Ahí va bien' : 'Prueba a imaginarlo', a.si[pone]];
  return (
    <MarcoLibre zona={zona} color="#4C1D5F" titulo="¿Para qué momento es?" pegada
      figura={
        <div className="grid grid-cols-2 gap-1">
          {SITIOS.map(s => (
            <button key={s.id} type="button" onClick={() => elige(s.id)} disabled={n < 0 || fin || !!pone} className="relative h-32 sm:h-64 lg:h-[22rem] overflow-hidden text-left" style={{ overflow: 'hidden' }}>
              <img src={`/images/blog/guias/${s.foto}.jpg`} alt={s.alt} className="absolute inset-0 w-full h-full object-cover" style={{ opacity: pone && pone !== s.id ? .35 : 1 }} />
              <span className="absolute left-0 bottom-0 px-3 py-1 text-lg sm:text-3xl font-black" style={pone === s.id ? am : { background: '#fff', color: '#4C1D5F' }}>{s.nombre}</span>
            </button>))}
        </div>}
      creditos={<>Suenan el {enlace('https://commons.wikimedia.org/wiki/File:Haydn_-_String_Quartet,_Op._64_No._5_in_D_major_%27The_Lark%27_-_III._Menuet._Allegretto_(Musopen_String_Quartet).flac', 'cuarteto de Musopen')} (dominio público) y, en Freesound (CC0), {enlace('https://freesound.org/s/261100/', 'un trío')}, {enlace('https://freesound.org/s/627168/', 'una guitarra')} y {enlace('https://freesound.org/people/szegvari/sounds/607307/', 'un DJ')}. Fotos de Pexels: {enlace('https://www.pexels.com/photo/beautiful-outdoor-wedding-ceremony-with-guests-35495418/', 'ceremonia')}, {enlace('https://www.pexels.com/photo/celebratory-toast-at-rustic-wedding-venue-40439521/', 'cóctel')}, {enlace('https://www.pexels.com/photo/elegant-banquet-table-setting-at-gala-event-29410666/', 'cena')} y {enlace('https://www.pexels.com/photo/joyful-wedding-celebration-dance-floor-scene-28588868/', 'baile')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Una boda son cuatro ratos, y cada uno pide una música distinta.</p>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        {pone && <p className="text-xl font-black mt-1">Era {a.que.toLowerCase().replace('dj', 'DJ')}.</p>}
        <p className="text-lg leading-snug font-bold mt-1">{dice[1]}</p>
      </div>
      {(n < 0 || pone || fin) && <button type="button" onClick={() => { if (fin) { setBien(0); oye(0); } else oye(n + 1); }} className="self-start flex items-center gap-2 px-6 py-5 mt-2 text-xl font-black" style={am}>{fin ? <><RotateCcw aria-hidden /> Otra vez</> : <><Play aria-hidden /> {n < 0 ? 'Poner la primera' : n < 3 ? 'La siguiente' : 'Cómo ha ido'}</>}</button>}
    </MarcoLibre>
  );
}
