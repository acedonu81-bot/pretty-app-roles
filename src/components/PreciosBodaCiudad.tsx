import type { ReactNode } from 'react';
import { TARIFAS } from '@/data/tarifasDj';
import { FECHA_BODASNET, PRECIOS_BODA, euros, soloDj, urlBodasnet, type CiudadBoda, type PreciosBoda } from '@/data/preciosBodaCiudad';

/** Tabla de precios de las guías de boda por ciudad, con su fuente debajo. */
export default function PreciosBodaCiudad({ ciudad, children }: { ciudad: CiudadBoda; children?: ReactNode }) {
  const p: PreciosBoda = PRECIOS_BODA[ciudad];
  const filas = [
    { que: 'Solo el DJ, 4 horas de fiesta', precio: soloDj(p.dj, 4) },
    { que: 'Solo el DJ, 6 horas de fiesta', precio: soloDj(p.dj, 6) },
    { que: `Música de la boda en ${p.zona}, lo más habitual`, precio: `${euros(p.desde)}-${euros(p.hasta)} €` },
    { que: `Música de la boda en ${p.zona}, gasto medio`, precio: `${euros(p.medio)} €` },
  ];
  return (
    <>
      <div className="space-y-2">
        {filas.map((f, i) => (
          <div key={f.que} className="flex items-center justify-between p-4 rounded-xl" style={{ background: i % 2 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(0,0,0,0.015)', border: '1px solid rgba(0,0,0,0.04)' }}>
            <p className="text-xs font-medium">{f.que}</p>
            <span className="text-xs font-bold ml-4 shrink-0" style={{ color: '#8B6A00' }}>{f.precio}</span>
          </div>
        ))}
      </div>
      <p className="text-xs leading-relaxed mt-3" style={{ color: '#3d3d4e' }}>
        Solo el DJ: horas por la tarifa que publican {p.dj.djs} {p.dj.quienes} en XPEAK ({TARIFAS.fecha}), sin desplazamiento ni equipo extra. La ceremonia y el cóctel suman horas y, a veces, un segundo equipo.
      </p>
      <p className="text-xs leading-relaxed mt-2" style={{ color: '#3d3d4e' }}>
        Música de la boda: datos de las parejas de{' '}
        <a href={urlBodasnet(p)} target="_blank" rel="noopener noreferrer" className="font-bold underline" style={{ color: '#8B6A00' }}>Bodas.net</a>
        , que cuentan DJs, grupos y orquestas. Consultado el {FECHA_BODASNET}.
      </p>
      {children && <p className="text-xs leading-relaxed mt-2" style={{ color: '#3d3d4e' }}>{children}</p>}
    </>
  );
}
