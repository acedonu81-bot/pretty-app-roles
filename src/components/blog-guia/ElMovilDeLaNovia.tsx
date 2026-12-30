import { useEffect, useRef, useState } from 'react';
import { useSonidos } from './useSonidos';

/** `min`: los minutos que se van en contestar bien, contados a ojo por nosotros. */
const LLEGAN = [
  { de: 'Flores', dice: 'Estamos en la puerta y no abre nadie.', yo: 'Voy a buscar el número de la finca…', min: 5, ella: 'Llaves en el cajón de la caseta. Os abre Paco.' },
  { de: 'Autobús', dice: '¿Es la salida 12 o la 14? Voy con cincuenta personas.', yo: 'Espera, que miro el mapa…', min: 4, ella: 'La 14. Te mando la ubicación del aparcamiento.' },
  { de: 'Tía Merche', dice: '¿Yo puedo ir de blanco roto?', yo: 'Tía, ahora no puedo…', min: 7, ella: 'Merche, soy Ana. ¿Me mandas una foto y lo vemos?' },
  { de: 'DJ', dice: 'En el jardín no hay ni un enchufe libre.', yo: 'Pues pregunta en la cocina, creo…', min: 6, ella: 'Hay un cuadro detrás del seto. Te llevo un alargador.' },
  { de: 'Catering', dice: 'En el plano falta la mesa de los niños.', yo: '¿Cómo que falta?', min: 8, ella: 'Va junto a la salida, ocho sillas. Plano nuevo enviado.' },
  { de: 'Finca', dice: 'Dan lluvia a las seis. ¿Montamos dentro?', yo: 'No sé. ¿Tú qué harías?', min: 9, ella: 'Montad dentro. Ya se lo digo yo a ellos con un café en la mano.' },
];

/** El móvil en la mañana de la boda. Primero contestas tú; luego, alguien por ti. */
export default function ElMovilDeLaNovia({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'movil_novia');
  const [modo, setModo] = useState<'yo' | 'ella'>('yo');
  const [n, setN] = useState(0); // mensajes contestados
  const [empezado, setEmpezado] = useState(false);
  const hilo = useRef<HTMLUListElement>(null);
  const reloj = useRef<number>();
  const fin = n >= LLEGAN.length;
  const perdidos = modo === 'yo' ? LLEGAN.slice(0, n).reduce((s, m) => s + m.min, 0) : 0;
  const hora = new Date(2027, 5, 12, 11, 40 + (modo === 'yo' ? perdidos : n)).toTimeString().slice(0, 5);
  const vibra = () => { sonar('/sounds/guias/movil-vibra.mp3', { volumen: 0.8 }); };
  const contestar = () => { setN(n + 1); if (n + 1 < LLEGAN.length) vibra(); };
  const empezar = (m: 'yo' | 'ella') => { window.clearInterval(reloj.current); setModo(m); setN(0); setEmpezado(true); vibra(); };

  useEffect(() => {
    if (modo !== 'ella' || !empezado) return;
    reloj.current = window.setInterval(() => setN(x => Math.min(LLEGAN.length, x + 1)), 900);
    return () => window.clearInterval(reloj.current);
  }, [modo, empezado]);
  useEffect(() => { if (fin) window.clearInterval(reloj.current); hilo.current?.scrollTo({ top: hilo.current.scrollHeight, behavior: 'smooth' }); }, [n, fin, empezado]);

  const visibles = empezado ? LLEGAN.slice(0, Math.min(LLEGAN.length, n + 1)) : [];
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#155E63', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 lg:py-14 lg:grid grid-cols-[1fr_24rem] gap-20 items-center">
        <div>
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Te están maquillando y vibra el móvil</h2>
          <p className="text-lg mt-3 mb-5 lg:mb-8 max-w-xl">Es la mañana de tu boda. Contesta tú los mensajes. Luego deja que lo haga otra persona.</p>
          <p className="hidden lg:block text-3xl font-black leading-snug min-h-[9rem] max-w-xl" style={{ color: '#FFD84D' }} aria-live="polite">{fin ? (modo === 'yo' ? `${perdidos} minutos contestando. La maquilladora sigue con el pincel en la mano.` : 'Seis problemas menos y no te has enterado de ninguno. Eso es lo que se paga.') : perdidos ? `Llevas ${perdidos} minutos.` : ''}</p>
          {empezado && <div className="hidden lg:flex flex-wrap gap-3">{fin && modo === 'yo' && <button type="button" onClick={() => empezar('ella')} className="px-7 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Que conteste Ana</button>}{fin && <button type="button" onClick={() => empezar('yo')} className="px-4 py-4 text-lg font-bold underline underline-offset-4">Otra vez, yo</button>}</div>}
        </div>
        <div className="mx-auto w-full max-w-[22rem] rounded-[2.2rem] p-2.5" style={{ background: '#0B3338', boxShadow: '0 18px 40px rgba(0,0,0,.35)' }}>
          <div className="relative rounded-[1.7rem] overflow-hidden h-[25rem] sm:h-[31rem] flex flex-col" style={{ background: '#F3EFE6', color: '#161412' }}>
            <p className="flex justify-between px-5 pt-3 pb-2 text-sm font-black tabular-nums"><span>{hora}</span><span>Sábado, 12 de junio</span></p>
            {!empezado && (
              <button type="button" onClick={() => empezar('yo')} className="relative flex-1 grid items-end text-left">
                <img src="/images/blog/guias/planner-2.jpg" alt="Una novia sonríe con su ramo" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '55% 50%' }} />
                <span className="relative m-4 px-5 py-4 text-xl font-black rounded-2xl" style={{ background: '#FFD84D' }}>Desbloquear el móvil</span>
              </button>)}
            {empezado && <>
              <ul ref={hilo} className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">{visibles.map((m, k) => (
                <li key={m.de}>
                  <p className="w-fit max-w-[86%] rounded-2xl rounded-tl-sm px-3.5 py-2 text-base leading-snug motion-safe:animate-[fade-in_.25s_ease-out]" style={{ background: '#fff' }}><strong className="block text-sm" style={{ color: '#155E63' }}>{m.de}</strong>{m.dice}</p>
                  {k < n && <p className="w-fit max-w-[86%] ml-auto mt-1.5 rounded-2xl rounded-br-sm px-3.5 py-2 text-base leading-snug" style={{ background: modo === 'yo' ? '#FBCFE8' : '#BFE8D4' }}>{modo === 'ella' && <strong className="block text-sm">Ana</strong>}{modo === 'yo' ? m.yo : m.ella}{modo === 'yo' && <span className="block text-xs mt-0.5">{m.min} minutos</span>}</p>}
                </li>))}</ul>
              {modo === 'yo' && !fin && <button type="button" onClick={contestar} className="m-3 py-3.5 text-lg font-black rounded-xl" style={{ background: '#155E63', color: '#fff' }}>Contestar a {LLEGAN[n].de}</button>}
              {modo === 'ella' && !fin && <p className="m-3 py-3.5 text-center text-lg font-bold">Ana está contestando</p>}
              {fin && <p className="m-3 py-3 text-center text-base font-bold">No hay mensajes nuevos</p>}
            </>}
          </div>
        </div>
        <div className="lg:hidden mt-5 min-h-[8.5rem]" aria-hidden={!fin}>
          {fin && <><p className="text-xl font-black leading-snug" style={{ color: '#FFD84D' }}>{modo === 'yo' ? `${perdidos} minutos contestando. La maquilladora sigue con el pincel en la mano.` : 'Seis problemas menos y no te has enterado de ninguno. Eso es lo que se paga.'}</p>
            <button type="button" onClick={() => empezar(modo === 'yo' ? 'ella' : 'yo')} className="mt-4 px-7 py-3.5 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{modo === 'yo' ? 'Que conteste Ana' : 'Otra vez, yo'}</button></>}
        </div>
        <p className="text-xs mt-6 lg:col-span-2">Conversación inventada y minutos a ojo. Vibración grabada por <a className="underline" href="https://freesound.org/s/242173/" target="_blank" rel="noopener noreferrer">HarryPeeks</a> (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/smiling-bride-on-wedding-day" target="_blank" rel="noopener noreferrer">Burst</a>, licencia libre.</p>
      </div>
    </section>
  );
}
