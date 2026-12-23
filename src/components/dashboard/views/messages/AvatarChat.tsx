// Avatar único del panel de mensajes: foto o inicial. Desde el 11 dic 2026 cada
// persona tiene su color pastel (estilo playa, en suave), siempre el mismo.
const TONOS = [['#CDEFF1', '#0B5F69'], ['#FFD9CF', '#9A3320'], ['#D3F1E3', '#11603F'], ['#FFE8BF', '#7A4D00'], ['#D9E8FF', '#1E4A8C'], ['#EBDDFA', '#5B2C86']];
const tonoDe = (n: string) => TONOS[[...n].reduce((s, c) => s + c.charCodeAt(0), 0) % TONOS.length];

interface Props {
  name: string;
  photo?: string | null;
  size?: number;
  rounded?: 'full' | 'xl';
}

export default function AvatarChat({ name, photo, size = 44, rounded = 'full' }: Props) {
  const radius = rounded === 'full' ? '9999px' : `${Math.round(size * 0.3)}px`;
  const [fondo, letra] = tonoDe(name || '?');
  const aro = `0 0 0 2px #fff, 0 0 0 4px ${fondo}`;
  if (photo) {
    return (
      <img src={photo} alt={name} loading="lazy"
        className="object-cover flex-shrink-0"
        style={{ width: size, height: size, borderRadius: radius, boxShadow: aro }}
        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
    );
  }
  return (
    <div className="flex items-center justify-center flex-shrink-0 font-display font-bold select-none"
      style={{
        width: size, height: size, borderRadius: radius,
        background: fondo,
        color: letra, boxShadow: aro, fontSize: Math.round(size * 0.4),
      }}>
      {(name || '?').charAt(0).toUpperCase()}
    </div>
  );
}
