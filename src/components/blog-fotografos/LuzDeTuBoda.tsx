import { useState } from 'react';
import type { Foto } from '@/components/blog-guia/GuiaRevista';
import { useSonidos } from '@/components/blog-guia/useSonidos';
import { alturaSol, enHora, puestaDeSol } from '@/lib/puestaDeSol';
import Escena, { Mando } from './Escena';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const SALIDA = 60; // ceremonia, arroz y abrazos
const cuarto = (m: number) => Math.round(m / 15) * 15;
const tiempo = (m: number) => (m < 60 ? `${m} minutos` : `${Math.floor(m / 60)} h${m % 60 ? ` y ${m % 60} min` : ''}`);

export interface Sitio { nombre: string; lat: number; lon: number; zona?: string }

/** Eliges mes y hora de la ceremonia y ves con qué luz salís, con la puesta de sol real de esa ciudad. */
export default function LuzDeTuBoda({ articulo, sitio, foto, color, titulo, intro, escapada, mes: mes0 = 5, hora: hora0 = 12 * 60 + 30 }: {
  articulo: string; sitio: Sitio; foto: Foto; color: string; titulo: string; intro: string;
  /** Adónde escaparse un cuarto de hora: «a la orilla», «al mirador». */
  escapada: string; mes?: number; hora?: number;
}) {
  const { zona, sonar, medir } = useSonidos(articulo, 'luz_boda');
  const [mes, setMes] = useState(mes0);
  const [hora, setHora] = useState(hora0);
  const dia = new Date(Date.UTC(2027, mes, 15));
  const puesta = puestaDeSol(dia, sitio.lat, sitio.lon, sitio.zona);
  const salida = hora + SALIDA;
  const grados = alturaSol(dia, salida, sitio.lat, sitio.lon, sitio.zona);
  const queda = puesta - salida;
  const buena = cuarto(puesta - 2 * SALIDA);
  const dice = queda < -15 ? `Salís de noche. Las fotos de pareja tendrán que ser antes de la boda, o con flash. Con sol, la ceremonia tendría que empezar hacia las ${enHora(buena)}.`
    : queda < 20 ? `El sol se pone mientras os casáis. Precioso para los invitados, pero al salir ya no queda para vosotros. Adelantad la ceremonia a las ${enHora(buena)}.`
      : queda <= 100 ? `Os quedan ${tiempo(queda)} de sol, y del bueno. Fotos de familia rápidas y escapada ${escapada} antes del cóctel.`
        : `Salís con el sol alto, y quedan ${tiempo(queda)} hasta que se ponga. Fotos de grupo a la sombra. Y a las ${enHora(puesta - 40)} dejáis a los invitados un cuarto de hora y os vais ${escapada}.`;
  return (
    <Escena zona={zona} foto={foto} grados={grados} min={salida} rotulo="Salís de casaros" sonar={sonar} color={color} titulo={titulo}
      notas={<>Puesta de sol del día 15 de cada mes de 2027 en {sitio.nombre}, calculada con la fórmula de la NOAA. Si hay un monte delante, se va antes. Contamos una hora entre la ceremonia y los abrazos.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3 mb-5 max-w-2xl">{intro}</p>
      <div className="grid sm:grid-cols-2 gap-x-10 gap-y-3">
        <Mando id="luz-mes" nombre="Mes" valor={mes} min={0} max={11} dice={MESES[mes]} alMover={n => { medir(); setMes(n); }} />
        <Mando id="luz-hora" nombre="Empieza la ceremonia" valor={hora} min={660} max={1260} paso={15} dice={enHora(hora)} alMover={n => { medir(); setHora(n); }} />
      </div>
      <p className="text-xl sm:text-2xl font-black mt-5">El sol se pone a las <span style={{ color: '#FFD84D' }}>{enHora(puesta)}</span></p>
      <p className="text-lg leading-snug mt-2 min-h-[9rem] sm:min-h-[5.5rem] max-w-2xl" aria-live="polite">{dice}</p>
    </Escena>
  );
}
