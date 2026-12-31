import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const COPAS = [
  ...Array.from({ length: 8 }, (_, i) => ({ a: (i * Math.PI) / 4, r: 0.76 })),
  ...Array.from({ length: 4 }, (_, i) => ({ a: (i * Math.PI) / 2 + Math.PI / 8, r: 0.4 })),
].map(({ a, r }) => ({ x: Math.cos(a) * r, y: Math.sin(a) * r }));
const TODAS = COPAS.map((_, i) => i);
const LIMITE = 1.45;
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

const Copa = () => (
  <svg viewBox="0 0 40 90" className="w-full h-full" aria-hidden>
    <ellipse cx="20" cy="85" rx="12" ry="3.4" fill="#F8FAFC" stroke="#94A3B8" />
    <path d="M20 84V55" stroke="#F1F5F9" strokeWidth="2.6" /><path d="M21 84V55" stroke="#94A3B8" strokeWidth=".8" />
    <path d="M9 4C8 30 11 50 20 56C29 50 32 30 31 4Z" fill="rgba(255,255,255,.55)" stroke="#94A3B8" />
    <path d="M9.4 17C10 36 13 49 20 54C27 49 30 36 30.6 17Z" fill="#E9B949" /><ellipse cx="20" cy="17" rx="10.6" ry="2.6" fill="#FDE9A9" />
    <g fill="#FFF7D6"><circle cx="17" cy="42" r="1.2" /><circle cx="22" cy="34" r="1.3" /><circle cx="18" cy="26" r="1.1" /><circle cx="24" cy="24" r=".9" /></g>
    <path d="M12.5 8C12 24 13 36 16 45" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".8" />
  </svg>
);

/** Doce copas en una bandeja. Si las repartes todas del mismo lado, se cae. */
export default function LaBandeja({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'bandeja');
  const [quedan, setQuedan] = useState(TODAS);
  const [caida, setCaida] = useState(false);
  const [veces, setVeces] = useState(0);
  const peso = (xs: number[]) => xs.reduce((p, i) => ({ x: p.x + COPAS[i].x, y: p.y + COPAS[i].y }), { x: 0, y: 0 });
  const p = peso(quedan);
  const lado = Math.hypot(p.x, p.y) / LIMITE;
  const servidas = 12 - quedan.length;
  const coge = (i: number) => {
    const resto = quedan.filter(c => c !== i), q = peso(resto);
    setQuedan(resto);
    if (Math.hypot(q.x, q.y) > LIMITE) { setCaida(true); setVeces(v => v + 1); sonar('/sounds/guias/copas-rotas.mp3'); }
    else sonar(resto.length ? '/sounds/guias/copa-tintin.mp3' : '/sounds/guias/copas-brindis.mp3');
  };
  const otra = () => { setQuedan(TODAS); setCaida(false); };
  // Si pesa más la parte de delante, la bandeja se ve más abierta; si pesa la de atrás, más de canto.
  const alto = 150 + (p.y / LIMITE) * 44;
  const [cabeza, dice] = caida
    ? ['Al suelo', `Has servido ${servidas} y se te han ido ${quedan.length}. Todas las que quedaban estaban al mismo lado.`]
    : !quedan.length ? ['Las doce, y en pie', veces ? 'Ya lo tienes. En una boda de verdad lo haces andando y con gente que te habla.' : 'A la primera. Has ido quitando de lados opuestos, que es justo lo que se enseña el primer día.']
      : lado > 0.7 ? ['Se te va', 'La siguiente cógela del lado que más pesa, el que está más bajo.']
        : servidas ? [`${servidas} servidas`, 'Va recta. Sigue compensando.'] : ['Bandeja llena', 'Toca una copa para dársela a alguien.'];
  return (
    <MarcoPieza zona={zona} color="#9F1239" foto="camtra-2" alt="Copas de cava vacías en una bandeja, junto a dos botellas" pos="60% 50%" titulo="Reparte doce copas sin que se caiga" derecha
      creditos={<>Los sonidos son grabados: cristales de {enlace('https://freesound.org/people/mrspivey/sounds/805170/', 'mrspivey')} y brindis de {enlace('https://freesound.org/people/elricadavis/sounds/764600/', 'elricadavis')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/champagne-glasses-on-a-tray-and-bottles-26904273/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Es lo primero que aprende un camarero. Toca las copas de una en una.</p>
      <div className="self-center relative w-[21rem] h-[17rem] mt-2 mb-4 touch-manipulation">
        <div className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: `translateY(${caida ? 40 : 0}px) rotate(${(p.x / LIMITE) * (caida ? 38 : 13)}deg)`, transformOrigin: '50% 62%' }}>
          <span aria-hidden className="absolute left-1/2 rounded-[50%] transition-all duration-500" style={{ width: 336, height: alto + 20, marginLeft: -168, top: 170 - alto / 2 + 6, background: '#64748B' }} />
          <span aria-hidden className="absolute left-1/2 rounded-[50%] transition-all duration-500" style={{ width: 336, height: alto + 18, marginLeft: -168, top: 170 - alto / 2 - 9, background: 'linear-gradient(120deg,#F8FAFC,#CBD5E1 45%,#F1F5F9 60%,#94A3B8)', boxShadow: 'inset 0 0 0 7px #E2E8F0, 0 26px 30px rgba(0,0,0,.35)' }} />
          {COPAS.map((c, i) => {
            const esta = quedan.includes(i), y = 170 + (c.y * alto) / 2;
            return (
              <button key={i} type="button" disabled={!esta || caida} onClick={() => coge(i)} aria-label={`Servir la copa ${i + 1}`}
                className="absolute w-10 h-[5.6rem] -ml-5 transition-all duration-500"
                style={{ left: `calc(50% + ${c.x * 150}px)`, top: y - 84, zIndex: Math.round(y), opacity: esta && !caida ? 1 : 0, pointerEvents: esta && !caida ? 'auto' : 'none', transform: caida ? `translate(${p.x * 70}px, 130px) rotate(${(i % 2 ? 1 : -1) * (60 + i * 9)}deg)` : esta ? undefined : 'translateY(-46px)' }}>
                <Copa />
              </button>);
          })}
        </div>
      </div>
      <div aria-live="polite" className="min-h-[7rem]">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{cabeza}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice}</p>
      </div>
      <button type="button" onClick={otra} disabled={!servidas} className="self-start px-6 py-3 text-lg font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}>{caida ? 'Barrer y otra vez' : 'Llenar la bandeja'}</button>
    </MarcoPieza>
  );
}
