import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

type De = 'ruben' | 'carla' | 'nadie';
const COLA: { dice: string; de: De; gente: number }[] = [
  { dice: 'Hola, estamos en la lista de Rubén. Somos tres.', de: 'ruben', gente: 3 },
  { dice: 'Pasábamos por aquí. ¿Se puede entrar? Vamos dos.', de: 'nadie', gente: 2 },
  { dice: 'Traemos el código de Carla en el móvil, para cuatro.', de: 'carla', gente: 4 },
  { dice: 'Yo conozco a Rubén, pero la entrada la he comprado en la web.', de: 'nadie', gente: 1 },
  { dice: 'Carla nos ha apuntado esta tarde. Cinco.', de: 'carla', gente: 5 },
  { dice: 'Venimos todos los sábados, no nos ha dicho nadie nada. Seis.', de: 'nadie', gente: 6 },
];
const NOMBRE = { ruben: 'De Rubén', carla: 'De Carla', nadie: 'De nadie' } as const;
const REAL = { ruben: 3, carla: 9, nadie: 9 };

/** Estás en la puerta con el contador: apuntas a cada grupo a quien lo trajo y al cerrar se compara con lo que dicen ellos. */
export default function DeParteDeQuien({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'de_parte_de_quien');
  const [n, setN] = useState(0);
  const [cuenta, setCuenta] = useState({ ruben: 0, carla: 0, nadie: 0 });
  const [fallos, setFallos] = useState(0);
  const fin = n === COLA.length;
  const apunta = (de: De) => {
    sonar('/sounds/guias/contador.mp3');
    setCuenta(c => ({ ...c, [de]: c[de] + COLA[n].gente }));
    if (COLA[n].de !== de) setFallos(f => f + 1);
    setN(n + 1);
  };
  return (
    <MarcoPieza zona={zona} color="#065F46" foto="promotores-2" alt="Cola larga de noche en la puerta de una discoteca iluminada de azul" pos="50% 70%" titulo="¿De parte de quién?" derecha
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 text-3xl sm:text-5xl font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{String(cuenta.ruben + cuenta.carla + cuenta.nadie).padStart(4, '0')}</p>}
      creditos={<>Rubén y Carla no existen. El contador sí: es de 1902 y lo grabó revdrmr en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Blitz_Club_Munich_Waiting_Line.jpg" target="_blank" rel="noopener noreferrer">Uscatu.net</a>, CC BY-SA 2.0.</>}>
      <div className="mt-4 min-h-[12.5rem] sm:min-h-[13rem]" aria-live="polite">
        {!fin ? <>
          <p className="text-lg">Tienes el contador. Grupo {n + 1} de {COLA.length}:</p>
          <p className="text-2xl sm:text-4xl font-black leading-tight mt-2" style={{ color: '#FFD84D' }}>«{COLA[n].dice}»</p>
        </> : <>
          <p className="text-xl sm:text-2xl font-black leading-snug">Rubén dice que ha traído a doce. Tú has contado {cuenta.ruben}.</p>
          <p className="text-xl sm:text-2xl font-black leading-snug mt-1">Carla no dice nada. Tú has contado {cuenta.carla}.</p>
          <p className="text-lg leading-snug mt-3" style={{ color: '#FFD84D' }}>{fallos === 0 ? `Cuenta perfecta: ${REAL.ruben}, ${REAL.carla} y ${REAL.nadie} que venían solos. Esos nueve son los que todos se quieren apuntar.` : `${fallos === 1 ? 'Se te ha colado un grupo.' : `Se te han colado ${fallos} grupos.`} Eran ${REAL.ruben} de Rubén, ${REAL.carla} de Carla y ${REAL.nadie} que venían solos.`}</p>
        </>}
      </div>
      <div className="flex flex-wrap gap-2 sm:gap-3 mt-2">
        {!fin ? (Object.keys(NOMBRE) as De[]).map(d => <button key={d} type="button" onClick={() => apunta(d)} className="px-4 sm:px-6 py-3.5 text-base sm:text-lg font-black" style={d === 'nadie' ? { border: '2px solid #fff' } : { background: '#fff', color: '#161412' }}>{NOMBRE[d]}</button>)
          : <button type="button" onClick={() => { setN(0); setFallos(0); setCuenta({ ruben: 0, carla: 0, nadie: 0 }); }} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>Otra noche</button>}
      </div>
    </MarcoPieza>
  );
}
