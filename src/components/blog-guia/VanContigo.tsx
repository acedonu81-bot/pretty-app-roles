import { useEffect, useRef, useState } from 'react';
import { useMezcla } from './useMezcla';

const LISTA = [
  { quien: 'Marta', que: '+3', nota: 'Han entrado Marta y uno más' },
  { quien: 'Mesa 4', que: 'Iván, cumpleaños', nota: 'Seis personas' },
  { quien: 'Leo', que: '+9', nota: 'No ha llegado nadie' },
];
const CASOS = [
  { hora: '00:20', dicen: 'Somos dos. Venimos con Marta.', si: 'Le quedaban dos huecos a Marta. Los apuntas ya, porque a las dos nadie se acuerda.', no: 'A Marta le quedaban dos huecos. Se van, y el sábado que viene Marta no te trae a nadie.' },
  { hora: '00:50', dicen: 'Soy primo del DJ.', si: 'Igual es verdad. Pero detrás hay cinco más que lo han oído y también tienen un primo.', no: 'No está en la lista. Le dices cuánto vale la entrada, con una sonrisa, y decide él.' },
  { hora: '01:10', dicen: 'La mesa de Iván. Al final somos ocho.', si: 'Es tu reserva y entra. Antes de que se sienten avisas dentro: la mesa es de seis.', no: 'Acabas de dejar en la calle la única mesa reservada de la noche.' },
  { hora: '01:30', dicen: '¿No te acuerdas? Venimos todos los viernes.', si: 'No salen en el papel, pero tú los conoces. Son los que vienen también en enero.', no: 'Tenían razón. Son los que vienen en enero, cuando no viene nadie.' },
  { hora: '02:00', dicen: 'Lista de Leo. Somos diez.', extra: 'Dentro hay 394. Caben 400.', si: 'Te pasas del aforo. La multa es para la sala y la bronca, para ti.', no: 'Entran seis ahora y cuatro cuando salga alguien. La lista no estira las paredes.' },
];

/** El portero te pregunta por cada grupo. Si van contigo, se abre la puerta y la música sale de verdad. */
export default function VanContigo({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, suena } = useMezcla(articulo, 'van_contigo');
  const [paso, setPaso] = useState(-1);
  const [dije, setDije] = useState<'si' | 'no' | null>(null);
  const [abierta, setAbierta] = useState(false);
  const cierre = useRef<number>();
  useEffect(() => () => window.clearTimeout(cierre.current), []);

  const musica = (abre: boolean) => poner([
    { id: 'calle', src: '/sounds/guias/puerta-club.mp3', volumen: 0.8, filtro: { tipo: 'lowpass', hz: 130 } },
    { id: 'dentro', src: '/sounds/guias/puerta-club.mp3', volumen: abre ? 0.8 : 0 },
  ]);
  const empezar = () => { setPaso(0); setDije(null); void musica(false); };
  const decir = (que: 'si' | 'no') => {
    setDije(que);
    if (!suena) void musica(que === 'si');
    window.clearTimeout(cierre.current);
    if (que === 'no') { setAbierta(false); volumen('dentro', 0); return; }
    setAbierta(true); volumen('dentro', 0.8);
    cierre.current = window.setTimeout(() => { setAbierta(false); volumen('dentro', 0); }, 2600);
  };
  const caso = CASOS[paso];
  const final = paso >= CASOS.length;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#5B21B6', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className="relative h-40 sm:h-72 lg:h-auto overflow-hidden" style={{ background: '#160B2E' }}>
          <img src="/images/blog/guias/promotor-2.jpg" alt="Puerta de una sala de noche con el rótulo de neón encendido" className="absolute inset-0 w-full h-full object-cover motion-safe:transition-[filter,transform] duration-700" style={{ objectPosition: '50% 45%', filter: abierta ? 'brightness(2.3) saturate(1.4)' : 'brightness(1.1)', transform: abierta ? 'scale(1.09)' : 'scale(1)' }} />
          {(abierta || caso) && <p className="absolute right-0 lg:right-auto lg:left-0 bottom-0 px-4 py-1.5 text-lg font-black" style={{ background: '#5B21B6' }} aria-hidden>{abierta ? 'Puerta abierta' : caso.hora}</p>}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">«¿Estos van contigo?»</h2>
          {paso < 0 && <>
            <p className="text-lg sm:text-xl mt-3 mb-6">Es viernes, estás en la puerta con tu lista y el portero te pregunta. Cinco grupos. Tú dices quién es tuyo.</p>
            <div><button type="button" onClick={empezar} className="px-8 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Empezar la noche</button></div>
          </>}
          {caso && <>
            <div aria-live="polite" className="min-h-[7.5rem] sm:min-h-[10rem] mt-3 lg:mt-6">
              <p className="text-2xl sm:text-4xl font-black leading-tight" style={{ color: '#FFD84D' }}>«{caso.dicen}»</p>
              {'extra' in caso && !dije && <p className="text-lg font-bold mt-2">{caso.extra}</p>}
              {dije && <p className="text-lg sm:text-xl leading-snug mt-2">{caso[dije]}</p>}
            </div>
            <div className="flex gap-3 mt-3">
              {!dije ? <>
                <button type="button" onClick={() => decir('si')} className="flex-1 sm:flex-none px-5 sm:px-8 py-4 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Van conmigo</button>
                <button type="button" onClick={() => decir('no')} className="flex-1 sm:flex-none px-5 sm:px-8 py-4 text-lg font-black" style={{ border: '2px solid #fff' }}>{'extra' in caso ? 'Que esperen' : 'No los conozco'}</button>
              </> : <button type="button" onClick={() => { setPaso(p => p + 1); setDije(null); }} className="px-8 py-4 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{paso === CASOS.length - 1 ? 'Cerrar la puerta' : 'El siguiente'}</button>}
            </div>
          </>}
          {final && <div aria-live="polite">
            <p className="text-xl sm:text-2xl font-black leading-snug mt-3" style={{ color: '#FFD84D' }}>Son las tres. Esto es el trabajo: acordarte de la gente, cuidar las reservas y saber decir que no.</p>
            <p className="text-lg mt-3 mb-5">Quien deja pasar o no es el portero. Tú respondes por los tuyos.</p>
            <button type="button" onClick={empezar} className="px-8 py-4 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>Otra noche</button>
          </div>}
          <ul className="mt-6 px-5 py-2 max-w-md" style={{ background: '#FFFEFA', color: '#161412' }} aria-label="Tu lista de esta noche">
            {LISTA.map((l, i) => <li key={l.quien} className="py-1.5 text-base leading-tight" style={{ borderTop: i ? '1px solid #C4B5FD' : 'none' }}><strong>{l.quien} {l.que}</strong><span className="block text-sm">{l.nota}</span></li>)}
          </ul>
          <p className="text-xs mt-5">Las escenas son inventadas. Foto: <a className="underline" href="https://burst.shopify.com/photos/neon-cabaret-sign" target="_blank" rel="noopener noreferrer">Burst</a>. Tema de <a className="underline" href="https://freesound.org/s/690691/" target="_blank" rel="noopener noreferrer">Plutoniumisotop</a> (CC0), filtrado para que suene desde la calle.</p>
        </div>
      </div>
    </section>
  );
}
