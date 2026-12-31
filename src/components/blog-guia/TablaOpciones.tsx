export interface Opcion { nombre: string; pros: string; contras: string; encaja?: string }

/** Tabla que compara maneras de contratar. En el móvil cada fila se apila para que no haya que arrastrar. */
export default function TablaOpciones({ opciones, color }: { opciones: Opcion[]; color: string }) {
  const conEncaja = opciones.some(o => o.encaja);
  const celda = 'block sm:table-cell align-top pb-2 sm:py-5 sm:pr-6 text-lg leading-relaxed';
  const rotulo = (t: string) => <b className="sm:hidden">{t}: </b>;
  return (
    <table className="w-full block sm:table mb-8" style={{ borderTop: '4px solid #161412' }}>
      <thead className="hidden sm:table-header-group"><tr className="text-left">
        {['Opción', 'Ventajas', 'Inconvenientes', ...(conEncaja ? ['Encaja si'] : [])].map(t => <th key={t} scope="col" className="py-3 pr-6 text-base font-black">{t}</th>)}
      </tr></thead>
      <tbody className="block sm:table-row-group">{opciones.map(o => (
        <tr key={o.nombre} className="block sm:table-row py-5 sm:py-0" style={{ borderTop: '1px solid #E7E2D6' }}>
          <th scope="row" className={`${celda} text-left font-black sm:w-48 text-xl sm:text-lg`} style={{ color }}>{o.nombre}</th>
          <td className={celda}>{rotulo('Ventajas')}{o.pros}</td>
          <td className={celda}>{rotulo('Inconvenientes')}{o.contras}</td>
          {conEncaja && <td className={celda}>{rotulo('Encaja si')}{o.encaja}</td>}
        </tr>))}</tbody>
    </table>
  );
}
