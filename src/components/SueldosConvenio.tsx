import { CONVENIO, URL_CONVENIO, type PuestoConvenio } from '@/data/convenioDiscoteca';

/** Tabla de sueldos mínimos de discoteca, con el enlace al BOE debajo. */
export default function SueldosConvenio({ puestos, color = '#047857' }: { puestos: PuestoConvenio[]; color?: string }) {
  return (
    <>
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
        <table className="w-full text-sm" style={{ borderCollapse: 'collapse', color: '#111' }}>
          <thead>
            <tr className="text-left text-xs" style={{ background: 'rgba(0,0,0,0.03)' }}>
              <th className="p-3 font-bold">Puesto</th><th className="p-3 font-bold">Por día</th><th className="p-3 font-bold">Al mes</th>
            </tr>
          </thead>
          <tbody>
            {puestos.map(k => (
              <tr key={k} style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <td className="p-3 font-medium">{CONVENIO[k].puesto}</td>
                <td className="p-3 font-bold whitespace-nowrap" style={{ color }}>{CONVENIO[k].dia}</td>
                <td className="p-3 whitespace-nowrap">{CONVENIO[k].mes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-relaxed mt-3" style={{ color: '#3d3d4e' }}>
        Mínimos en bruto del convenio estatal de salas de fiesta y discotecas, tablas de 2026:{' '}
        <a href={URL_CONVENIO} target="_blank" rel="noopener noreferrer" className="font-bold underline" style={{ color }}>BOE del 20 de mayo de 2026</a>.
        El precio por día es para contratos de menos de 7 días y ya lleva la parte de las pagas extra. La sala puede pagar más.
      </p>
    </>
  );
}
