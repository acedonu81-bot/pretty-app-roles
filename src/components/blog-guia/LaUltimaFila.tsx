import { useState } from 'react';
import { useMezcla, type Pista } from './useMezcla';

type Sitio = 'iglesia' | 'jardin' | 'coctel';
const SITIOS: { id: Sitio; nombre: string }[] = [{ id: 'iglesia', nombre: 'Iglesia' }, { id: 'jardin', nombre: 'Jardín' }, { id: 'coctel', nombre: 'Cóctel' }];
const FILAS = 14;
/** Al aire libre el sonido cae con la distancia. En una iglesia, las paredes devuelven parte y al fondo cae mucho menos. */
const llega = (sitio: Sitio, fila: number, altavoz: boolean) => {
  const metros = 3 + (fila - 1) * 1.1, directo = 3 / metros;
  if (sitio === 'iglesia') return Math.min(1, Math.hypot(directo, 0.55));
  return altavoz ? Math.max(directo, 0.72) : directo;
};
const consejo = (sitio: Sitio, fila: number, altavoz: boolean) => {
  if (sitio === 'iglesia') return fila < 6 ? 'Aquí se oye hasta el arco. Y al fondo casi igual: baja a comprobarlo.' : 'Los músicos están lejos y sigues oyendo. La piedra hace de altavoz: aquí no pagues uno.';
  if (altavoz) return sitio === 'jardin' ? 'Un micro pequeño y un altavoz. Tu abuela, en la última fila, también oye la entrada.' : 'Ahora sí. Bajito, pero se distingue la canción entre las conversaciones.';
  if (sitio === 'jardin') return fila < 5 ? 'Delante, perfecto. Pero aquí se sientan los padres. Vete atrás.' : 'Sin paredes, el sonido se va. Desde aquí ves tocar más que oyes.';
  return fila < 4 ? 'Solo te enteras porque los tienes al lado.' : 'Cien personas hablando y cuatro instrumentos sin enchufar. Ganan las cien personas.';
};

/** Un cuarteto real tocando a Haydn. Te sientas en una fila, cambias de sitio y compruebas si hace falta altavoz. */
export default function LaUltimaFila({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'ultima_fila');
  const [sitio, setSitio] = useState<Sitio>('iglesia');
  const [fila, setFila] = useState(1);
  const [altavoz, setAltavoz] = useState(false);

  const mezcla = (s: Sitio, f: number, a: boolean) => ({ seco: s === 'iglesia' ? 0 : llega(s, f, a), eco: s === 'iglesia' ? llega(s, f, a) : 0, gente: s === 'coctel' ? 0.9 : 0 });
  const aplica = (s: Sitio, f: number, a: boolean) => {
    setSitio(s); setFila(f); setAltavoz(a);
    const m = mezcla(s, f, a);
    if (suena) { volumen('seco', m.seco); volumen('eco', m.eco); volumen('gente', m.gente); return; }
  };
  const empezar = () => {
    const m = mezcla(sitio, fila, altavoz);
    const pistas: Pista[] = [{ id: 'seco', src: '/sounds/guias/cuarteto.mp3', volumen: m.seco }, { id: 'eco', src: '/sounds/guias/cuarteto-iglesia.mp3', volumen: m.eco }, { id: 'gente', src: '/sounds/guias/boda-charla.mp3', volumen: m.gente }];
    void poner(pistas);
  };
  const parte = Math.round(llega(sitio, fila, altavoz) * 100);
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#14532D', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[40rem]">
        <div className="relative h-56 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#0F3D21' }}>
          <img src="/images/blog/guias/cuarteto-tocando.jpg" alt="Un cuarteto de cuerda tocando" className="absolute inset-0 w-full h-full object-cover motion-safe:transition-transform duration-500" style={{ transform: `scale(${(2.6 - (fila - 1) * 0.123).toFixed(2)})`, transformOrigin: '32% 82%' }} />
          <p className="absolute left-0 bottom-0 px-4 py-2 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Estás en la fila {fila}</p>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Siéntate en la última fila</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">Es un cuarteto de verdad, sin enchufar. Dale al play y muévete.</p>
          <div className="flex mt-5" role="group" aria-label="Dónde tocan">{SITIOS.map(s => (
            <button key={s.id} type="button" aria-pressed={sitio === s.id} onClick={() => aplica(s.id, fila, s.id === 'iglesia' ? false : altavoz)} className="flex-1 py-3 text-base sm:text-lg font-black" style={{ background: sitio === s.id ? '#FFD84D' : 'rgba(255,255,255,.14)', color: sitio === s.id ? '#161412' : '#fff' }}>{s.nombre}</button>))}</div>
          <label className="block mt-5 text-base font-bold">Fila {fila} de {FILAS}
            <input type="range" min={1} max={FILAS} value={fila} onChange={e => aplica(sitio, Number(e.target.value), altavoz)} className="block w-full h-10 accent-[#FFD84D]" /></label>
          <div className="mt-1 h-4" style={{ background: 'rgba(255,255,255,.2)' }} role="meter" aria-label="Volumen que te llega" aria-valuemin={0} aria-valuemax={100} aria-valuenow={parte}><div className="h-full motion-safe:transition-[width] duration-300" style={{ width: `${parte}%`, background: '#FFD84D' }} /></div>
          <p className="text-lg sm:text-2xl font-black leading-snug mt-4 min-h-[5rem] sm:min-h-[6rem]" style={{ color: '#FFD84D' }} aria-live="polite">{consejo(sitio, fila, altavoz)}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => (suena ? callar() : empezar())} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{suena ? 'Parar' : 'Que toquen'}</button>
            {sitio !== 'iglesia' && <button type="button" aria-pressed={altavoz} onClick={() => aplica(sitio, fila, !altavoz)} className="px-6 py-3.5 text-lg font-black" style={{ border: '3px solid #fff', background: altavoz ? '#FFD84D' : 'transparent', color: altavoz ? '#161412' : '#fff' }}>{altavoz ? 'Quitar el altavoz' : 'Poner un altavoz'}</button>}
          </div>
          <p className="text-xs leading-relaxed mt-6">Suena «La alondra» de Haydn, tocada por el <a className="underline" href="https://commons.wikimedia.org/wiki/File:Haydn_-_String_Quartet,_Op._64_No._5_in_D_major_%27The_Lark%27_-_III._Menuet._Allegretto_(Musopen_String_Quartet).flac" target="_blank" rel="noopener noreferrer">cuarteto de Musopen</a> (dominio público). El eco de iglesia lo hemos añadido nosotros. Gente hablando: Freesound (CC0). La foto es de otro cuarteto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Casals_Forum,_Arensky_string_quartet.jpg" target="_blank" rel="noopener noreferrer">Gerda Arendt</a>, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
        </div>
      </div>
    </section>
  );
}
