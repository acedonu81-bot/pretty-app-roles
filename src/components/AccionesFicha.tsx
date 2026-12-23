import { Check, Plus } from 'lucide-react';

/** "+" redondo en la esquina de la foto: guarda al profesional en "Mi evento". */
export const BotonMiEvento = ({ nombre, puesto, desactivado, onClick }: {
  nombre: string; puesto: boolean; desactivado?: boolean; onClick: () => void;
}) => (
  <button type="button" onClick={onClick} disabled={puesto || desactivado}
    title={puesto ? 'Ya está en tu evento' : 'Añadir a "Mi evento"'}
    aria-label={puesto ? `${nombre}: ya está en tu evento` : `Añadir ${nombre} a "Mi evento"`}
    className={`mi-evento-boton${puesto ? ' mi-evento-puesto' : ''}`}>
    {puesto ? <Check size={18} strokeWidth={2.5} /> : <Plus size={18} strokeWidth={2.5} />}
  </button>
);

/**
 * Pie de la ficha del directorio (23 dic 2026, opción C de Daniel): el precio
 * junto a un único botón dorado. Antes eran tres botones en 245 px y
 * "Solicitar presupuesto" se partía y tocaba los bordes. Al perfil se entra
 * por la foto o el nombre. Altura fija: el pie cuadra entre fichas con y sin precio.
 */
const AccionesFicha = ({ precio, texto, href, onClick, desactivado }: {
  precio: number; texto: string; href?: string; onClick?: () => void; desactivado?: boolean;
}) => {
  const clase = 'accion-oro flex-1 min-w-0 flex items-center justify-center h-11 px-3 rounded-xl text-[13px] font-extrabold whitespace-nowrap';
  return (
    <div className="mt-auto pt-3">
      <div className="flex items-center gap-4 pt-3 h-[57px]" style={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}>
        {precio > 0 ? (
          <p className="shrink-0 leading-none" style={{ color: '#111' }}>
            <span className="block text-[11px] font-medium mb-1" style={{ color: '#666' }}>desde</span>
            <span className="text-lg font-black tabular-nums">{precio} €</span><span className="text-xs font-semibold" style={{ color: '#555' }}>/h</span>
          </p>
        ) : (
          <p className="shrink-0 text-xs font-bold leading-tight" style={{ color: '#333' }}>Precio a<br />consultar</p>
        )}
        {href
          ? <a href={href} className={clase}>{texto}</a>
          : <button type="button" onClick={onClick} disabled={desactivado} className={clase}>{texto}</button>}
      </div>
    </div>
  );
};

export default AccionesFicha;
