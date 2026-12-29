import type { ReactNode } from 'react';
import { TARIFAS } from '@/data/tarifasDj';
import { DISCO_MOVIL, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { PRECIOS_BODA, soloDj, type CiudadBoda, type TarifaZona } from '@/data/preciosBodaCiudad';

/** Tabla de precios de las guías de boda por ciudad, con su fuente debajo. */
export default function PreciosBodaCiudad({ ciudad, children }: { ciudad: CiudadBoda; children?: ReactNode }) {
  const t: TarifaZona = PRECIOS_BODA[ciudad];
  const filas = [
    { que: 'Solo el DJ, 4 horas de fiesta', precio: soloDj(t, 4) },
    { que: 'Solo el DJ, 6 horas de fiesta', precio: soloDj(t, 6) },
    { que: 'Solo el DJ, 8 horas, con ceremonia y cóctel', precio: soloDj(t, 8) },
    { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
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
        Solo el DJ: horas por la tarifa que publican {t.djs} {t.quienes} en XPEAK ({TARIFAS.fecha}), sin desplazamiento ni equipo extra. La ceremonia y el cóctel suman horas y, a veces, un segundo equipo.
      </p>
      <p className="text-xs leading-relaxed mt-2" style={{ color: '#3d3d4e' }}>
        Disco móvil: la tarifa por hora de las {DISCO_MOVIL.n} de toda España que publican precio en XPEAK, redondeada a decenas. Son pocas: tómalo como orientación.
      </p>
      {children && <p className="text-xs leading-relaxed mt-2" style={{ color: '#3d3d4e' }}>{children}</p>}
    </>
  );
}
