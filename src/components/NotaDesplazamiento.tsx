import { Car } from 'lucide-react';

// En los formularios de solicitud de DJ (11 dic 2026, pedido por Daniel): que quien
// organiza no descarte a un DJ solo por ser de otra comunidad. "Puede que": cada
// artista decide, no se promete.
export default function NotaDesplazamiento({ nombre }: { nombre?: string }) {
  return (
    <p className="flex items-start gap-2 text-xs mt-2 rounded-lg px-3 py-2" style={{ background: '#E6F6F8', color: '#0B4F5E' }}>
      <Car size={15} className="flex-shrink-0 mt-px" />
      <span>
        <strong>{nombre ? `¿${nombre} es de otra comunidad?` : '¿El DJ que te gusta es de otra comunidad?'}</strong>{' '}
        No lo descartes: puede que se desplace. {nombre ? 'Escríbele y pregúntaselo.' : 'Pregúntaselo.'}
      </span>
    </p>
  );
}
