import { useState } from 'react';
import { useSonidos } from './useSonidos';

const DIAS = [
  { d: 'Lunes', que: 'Rodaje o sesión de fotos', como: 'Necesitan la sala vacía y luz. Vienen de día y no molestan a nadie.' },
  { d: 'Martes', que: 'Presentación de una empresa', como: 'Cincuenta personas de siete a nueve, con una copa. Pide proyector y factura.' },
  { d: 'Miércoles', que: 'Cata, taller o clase de baile', como: 'Quien da la clase trae a su gente. Tú pones el sitio y la barra.' },
  { d: 'Jueves', que: 'Cena de empresa', como: 'El clásico para cenar con compañeros, sobre todo antes de Navidad.' },
  { d: 'Viernes', que: 'Cumpleaños de cuarenta', como: 'Reserva una zona y deja el resto abierto al público. Se mezclan bien.' },
  { d: 'Sábado', que: 'Despedida o fiesta privada', como: 'Solo si te sale mejor que abrir. Haz la cuenta con la caja de un sábado normal.' },
  { d: 'Domingo', que: 'Bautizo o comunión', como: 'De una a siete. Con niños, menú y la música bajita.' },
];

/** La misma semana: vacía y llena. Con cada día que se ocupa, la foto y el sonido real de un comedor suben. */
export default function LlenaLaSemana({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'llena_la_semana');
  const [llenos, setLlenos] = useState<number[]>([]);
  const [ultimo, setUltimo] = useState<number | null>(null);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const n = llenos.length;
  const tocar = (i: number) => {
    const hay = llenos.includes(i) ? llenos.filter(x => x !== i) : [...llenos, i];
    setLlenos(hay); setUltimo(hay.includes(i) ? i : null);
    if (!hay.length) { callar(); setAudio(null); return; }
    const v = 0.15 + hay.length * 0.12;
    if (audio && !audio.paused) audio.volume = v; else setAudio(sonar('/sounds/guias/comedor-lleno.mp3', { bucle: true, volumen: v }));
  };
  return (
    <section ref={zona} aria-labelledby="pieza" className="relative" style={{ background: '#312E81', color: '#fff' }}>
      <div className="relative h-[24rem] sm:h-[30rem] overflow-hidden">
        <img src="/images/blog/guias/local-2.jpg" alt="Restaurante vacío con las mesas puestas" className="absolute inset-0 w-full h-full object-cover" />
        <img src="/images/blog/guias/local-3.jpg" alt="" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700" style={{ opacity: Math.min(1, n / 5) }} />
        <div className="absolute inset-0 flex items-end" style={{ background: 'linear-gradient(transparent 20%, rgba(30,27,90,.92))' }}>
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-6">
            <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">{n === 0 ? 'Este es tu local un martes' : n < 7 ? `${n} de 7 días con gente` : 'No te queda ni un hueco'}</h2>
            <p className="text-lg sm:text-xl mt-2 min-h-[5.5rem] sm:min-h-[3.5rem] max-w-2xl" aria-live="polite">{ultimo === null ? 'Toca los días que se te quedan vacíos y mira con qué se llenan.' : <><strong style={{ color: '#FFD84D' }}>{DIAS[ultimo].que}.</strong> {DIAS[ultimo].como}</>}</p>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto grid grid-cols-7">{DIAS.map((x, i) => {
        const on = llenos.includes(i);
        return <button key={x.d} type="button" aria-pressed={on} aria-label={x.d} onClick={() => tocar(i)} className="h-20 sm:h-28 text-base sm:text-xl font-black" style={{ background: on ? '#FFD84D' : i % 2 ? '#3730A3' : '#4338CA', color: on ? '#161412' : '#fff' }}><span className="sm:hidden">{x.d.slice(0, 1) === 'M' && i === 2 ? 'X' : x.d.slice(0, 1)}</span><span className="hidden sm:inline">{x.d}</span></button>;
      })}</div>
      <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-xs">Sonido de un comedor real, La Pepica, en Valencia, grabado por <a className="underline" href="https://freesound.org/people/fadyhaddad/sounds/540807/" target="_blank" rel="noopener noreferrer">fadyhaddad</a> (CC0). Fotos de <a className="underline" href="https://burst.shopify.com/photos/cozy-empty-restaurant" target="_blank" rel="noopener noreferrer">Burst</a>: son dos sitios distintos.</p>
    </section>
  );
}
