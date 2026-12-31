import { useEffect, useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

/** Gente en la pista cada media hora, de doce a seis. Una noche de ejemplo. */
const PISTA = [3, 8, 18, 34, 50, 60, 60, 56, 44, 34, 22, 9];
const N = PISTA.length;
const [LLEGA, SE_VA] = [5, 8];
const hora = (i: number) => `${Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`;
const invitado = (i: number) => i >= LLEGA && i < SE_VA;
const COLORES = ['#FFD84D', '#F472B6', '#67E8F9', '#A7F3D0'];
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

const trabajo = (i: number) => i < 2 ? 'Música baja. Que la gente hable, pida y se quite el abrigo.'
  : i < LLEGA ? 'Vas subiendo poco a poco, sin gastar lo bueno.'
    : i < SE_VA ? 'Pincha el invitado. Tú miras la pista y tomas nota.'
      : i < 10 ? 'Vuelves tú. Hay que conseguir que no se vayan.' : 'Cierre. Quedan los tuyos.';

/** La noche entera de un residente en veinte segundos. Tienes un temazo y tú decides cuándo suena. */
export default function CuandoPonesElTemazo({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar } = useMezcla(articulo, 'temazo_residente');
  const [va, setVa] = useState(-1);
  const [temazo, setTemazo] = useState(-1);
  const anda = va >= 0 && va < N;
  const fin = va === N;
  const i = Math.min(Math.max(va, 0), N - 1);
  const salva = temazo === 8 || temazo === 9;
  const cuantos = (k: number) => salva && k > temazo ? Math.min(60, PISTA[k] + 16) : PISTA[k];
  const gente = fin ? cuantos(N - 1) : va < 0 ? 0 : cuantos(i);
  const suenaTemazo = temazo >= 0 && anda && i - temazo < 2 && !invitado(i);
  const pone = suenaTemazo ? 'temazo' : invitado(i) ? 'invitado' : 'abre';

  useEffect(() => {
    if (!anda) return;
    const t = window.setTimeout(() => setVa(v => v + 1), 1700);
    return () => clearTimeout(t);
  }, [anda, va]);
  useEffect(() => {
    if (!anda) return;
    volumen('abre', pone === 'abre' ? 0.35 + gente / 150 : 0);
    volumen('temazo', pone === 'temazo' ? 0.9 : 0);
    volumen('invitado', pone === 'invitado' ? 0.85 : 0);
    volumen('gente', 0.08 + gente / 130);
  }, [anda, pone, gente, volumen]);
  useEffect(() => { if (fin) callar(); }, [fin, callar]);

  const empieza = () => {
    setTemazo(-1); setVa(0);
    void poner([{ id: 'abre', src: '/sounds/guias/residente-abre.mp3', volumen: 0.37 }, { id: 'temazo', src: '/sounds/guias/residente-temazo.mp3', volumen: 0 }, { id: 'invitado', src: '/sounds/guias/residente-invitado.mp3', volumen: 0 }, { id: 'gente', src: '/sounds/guias/sala-gente.mp3', volumen: 0.1 }]);
  };
  const dice = temazo < 0 ? 'No lo has puesto. Te lo guardas para el sábado que viene, que tú sí vuelves. El invitado, no.'
    : temazo < 3 ? `A las ${hora(temazo)} lo han bailado ${PISTA[temazo]} personas. A las cuatro, cuando hacía falta, ya lo habías gastado.`
      : temazo < LLEGA ? 'La pista ha explotado, justo antes de que entre el invitado. Él empieza cuesta abajo y no te saluda al irse.'
        : salva ? 'Ahí. El invitado se ha ido, la gente buscaba el abrigo y se ha quedado. Las salas pagan a un residente por esto.'
          : `Lo han bailado los ${PISTA[temazo]} que quedaban. No llena la caja, pero esos vuelven.`;
  const capa = (n: number, si: boolean, alt: string, pos: string) => <img src={`/images/blog/guias/residente-${n}.jpg`} alt={si ? alt : ''} aria-hidden={!si} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700" style={{ objectPosition: pos, opacity: si ? 1 : 0 }} />;
  return (
    <MarcoPieza zona={zona} derecha color="#0E7490" foto="residente-4" alt="Una sala a oscuras, casi vacía, con la mesa del DJ encendida" pos="50% 60%" titulo="¿Cuándo pones el temazo?"
      sobre={<>
        {capa(2, anda && !invitado(i) && gente >= 18, 'Un DJ de espaldas a la luz azul de una sala llena', '50% 50%')}
        {capa(5, anda && invitado(i), 'El DJ invitado pincha con una pantalla naranja detrás', '50% 35%')}
        <p className="absolute left-0 bottom-0 px-4 py-2 font-black" style={{ background: anda && invitado(i) ? '#FDBA74' : '#FFD84D', color: '#161412' }}><span className="text-3xl sm:text-5xl tabular-nums">{fin ? '6:00' : hora(i)}</span>{anda && <span className="text-base sm:text-xl"> · {invitado(i) ? 'El invitado' : 'Tú'}</span>}</p>
      </>}
      creditos={<>Una noche de ejemplo. Música house de {enlace('https://freesound.org/people/josefpres/packs/31553/', 'josefpres')} y gente de {enlace('https://freesound.org/s/741282/', 'xkeril')}, en Freesound (CC0). Fotos de Pexels: {enlace('https://www.pexels.com/photo/man-inside-dark-room-1669613/', 'sala vacía')}, {enlace('https://www.pexels.com/photo/silhouette-of-a-dj-playing-music-at-the-nightclub-8448563/', 'sala llena')} e {enlace('https://www.pexels.com/photo/dj-with-mixer-during-party-15254467/', 'invitado')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Eres el residente. A las 2:30 viene un invitado y a las 4:00 se va. Tienes un solo temazo: ponlo cuando quieras.</p>
      <ul className="grid gap-1.5 mt-5 max-w-md" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }} aria-label={`${gente} de 60 personas en la pista`}>{Array.from({ length: 60 }, (_, k) => {
        const esta = (k * 23) % 60 < gente;
        return <li key={k} className={`aspect-square rounded-full transition-all duration-500 ${esta && suenaTemazo ? 'animate-bounce' : ''}`} style={{ background: esta ? COLORES[k % 4] : 'rgba(255,255,255,.15)', transform: esta ? 'none' : 'scale(.55)', animationDelay: `${(k % 7) * 60}ms` }} />;
      })}</ul>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {anda ? <button type="button" disabled={temazo >= 0 || invitado(i)} onClick={() => setTemazo(i)} className="px-7 py-3 text-lg font-black disabled:opacity-60" style={{ background: '#FFD84D', color: '#161412' }}>{temazo >= 0 ? (suenaTemazo ? '¡Suena!' : 'Ya lo has puesto') : invitado(i) ? 'Pincha el invitado' : 'Pon el temazo'}</button>
          : <button type="button" onClick={empieza} className="px-7 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{fin ? 'Otra noche' : 'Abrir la sala'}</button>}
        {anda && <button type="button" onClick={() => { callar(); setVa(-1); setTemazo(-1); }} className="px-4 py-3 text-base font-bold" style={{ border: '2px solid rgba(255,255,255,.6)' }}>Parar</button>}
      </div>
      <p className="text-lg leading-snug font-bold mt-4 min-h-[7rem]" aria-live={anda ? 'off' : 'polite'}>{anda ? <><span className="block text-2xl font-black tabular-nums" style={{ color: '#FFD84D' }}>{hora(i)}</span>{trabajo(i)}</> : fin ? dice : ''}</p>
    </MarcoPieza>
  );
}
