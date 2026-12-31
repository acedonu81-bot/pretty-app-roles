import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

type Zona = 'Ojos' | 'Labios' | 'Piel';
const LLENO: Record<Zona, number> = { Ojos: 100, Labios: 100, Piel: 100 };
const COSAS: { que: string; quita: Record<Zona, number>; pasa: string }[] = [
  { que: 'Llorar', quita: { Ojos: 45, Labios: 0, Piel: 15 }, pasa: 'Ha leído el padre. Con máscara resistente al agua se salva; sin ella, dos rayas hasta la barbilla.' },
  { que: 'Dar besos', quita: { Ojos: 0, Labios: 30, Piel: 20 }, pasa: 'Ochenta invitados, dos besos cada uno. La mejilla derecha ya es de otra persona.' },
  { que: 'Cenar', quita: { Ojos: 0, Labios: 55, Piel: 5 }, pasa: 'El solomillo se ha llevado el pintalabios. Pasa siempre, también con los de dieciséis horas.' },
  { que: 'Bailar', quita: { Ojos: 20, Labios: 10, Piel: 45 }, pasa: 'Brillos en la frente y la nariz. En la foto con flash se nota más que en el espejo.' },
];

/** Lo que pasa en una boda se come el maquillaje por zonas: hasta que llamas a que te retoquen. */
export default function CuantoAguanta({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'cuanto_aguanta');
  const [queda, setQueda] = useState(LLENO);
  const [dice, setDice] = useState('Son las doce. Acaban de terminar contigo y estás perfecta. Queda todo el día.');
  const [retoques, setRetoques] = useState(0);
  const haz = (i: number) => {
    const c = COSAS[i];
    setQueda(q => ({ Ojos: Math.max(0, q.Ojos - c.quita.Ojos), Labios: Math.max(0, q.Labios - c.quita.Labios), Piel: Math.max(0, q.Piel - c.quita.Piel) }));
    setDice(c.pasa);
  };
  const retoca = () => { sonar('/sounds/guias/brocha.mp3'); setQueda(LLENO); setRetoques(r => r + 1); setDice(retoques === 0 ? 'Cinco minutos en el baño y como nueva. Pregunta antes de contratar si se queda para esto.' : 'Otra vez perfecta. Si no se queda nadie, que te deje el pintalabios y unos papeles para los brillos.'); };
  return (
    <MarcoPieza zona={zona} color="#9F1239" foto="maqui-3" alt="Polvos, base y brochas de maquillaje con restos de color sobre papel" titulo="¿Cuánto aguanta?" derecha
      creditos={<>Los porcentajes son nuestros, para que se vea; en tu piel será otra cosa. Brocha sobre la piel grabada por tea333 en Freesound (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/makeup-powder-foundation-brushes" target="_blank" rel="noopener noreferrer">Burst</a>.</>}>
      <div className="mt-5 grid gap-3">{(Object.keys(LLENO) as Zona[]).map(z => (
        <div key={z} className="grid grid-cols-[4.5rem_1fr] items-center gap-3"><span className="text-lg font-black">{z}</span>
          <span role="img" aria-label={`${z}: queda el ${queda[z]} %`} className="block h-6" style={{ background: 'rgba(255,255,255,.2)' }}><span className="block h-full transition-[width] duration-500" style={{ width: `${queda[z]}%`, background: queda[z] < 40 ? '#FDA4AF' : '#FFD84D' }} /></span></div>))}</div>
      <p className="text-lg sm:text-2xl leading-snug mt-5 min-h-[7rem] sm:min-h-[8rem]" aria-live="polite">{dice}</p>
      <div className="flex flex-wrap gap-2 sm:gap-3 mt-2">
        {COSAS.map((c, i) => <button key={c.que} type="button" onClick={() => haz(i)} className="px-4 sm:px-5 py-3 text-base sm:text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{c.que}</button>)}
        <button type="button" onClick={retoca} className="px-4 sm:px-5 py-3 text-base sm:text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Retocar</button>
      </div>
    </MarcoPieza>
  );
}
