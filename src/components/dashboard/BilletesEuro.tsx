// Fajo de billetes de euro: hay un cobro sin ver. Solo se pinta para admins.
const BilletesEuro = ({ ancho = 40 }: { ancho?: number }) => (
  <svg width={ancho} height={ancho * 0.72} viewBox="0 0 50 36" role="img" aria-label="Hay un cobro sin ver" data-billetes
    className="flex-shrink-0 animate-bounce motion-reduce:animate-none" style={{ filter: 'drop-shadow(0 2px 3px rgba(4,120,87,.35))' }}>
    <rect x="10" y="2" width="38" height="22" rx="3" fill="#A7F3D0" stroke="#047857" strokeWidth="1.5" />
    <rect x="6" y="7" width="38" height="22" rx="3" fill="#6EE7B7" stroke="#047857" strokeWidth="1.5" />
    <rect x="2" y="12" width="38" height="22" rx="3" fill="#34D399" stroke="#065F46" strokeWidth="1.5" />
    <circle cx="21" cy="23" r="8" fill="#ECFDF5" />
    <text x="21" y="27.5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#065F46">€</text>
  </svg>
);

export default BilletesEuro;
