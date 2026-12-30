import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { logEvent } from '@/lib/track';

const hh = (min: number) => { const t = ((min % 1440) + 1440) % 1440; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const T = { novia: 90, otra: 40, montar: 20, repaso: 15, vestir: 45, margen: 30 };

/** Cuenta atrás de la mañana de la boda: de la ceremonia hacia atrás. Los minutos son de partida y se dice. */
export default function LaMananaDeLaBoda({ articulo }: { articulo: string }) {
  const [cer, setCer] = useState(12 * 60 + 30);
  const [otras, setOtras] = useState(3);
  const [viaje, setViaje] = useState(20);
  const [manos, setManos] = useState(1);
  const medir = () => void logEvent('cta_click', articulo, 'blog_manana_boda usa');

  const salir = cer - viaje - 10;
  const lista = salir - T.margen;
  const vestir = lista - T.vestir;
  const repaso = vestir - T.repaso;
  // Con dos personas, una peina a la novia mientras la otra va con las demás.
  const peinar = manos === 1 ? T.novia + otras * T.otra : Math.max(T.novia, otras * T.otra);
  const empieza = repaso - peinar;
  const filas = [
    { h: empieza - T.montar, que: 'Llegas y montas', nota: 'Busca la ventana y un enchufe que no sea el de la cafetera.' },
    { h: empieza, que: manos === 1 ? (otras ? 'Las invitadas primero' : 'La novia') : 'Una con la novia, otra con las demás', nota: manos === 1 && otras ? `${otras} ${otras === 1 ? 'persona' : 'personas'}, ${T.otra} minutos cada una. La madre, la primera: siempre tiene cosas que hacer.` : 'Que nadie entre a opinar hasta el final.' },
    ...(manos === 1 && otras ? [{ h: empieza + otras * T.otra, que: 'La novia', nota: 'La última, para que llegue a la foto recién peinada.' }] : []),
    { h: repaso, que: 'Repaso y velo', nota: 'Laca, horquillas de repuesto a la madrina y foto para tu perfil, si te dejan.' },
    { h: vestir, que: 'Se viste', nota: 'Quédate cerca. El vestido entra por la cabeza más veces de las que crees.' },
    { h: salir, que: 'Salen de casa', nota: `Media hora de margen gastada o sin gastar. Y ${viaje} minutos de camino.` },
    { h: cer, que: 'Ceremonia', nota: 'Tú ya estás desayunando.' },
  ];
  const mas = (v: number, f: (n: number) => void, paso: number, min: number, max: number, nombre: string, ver: string) => (
    <div className="flex items-center justify-between gap-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,.45)' }}>
      <span className="text-lg font-bold">{nombre}</span>
      <span className="flex items-center gap-3"><button type="button" aria-label={`Menos: ${nombre}`} disabled={v <= min} onClick={() => { medir(); f(v - paso); }} className="w-11 h-11 grid place-items-center disabled:opacity-40" style={{ background: '#fff', color: '#7E3F6B' }}><Minus size={20} /></button>
        <span className="w-20 text-center text-2xl font-black tabular-nums" aria-live="polite">{ver}</span>
        <button type="button" aria-label={`Más: ${nombre}`} disabled={v >= max} onClick={() => { medir(); f(v + paso); }} className="w-11 h-11 grid place-items-center disabled:opacity-40" style={{ background: '#fff', color: '#7E3F6B' }}><Plus size={20} /></button></span>
    </div>);
  const pronto = empieza - T.montar < 7 * 60;
  return (
    <section aria-labelledby="pieza" className="grid lg:grid-cols-[1fr_1.1fr]" style={{ background: '#7E3F6B', color: '#fff' }}>
      <div className="px-4 sm:px-10 py-10 lg:py-14 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">¿A qué hora te suena el despertador?</h2>
        <p className="text-lg mt-3 mb-6">La boda se cuenta hacia atrás. Pon los datos y sale la mañana entera.</p>
        {mas(cer, setCer, 30, 11 * 60, 20 * 60, 'Ceremonia', hh(cer))}
        {mas(otras, setOtras, 1, 0, 8, 'Además de la novia', String(otras))}
        {mas(viaje, setViaje, 5, 0, 60, 'Camino hasta allí', `${viaje} min`)}
        {mas(manos, setManos, 1, 1, 2, 'Peluqueras', String(manos))}
        <p className="text-lg mt-6" aria-live="polite">Llamas a la puerta a las</p>
        <p className="text-7xl sm:text-8xl font-black leading-none tabular-nums" style={{ color: '#FFD84D' }}>{hh(empieza - T.montar)}</p>
        <p className="text-lg font-bold mt-3 min-h-[3.5rem]">{pronto ? 'Demasiado pronto. Lleva a una compañera o peina a alguna la tarde anterior.' : 'Se puede. Ni un encargo más esa mañana.'}</p>
      </div>
      <ol className="px-4 sm:px-10 py-8 lg:py-14" style={{ background: '#FDF2F8', color: '#161412' }}>{filas.map(f => (
        <li key={f.que} className="grid grid-cols-[4.5rem_1fr] sm:grid-cols-[6rem_1fr] gap-3 pb-6 relative">
          <span className="text-2xl sm:text-3xl font-black tabular-nums" style={{ color: '#9D3C7B' }}>{hh(f.h)}</span>
          <span><span className="block text-xl font-black">{f.que}</span><span className="block text-base" style={{ color: '#44303D' }}>{f.nota}</span></span>
        </li>))}
        <li className="text-sm" style={{ color: '#57404F' }}>Contamos {T.novia} minutos para la novia, {T.otra} por persona, {T.vestir} para vestirse y media hora de margen. Son nuestros números de partida: cámbialos por los tuyos.</li>
      </ol>
    </section>
  );
}
