import { useEffect, useRef, useState } from 'react';
import { FileText, Mail, MessageCircle, StickyNote, Table2 } from 'lucide-react';
import { useSonidos } from './useSonidos';

const SITIOS = [
  { id: 'hoja', corto: 'Hoja', nombre: 'La hoja de cálculo', Icon: Table2, color: '#15803D', lineas: ['invitados_BUENO_v4.xlsx', 'Celíacos: 3', 'Vegetarianos: 7', 'Cambiado el 2 de mayo'] },
  { id: 'correo', corto: 'Correo', nombre: 'El correo', Icon: Mail, color: '#B91C1C', lineas: ['De: Nuria (novia). 11 de mayo', '«Se me olvidó mi tía Pilar y su hijo, que también son celíacos.»', 'Con ellos, 5.'] },
  { id: 'nota', corto: 'Notas', nombre: 'La nota del móvil', Icon: StickyNote, color: '#A16207', lineas: ['Llamar a flores', 'Celíacos ¿4? preguntar', 'Pilas para el micro'] },
  { id: 'whats', corto: 'WhatsApp', nombre: 'El grupo de WhatsApp', Icon: MessageCircle, color: '#166534', lineas: ['Luis, ayer a las 23:40', '«Ay, y mi novia tampoco puede con el gluten!! Sumad una»', '142 mensajes más abajo'] },
  { id: 'pdf', corto: 'PDF', nombre: 'El presupuesto en PDF', Icon: FileText, color: '#1D4ED8', lineas: ['Catering, 14 de febrero', '118 menús de adulto', 'Alergias: a confirmar'] },
] as const;
const OPCIONES = [3, 4, 5, 6];
const BUENA = 6;
const mmss = (s: number) => (s < 60 ? `${s} ${s === 1 ? 'segundo' : 'segundos'}` : `${Math.floor(s / 60)} min ${s % 60} s`);

/** Una pregunta de verdad del catering y la respuesta repartida en cinco sitios. Con reloj. */
export default function DondeEstaba({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'donde_estaba');
  const [seg, setSeg] = useState(-1);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [vistos, setVistos] = useState<string[]>([]);
  const [dije, setDije] = useState<number | null>(null);
  const reloj = useRef<number>();
  useEffect(() => () => window.clearInterval(reloj.current), []);

  const empezar = () => {
    sonar('/sounds/guias/movil-vibra.mp3');
    setSeg(0); setAbierto(null); setVistos([]); setDije(null);
    window.clearInterval(reloj.current);
    reloj.current = window.setInterval(() => setSeg(s => s + 1), 1000);
  };
  const abrir = (id: string) => { setAbierto(id); setVistos(v => (v.includes(id) ? v : [...v, id])); };
  const contestar = (n: number) => { window.clearInterval(reloj.current); setDije(n); };
  const sitio = SITIOS.find(s => s.id === abierto);
  const tarde = Math.max(1, Math.round((seg * 20) / 60));
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#FDBA74', color: '#161412' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-14 grid lg:grid-cols-[1fr_1.1fr] gap-4 lg:gap-16 items-start">
        <div>
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">¿Dónde estaba eso?</h2>
          {seg < 0 && <>
            <p className="text-lg sm:text-xl mt-3 mb-5 max-w-lg">Mañana es la boda que organizas. Te escribe el catering y contestas tú. Hay reloj.</p>
            <button type="button" onClick={empezar} className="px-8 py-4 text-xl font-black" style={{ background: '#161412', color: '#fff' }}>Ver el mensaje</button>
          </>}
          {seg >= 0 && dije === null && <>
            <p className="text-xl sm:text-3xl font-black leading-snug mt-3 px-4 sm:px-6 py-3 sm:py-5 rounded-2xl rounded-bl-none" style={{ background: '#fff' }}>«Hola! Al final, ¿cuántos celíacos son?»</p>
            <p className="text-base sm:text-lg font-bold mt-2 tabular-nums">{mmss(seg)} esperando</p>
            <div className="flex gap-2 mt-3" role="group" aria-label="Contestar">
              {OPCIONES.map(n => <button key={n} type="button" onClick={() => contestar(n)} className="w-14 h-12 text-xl font-black" style={{ background: '#161412', color: '#fff' }}>{n}</button>)}
            </div>
          </>}
          {dije !== null && <div aria-live="polite">
            <p className="text-2xl sm:text-4xl font-black leading-tight mt-3">{dije === BUENA ? `Eran 6. Lo has encontrado en ${mmss(seg)}.` : `Eran 6. Has dicho ${dije}.`}</p>
            <p className="text-lg sm:text-xl leading-snug mt-3 max-w-lg">{dije === BUENA ? `Has abierto ${vistos.length} ${vistos.length === 1 ? 'sitio' : 'sitios'}. Son tres de la hoja, dos del correo y una de anoche. Veinte preguntas como esta son ${tarde} ${tarde === 1 ? 'minuto' : 'minutos'}.` : 'Tres en la hoja, dos en el correo y una más anoche, en el grupo. Mañana alguien no podrá cenar, y no por falta de comida.'}</p>
            <button type="button" onClick={empezar} className="mt-4 px-6 py-3 text-lg font-black" style={{ background: '#161412', color: '#fff' }}>Otra vez</button>
          </div>}
        </div>
        {dije === null ? (
          <div className={seg < 0 ? 'opacity-50 pointer-events-none' : ''} {...(seg < 0 ? { inert: '' as unknown as boolean } : {})}>
            <div className="flex flex-wrap gap-2">
              {SITIOS.map(({ id, corto, nombre, Icon, color }) => (
                <button key={id} type="button" aria-label={nombre} aria-pressed={abierto === id} onClick={() => abrir(id)} className="flex items-center gap-2 px-3 py-2.5 text-base sm:text-lg font-bold text-left" style={{ background: abierto === id ? color : '#fff', color: abierto === id ? '#fff' : '#161412' }}><Icon size={20} className="shrink-0" aria-hidden /> <span className="sm:hidden">{corto}</span><span className="hidden sm:inline">{nombre}</span></button>))}
            </div>
            <div className="mt-3 px-5 sm:px-8 py-4 sm:py-7 min-h-[11rem] sm:min-h-[16rem]" style={{ background: '#FFFEFA', borderTop: `8px solid ${sitio?.color ?? '#161412'}` }} aria-live="polite">
              {sitio ? <ul>{sitio.lineas.map((l, i) => <li key={l} className={i ? 'text-lg sm:text-2xl leading-snug mt-2' : 'text-sm sm:text-base font-bold'}>{l}</li>)}</ul> : <p className="text-lg sm:text-2xl leading-snug">Abre donde creas que está. En algún sitio lo apuntaste.</p>}
            </div>
          </div>
        ) : (
          <div className="px-5 sm:px-8 py-5 sm:py-8" style={{ background: '#FFFEFA' }}>
            <p className="text-lg font-bold">Lo mismo, si todo viviera en un sitio</p>
            <p className="text-3xl sm:text-5xl font-black mt-2">Celíacos: 6</p>
            <ol className="mt-4 text-base sm:text-lg">{[['2 de mayo', '3'], ['11 de mayo, Nuria', '5'], ['Ayer a las 23:40, Luis', '6']].map(([q, n]) => <li key={q} className="flex justify-between gap-4 py-2" style={{ borderTop: '1px solid #E7E2D6' }}><span>{q}</span><strong>{n}</strong></li>)}</ol>
          </div>)}
      </div>
    </section>
  );
}
