import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const OVIDIO = 'https://www.thelatinlibrary.com/ovid/ovid.artis3.shtml';
const PLINIO = 'https://penelope.uchicago.edu/Thayer/L/Roman/Texts/Pliny_the_Elder/21*.html';
const FESTO = 'https://en.wikipedia.org/wiki/Weddings_in_ancient_Rome';
/** Lo que cuentan los autores romanos y lo que se hace hoy. `x`, `y`: a qué parte del fresco se acerca. */
const PARTES = [
  { id: 'velo', nombre: 'Velo', x: 38, y: 20, antes: 'Amarillo azafrán, casi del color de una yema. Solo lo llevaban las novias.', quien: 'Lo cuenta Plinio', hoy: 'Blanco. Díselo a quien te maquilla: si el velo te tapa la cara al entrar, el labial tiene que ser de los que no manchan.' },
  { id: 'pelo', nombre: 'Pelo', x: 24, y: 28, antes: 'Seis trenzas, separadas con la punta de una lanza. De verdad.', quien: 'Lo cuenta Festo', hoy: 'Primero el peinado y después la cara, o la laca acaba en el maquillaje. Reserva a las dos personas a la vez.' },
  { id: 'piel', nombre: 'Piel', x: 30, y: 30, antes: 'Tiza blanca. Cuanto más pálida, más elegante.', quien: 'Lo cuenta Ovidio', hoy: 'Tu tono, también en el cuello y el escote. En la playa de Tarragona con una base muy clara pareces recién salida del museo.' },
  { id: 'mejillas', nombre: 'Mejillas', x: 26, y: 34, antes: '«A la que no se pone roja por la sangre, la pone roja el arte.» Colorete, en 2027 y hace dos mil años.', quien: 'Lo escribe Ovidio', hoy: 'Un punto más de lo que te pide el espejo. Las fotos y el sol se comen el color.' },
  { id: 'cejas', nombre: 'Cejas', x: 27, y: 26, antes: 'Rellenaban los huecos entre una ceja y otra. La moda era que casi se tocaran.', quien: 'Lo cuenta Ovidio', hoy: 'Que te las hagan una semana antes, no la víspera. La piel necesita días para calmarse.' },
  { id: 'ojos', nombre: 'Ojos', x: 28, y: 29, antes: 'La raya se hacía con ceniza muy fina. El toque de color, con azafrán.', quien: 'Lo cuenta Ovidio', hoy: 'Todo resistente al agua, que vas a llorar. Lo comprueban en la prueba: que te mojen el ojo.' },
];
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Una novia romana del fresco de las Bodas Aldobrandinas y una de ahora: tocas una parte y cambias de siglo. */
export default function NoviaDeTarraco({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'novia_tarraco');
  const [cual, setCual] = useState(0);
  const [hoy, setHoy] = useState(false);
  const p = PARTES[cual];
  const elige = (i: number) => { setCual(i); if (!hoy) sonar('/sounds/guias/lira.mp3', { desde: [0.5, 2.8, 5.4, 6.8, 7.9, 9][i], volumen: 0.8 }); };
  const epoca = (v: boolean) => { setHoy(v); if (v) callar(); else sonar('/sounds/guias/lira.mp3', { volumen: 0.8 }); };
  return (
    <MarcoPieza zona={zona} derecha color="#7C2D12" foto="maqtar-1" alt="Fresco romano de una boda: la novia, sentada en la cama y con velo, junto a otra mujer" pos="22% 40%" titulo="La novia de Tárraco"
      sobre={<>
        <span aria-hidden className="absolute inset-0 transition-transform duration-700" style={{ backgroundImage: 'url(/images/blog/guias/maqtar-1.jpg)', backgroundSize: 'cover', backgroundPosition: '22% 40%', transformOrigin: `${p.x}% ${p.y}%`, transform: 'scale(1.35)' }} />
        <img src="/images/blog/guias/maqtar-2.jpg" alt={hoy ? 'Una novia con bata blanca mientras la maquillan' : ''} aria-hidden={!hoy} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500" style={{ opacity: hoy ? 1 : 0, objectPosition: '50% 32%' }} />
        <p className="absolute left-0 bottom-0 px-4 py-2 text-2xl sm:text-4xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{hoy ? 'Tarragona, 2027' : 'Hace dos mil años'}</p>
      </>}
      creditos={<>Lo romano sale de {enlace(PLINIO, 'Plinio, libro 21')}, {enlace(OVIDIO, 'Ovidio, Arte de amar, libro 3')} y {enlace(FESTO, 'Festo')}. Ovidio habla de todas las mujeres, no solo de las novias. Fresco: Bodas Aldobrandinas, Museos Vaticanos ({enlace('https://commons.wikimedia.org/wiki/File:Meister_der_Aldobrandinischen_Hochzeit_001.jpg', 'dominio público')}). Lira de {enlace('https://freesound.org/people/Hedmarking/sounds/191883/', 'Hedmarking')}, en Freesound (CC0). Novia de ahora: {enlace('https://www.pexels.com/photo/bride-getting-ready-with-makeup-artist-assistance-29624010/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">En esta ciudad ya se maquillaban novias cuando el anfiteatro estaba nuevo. Toca una parte y cambia de siglo.</p>
      <div role="group" aria-label="Qué parte" className="grid grid-cols-3 gap-1.5 mt-5">{PARTES.map((x, i) => (
        <button key={x.id} type="button" aria-pressed={cual === i} onClick={() => elige(i)} className="px-3 py-3 text-lg font-black" style={cual === i ? { background: '#fff', color: '#161412' } : { background: '#FFD84D', color: '#161412' }}>{x.nombre}</button>))}</div>
      <div role="group" aria-label="Época" className="flex mt-5" style={{ borderBottom: '3px solid #FFD84D' }}>{[false, true].map(v => (
        <button key={String(v)} type="button" aria-pressed={hoy === v} onClick={() => epoca(v)} className="flex-1 px-4 py-3 text-lg font-black" style={hoy === v ? { background: '#FFD84D', color: '#161412' } : { background: 'transparent', color: '#fff' }}>{v ? 'Ahora' : 'Con los romanos'}</button>))}</div>
      <div aria-live="polite" className="mt-4 min-h-[9rem]">
        <p className="text-xl leading-snug font-bold">{hoy ? p.hoy : p.antes}</p>
        {!hoy && <p className="text-base mt-2">{p.quien}.</p>}
      </div>
    </MarcoPieza>
  );
}
