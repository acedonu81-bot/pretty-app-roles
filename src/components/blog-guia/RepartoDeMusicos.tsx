import { useState } from 'react';
import { EN_VIVO_NUM } from '@/data/preciosDjFuentes';
import { TARIFAS, euros } from '@/data/tarifasDj';
import { useMezcla } from './useMezcla';

type Rato = 'ceremonia' | 'coctel' | 'baile';
type Quien = 'solista' | 'trio' | 'banda' | 'dj';
const RATOS: { id: Rato; nombre: string }[] = [{ id: 'ceremonia', nombre: 'Ceremonia' }, { id: 'coctel', nombre: 'Cóctel' }, { id: 'baile', nombre: 'Baile' }];
const QUIENES: Record<Quien, { nombre: string; foto: string; alt: string; son: string; precio: readonly [number, number] }> = {
  solista: { nombre: 'Una guitarra', foto: 'grupo-2', alt: 'Una persona toca la guitarra española', son: 'vivo-guitarra', precio: EN_VIVO_NUM.solista },
  trio: { nombre: 'Un trío', foto: 'vivo-trio', alt: 'Un saxofonista y un trompetista tocan jazz', son: 'vivo-trio', precio: EN_VIVO_NUM.trio },
  banda: { nombre: 'Una banda', foto: 'vivo-banda', alt: 'Una banda toca de noche al aire libre', son: 'vivo-banda', precio: EN_VIVO_NUM.banda },
  dj: { nombre: 'Un DJ', foto: 'vivo-dj', alt: 'Un DJ con cascos en su mesa', son: 'vivo-dj', precio: [6 * TARIFAS.p25, 6 * TARIFAS.p75] },
};
const PASA: Record<Rato, Record<Quien, string>> = {
  ceremonia: {
    solista: 'Cabe en un rincón y no tapa los votos. Aquí poco es mucho.',
    trio: 'Bonito, pero son tres personas para veinte minutos. Que se queden también al cóctel.',
    banda: 'Una batería en una capilla. Tu abuela se acordará, y no para bien.',
    dj: 'Vale si queréis la canción original. Que traiga un altavoz pequeño y se deje las luces en la furgoneta.',
  },
  coctel: {
    solista: 'Con cuarenta personas, perfecto. Con ciento cincuenta hablando, cuesta oírla.',
    trio: 'Este es su sitio. Suena lleno y se puede hablar al lado.',
    banda: 'Demasiado. La gente quiere contarse cosas y acaba gritando.',
    dj: 'Correcto. Nadie lo va a comentar, y tampoco pasa nada.',
  },
  baile: {
    solista: 'Con una guitarra se canta, no se baila. Ten un plan para la una de la mañana.',
    trio: 'Media hora de swing, sí. Cuatro horas, no.',
    banda: 'Lo mejor de la noche mientras dura. Luego descansan, y alguien tiene que seguir.',
    dj: 'Aguanta hasta que cierren. Pone lo de tus primos y también lo de tu madre.',
  },
};

/** Repartes músicos por los tres ratos de la boda, los oyes y ves lo que suma. Quien repite se paga una vez. */
export default function RepartoDeMusicos({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena } = useMezcla(articulo, 'reparto_musicos');
  const [rato, setRato] = useState<Rato>('ceremonia');
  const [plan, setPlan] = useState<Partial<Record<Rato, Quien>>>({});
  const puesto = plan[rato];
  const oir = (q: Quien) => void poner([{ id: q, src: `/sounds/guias/${QUIENES[q].son}.mp3`, volumen: rato === 'baile' ? 1 : 0.6 }]);
  const elegir = (q: Quien) => {
    if (puesto === q) { setPlan({ ...plan, [rato]: undefined }); callar(); return; }
    setPlan({ ...plan, [rato]: q }); oir(q);
  };
  const irA = (r: Rato) => { setRato(r); callar(); };
  const contratados = [...new Set(RATOS.map(r => plan[r.id]).filter((q): q is Quien => !!q))];
  const suma = contratados.reduce(([a, b], q) => [a + QUIENES[q].precio[0], b + QUIENES[q].precio[1]], [0, 0]);
  const repite = RATOS.filter(r => plan[r.id]).length > contratados.length;
  const enFoto = QUIENES[puesto ?? 'solista'];
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#7C2D12', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[40rem]">
        <div className="relative h-44 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#431407' }}>
          <img src={`/images/blog/guias/${enFoto.foto}.jpg`} alt={enFoto.alt} className="absolute inset-0 w-full h-full object-cover motion-safe:transition-[filter] duration-500" style={{ filter: puesto ? 'none' : 'brightness(.35)' }} />
          <p className="absolute left-0 bottom-0 px-4 py-2 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{puesto ? QUIENES[puesto].nombre : 'Nadie todavía'}</p>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Reparte a los músicos</h2>
          <div className="flex mt-4" role="group" aria-label="Rato de la boda">{RATOS.map(r => (
            <button key={r.id} type="button" aria-pressed={rato === r.id} onClick={() => irA(r.id)} className="flex-1 py-3 text-base sm:text-lg font-black" style={{ background: rato === r.id ? '#FFD84D' : 'rgba(255,255,255,.14)', color: rato === r.id ? '#161412' : '#fff' }}>{r.nombre}</button>))}</div>
          <div className="grid grid-cols-2 gap-2 mt-3">{(Object.keys(QUIENES) as Quien[]).map(q => (
            <button key={q} type="button" aria-pressed={puesto === q} onClick={() => elegir(q)} className="py-3 text-lg font-black" style={{ border: '3px solid #fff', background: puesto === q ? '#fff' : 'transparent', color: puesto === q ? '#161412' : '#fff' }}>{QUIENES[q].nombre}</button>))}</div>
          <p className="text-lg sm:text-2xl font-black leading-snug mt-4 min-h-[5rem] sm:min-h-[6rem]" style={{ color: '#FFD84D' }} aria-live="polite">{puesto ? PASA[rato][puesto] : 'Elige quién toca en este rato y óyelo.'}</p>
          <dl className="pt-3" style={{ borderTop: '3px solid rgba(255,255,255,.35)' }}>{RATOS.map(r => (
            <div key={r.id} className="flex justify-between text-base sm:text-lg py-0.5"><dt>{r.nombre}</dt><dd className="font-black">{plan[r.id] ? QUIENES[plan[r.id]!].nombre : 'nadie'}</dd></div>))}
            <div className="flex justify-between items-baseline mt-2"><dt className="text-lg font-black">Os costaría</dt><dd className="text-2xl sm:text-4xl font-black tabular-nums" style={{ color: '#FFD84D' }}>{suma[1] ? `${euros(suma[0])}-${euros(suma[1])} €` : '0 €'}</dd></div>
          </dl>
          <p className="text-base mt-1 min-h-[1.5rem]">{repite ? 'Quien repite está contado una vez. Pregunta cuánto suma quedarse más rato.' : ''}</p>
          {suena && <div><button type="button" onClick={callar} className="mt-2 px-6 py-3 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>Silencio</button></div>}
          <p className="text-xs leading-relaxed mt-5">Precios de la <a className="underline" href="https://www.musiqua.es/blog/cuanto-cuesta-dj-grupo-musica" target="_blank" rel="noopener noreferrer">guía de Musiqua</a>. El DJ, por seis horas, con la tarifa que publican {TARIFAS.djs} DJs en XPEAK. Sonidos de Freesound (CC0): <a className="underline" href="https://freesound.org/s/627168/" target="_blank" rel="noopener noreferrer">guitarra</a>, <a className="underline" href="https://freesound.org/s/261100/" target="_blank" rel="noopener noreferrer">jazz</a>, <a className="underline" href="https://freesound.org/s/678218/" target="_blank" rel="noopener noreferrer">banda</a> y <a className="underline" href="https://freesound.org/s/528567/" target="_blank" rel="noopener noreferrer">DJ</a>. Fotos: Burst, <a className="underline" href="https://commons.wikimedia.org/wiki/File:BRUCE_HARRIS_Quartet.jpg" target="_blank" rel="noopener noreferrer">Jimmy Baikovicius</a> (<a className="underline" href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0</a>) y <a className="underline" href="https://commons.wikimedia.org/wiki/File:20160806200535_-_Grove_Hill%27s_band_night_(28197130663).jpg" target="_blank" rel="noopener noreferrer">Felix Dance</a> (<a className="underline" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>).</p>
        </div>
      </div>
    </section>
  );
}
