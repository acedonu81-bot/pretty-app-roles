import { useState } from 'react';
import { Check, MoveVertical, X } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Alto de la escena en metros; el suelo está abajo del todo. */
const ESCENA = 5.2, GIGANTE = 3.8;
const COSAS: [string, number][] = [['Altavoz en su trípode', 2.2], ['Torre de luces', 3], ['Gigante con su porteador', GIGANTE]];
const m = (n: number) => `${n.toFixed(2).replace('.', ',')} m`;

/** Un gigante de San Fermín debajo de un techo que sube y baja: lo que no mide nadie hasta el día de la boda. */
export default function CabeElGigante({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'cabe_gigante');
  const [techo, setTecho] = useState(2.6);
  const cabe = techo >= GIGANTE;
  const mueve = (v: number) => {
    medir();
    if (v < GIGANTE && cabe) sonar('/sounds/guias/vara-olivo.mp3');
    if (v >= GIGANTE && !cabe) sonar('/sounds/guias/aplauso-corto.mp3');
    setTecho(v);
  };
  const pone = techo < 2.5 ? ['Ni el salón de casa', 'Con este techo el DJ apoya los altavoces en una mesa y nadie lanza el ramo.']
    : techo < 3 ? ['Techo de restaurante', 'Caben los altavoces y poco más. Las luces, desde el suelo hacia arriba.']
      : !cabe ? ['Se deja la corona', `Las luces entran. Al rey le faltan ${Math.round((GIGANTE - techo) * 100)} centímetros.`]
        : ['Pasa Su Majestad', 'Y si gira, mejor con un palmo de sobra: mira también la puerta y las lámparas.'];
  return (
    <MarcoLibre zona={zona} color="#991B1B" titulo="¿Cabe el gigante?" estrecha
      figura={
        <div className="relative w-full overflow-hidden h-[32rem] sm:h-[40rem] lg:h-[46rem]" style={{ background: 'url(/images/blog/guias/djpam-pared.jpg) center bottom / auto 62%' }}>
          <img src="/images/blog/guias/djpam-rey.webp" alt="Rey europeo de los gigantes de Pamplona, con corona, barba y manto azul" width={560} height={1314} className="absolute bottom-0 left-1/2 w-auto max-w-none" style={{ height: `${GIGANTE / ESCENA * 100}%`, transform: 'translateX(-50%)' }} />
          <div className="absolute inset-x-0 top-0" style={{ height: `${(1 - techo / ESCENA) * 100}%`, background: 'url(/images/blog/guias/djpam-techo.jpg) center bottom / 340px', borderBottom: '10px solid #5B3410', boxShadow: '0 10px 18px rgba(0,0,0,.45)' }}>
            <span className="absolute left-2 bottom-2 px-2 py-0.5 text-xl sm:text-3xl font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{m(techo)}</span>
          </div>
        </div>}
      creditos={<>Rey europeo de la comparsa de Pamplona, foto de {enlace('https://commons.wikimedia.org/wiki/File:14_de_julio_día_de_despedidas_(28903274267).jpg', 'San Fermin Pamplona Navarra')} (CC0), recortada. Altura en baile, {enlace('https://es.wikipedia.org/wiki/Comparsa_de_gigantes_y_cabezudos_de_Pamplona', 'Wikipedia')}. Golpe de {enlace('https://freesound.org/people/Imp_sounds/sounds/840568/', 'Imp_sounds')} y aplauso de {enlace('https://freesound.org/people/Sclolex/sounds/261617/', 'Sclolex')} (CC0). Las del altavoz y la torre son orientativas. Pared y techo: Pexels ({enlace('https://www.pexels.com/photo/brown-wall-stone-266643/', '1')}, {enlace('https://www.pexels.com/photo/brown-wood-planks-479455/', '2')}).</>}>
      <p className="text-base sm:text-xl leading-snug mt-3">Sube y baja el techo del salón.</p>
      <label htmlFor="techo" className="flex items-center gap-2 mt-4 text-base font-black"><MoveVertical aria-hidden /> Alto del techo</label>
      <input id="techo" type="range" min={2.2} max={5} step={.05} value={techo} onChange={e => mueve(+e.target.value)} aria-valuetext={`${m(techo)}, ${pone[0]}`} className="w-full h-10 mt-1 accent-[#FFD84D]" />
      <ul className="mt-3 space-y-2">
        {COSAS.map(([que, alto]) => { const ok = techo >= alto; return (
          <li key={que} className="flex items-start gap-2 text-base sm:text-xl font-bold leading-tight" style={{ opacity: ok ? 1 : .75 }}>
            {ok ? <Check aria-hidden className="shrink-0" style={{ color: '#FFD84D' }} /> : <X aria-hidden className="shrink-0" />}<span>{que}, {m(alto)}<span className="sr-only">{ok ? ': cabe' : ': no cabe'}</span></span>
          </li>); })}
      </ul>
      <div aria-live="polite" className="min-h-[10rem] sm:min-h-[8rem] mt-5">
        <p className="text-xl sm:text-3xl font-black leading-tight" style={{ color: '#FFD84D' }}>{pone[0]}</p>
        <p className="text-base sm:text-lg leading-snug font-bold mt-1">{pone[1]}</p>
      </div>
    </MarcoLibre>
  );
}
