import { useEffect, useRef, useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

type Salida = { dice: string; pasa: string; entran: number; echan?: boolean };
/** Una noche de sábado contada en seis mensajes. En cada uno, la respuesta que sale sola y la que funciona. */
const NOCHE: { hora: string; quien: string; texto: string; salidas: [Salida, Salida] }[] = [
  { hora: '20:15', quien: 'Marta', texto: 'Hoy salimos 6!! Entramos gratis no??', salidas: [
    { dice: 'Sí sí, tranqui', pasa: 'Llegan a las dos. Tu lista valía hasta la una. Les cobran entrada, se van los seis y se acuerdan de ti.', entran: 0 },
    { dice: 'Con mi lista, hasta la una. ¿A qué hora venís?', pasa: '«Uy, pues cenamos antes». A la una menos cuarto están dentro.', entran: 6 }] },
  { hora: '21:40', quien: 'Samu (puerta)', texto: 'Hoy la planta de arriba está reservada. Caben 80 menos', salidas: [
    { dice: 'Recibido. Aviso a los míos de que vengan pronto', pasa: 'Mandas un mensaje a tus grupos. Ocho cambian el plan y llegan antes de que se llene.', entran: 8 },
    { dice: 'Vale, gracias', pasa: 'A la una y media está completo. Ocho de los tuyos se quedan mirando la puerta.', entran: 0 }] },
  { hora: '23:30', quien: 'Leo', texto: 'Uno viene en chándal, pasa??', salidas: [
    { dice: 'No creo que digan nada', pasa: 'Dicen algo. Se queda fuera, y con él los otros cuatro.', entran: 0 },
    { dice: 'Con chándal no entra. Que se cambie y os espero', pasa: 'Protesta, se cambia y entran los cinco.', entran: 5 }] },
  { hora: '00:50', quien: 'Número desconocido', texto: 'Hola, me ha pasado tu número Marta. Somos 10 y queremos mesa', salidas: [
    { dice: 'Dime nombre y hora y te paso con la encargada', pasa: 'Mesa para diez. Lo que mejor te va a pagar esta noche, si las mesas cuentan como tuyas. ¿Lo habías hablado?', entran: 10 },
    { dice: 'Ahora te digo', pasa: 'Contestas a la una y media. Ya tienen mesa, en la sala de al lado.', entran: 0 }] },
  { hora: '01:10', quien: 'Nuria', texto: 'Estamos 4 en la cola y dice que no salimos en la lista', salidas: [
    { dice: 'Habla con el de la puerta', pasa: 'Ya han hablado. Con el de la puerta. Se van.', entran: 0 },
    { dice: 'Salgo yo ahora', pasa: 'Estaban por el apellido. Dos minutos de frío y cuatro clientas para siempre.', entran: 4 }] },
  { hora: '02:20', quien: 'Leo', texto: 'Está viniendo mi hermana. Tiene 17, hay problema?', salidas: [
    { dice: 'Que no diga nada', pasa: 'La multa se la lleva la sala. Tú te llevas la última noche en este trabajo.', entran: 0, echan: true },
    { dice: 'Sí. Hoy no entra', pasa: 'Leo se enfada hasta el martes. Tú sigues trabajando aquí.', entran: 0 }] },
];
const TODOS = NOCHE.reduce((n, m) => n + Math.max(...m.salidas.map(s => s.entran)), 0);

/** Un móvil con la noche de un relaciones públicas: contestas y ves cuánta gente entra. */
export default function TuListaDeEstaNoche({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'lista_rrpp');
  const [n, setN] = useState(-1);
  const [resp, setResp] = useState<number[]>([]);
  const caja = useRef<HTMLDivElement>(null);
  const m = NOCHE[n];
  const elegida = m ? m.salidas[resp[n]] : undefined;
  const fin = n >= NOCHE.length;
  const entran = resp.reduce((t, r, i) => t + NOCHE[i].salidas[r].entran, 0);
  const fuera = resp.some((r, i) => NOCHE[i].salidas[r].echan);

  const sigue = () => {
    setN(v => v + 1);
    if (n + 1 < NOCHE.length) sonar('/sounds/guias/mensaje-llega.mp3');
    else sonar(fuera || entran < TODOS / 2 ? '/sounds/guias/club-fuera.mp3' : '/sounds/guias/club-lleno.mp3', { volumen: 0.6 });
  };
  const contesta = (i: number) => { sonar('/sounds/guias/mensaje-sale.mp3'); setResp(r => [...r, i]); };
  useEffect(() => { if (caja.current) caja.current.scrollTop = caja.current.scrollHeight; }, [n, resp]);

  const final = fuera ? `${entran ? 'Has metido gente, pero lo' : 'Lo'} de la hermana te ha costado el sitio. Con la edad no hay favores.`
    : entran === TODOS ? 'Han entrado todos. No has bailado en toda la noche: eso es ser relaciones públicas.'
      : entran >= TODOS / 2 ? 'Buena noche. Los que faltan no se han perdido por falta de amigos, sino por un mensaje a medias.'
        : 'Conoces a mucha gente, y casi toda está en otra sala. Contesta con una hora y una condición, y vuelve a probar.';
  return (
    <MarcoPieza zona={zona} color="#7E22CE" foto="rrpp-2" alt="Una persona mira el móvil bajo un letrero de neón rojo, de noche" pos="50% 45%" titulo="Tu lista de esta noche"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black" style={{ background: '#FFD84D', color: '#161412' }} aria-live="polite"><span className="text-3xl sm:text-5xl tabular-nums">{entran}</span> <span className="text-base sm:text-xl">{entran === 1 ? 'ha entrado' : 'han entrado'}</span></p>}
      creditos={<>Una noche inventada con mensajes que llegan todos los sábados. Avisos hechos con la boca por Froey_ y ambiente de sala, en Freesound (CC0). Foto: <a className="underline" href="https://www.pexels.com/photo/silhouette-of-person-standing-near-a-neon-light-signage-3048873/" target="_blank" rel="noopener noreferrer">Pexels</a>.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Es sábado y llevas gente a una discoteca. Te van a escribir. Contesta tú.</p>
      {n < 0 ? <div className="mt-6"><button type="button" onClick={sigue} className="px-7 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Encender el móvil</button></div>
        : <div ref={caja} className="mt-4 p-3 sm:p-4 min-h-[21rem] flex flex-col" style={{ background: '#F5F0FF', color: '#161412' }}>
          {m && <>
            <p className="flex justify-between text-sm font-black" style={{ color: '#6B21A8' }}><span>{m.quien}</span><span className="tabular-nums">{m.hora}</span></p>
            <p className="self-start max-w-[88%] mt-1.5 px-4 py-2.5 text-lg leading-snug rounded-2xl rounded-tl-none" style={{ background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.15)' }}>{m.texto}</p>
            {elegida ? <>
              <p className="self-end max-w-[88%] mt-2.5 px-4 py-2.5 text-lg leading-snug rounded-2xl rounded-tr-none" style={{ background: '#D8F5C8' }}>{elegida.dice}</p>
              <p className="text-lg leading-snug font-bold mt-4" aria-live="polite">{elegida.pasa}</p>
              <button type="button" onClick={sigue} className="mt-auto self-start px-6 py-3 text-lg font-black" style={{ background: '#161412', color: '#fff' }}>{n === NOCHE.length - 1 ? 'Cerrar la noche' : 'Siguiente mensaje'}</button>
            </> : <div className="mt-auto pt-4 space-y-2"><p className="text-sm font-bold">¿Qué contestas?</p>{m.salidas.map((s, i) => (
              <button key={s.dice} type="button" onClick={() => contesta(i)} className="block w-full text-left px-4 py-3 text-lg leading-snug font-bold" style={{ background: '#fff', border: '2px solid #7E22CE' }}>{s.dice}</button>))}</div>}
          </>}
          {fin && <div className="my-auto" aria-live="polite">
            <p className="text-3xl font-black" style={{ color: '#6B21A8' }}>{entran} de {TODOS}</p>
            <p className="text-lg leading-snug font-bold mt-2">{final}</p>
            <button type="button" onClick={() => { setResp([]); setN(0); sonar('/sounds/guias/mensaje-llega.mp3'); }} className="mt-5 px-6 py-3 text-lg font-black" style={{ background: '#161412', color: '#fff' }}>Otro sábado</button>
          </div>}
        </div>}
    </MarcoPieza>
  );
}
