// Enlace a los DJs de cada ciudad grande desde las guías de precio (30 dic 2026). Quien lee la
// guía ya sabe cuánto cuesta: lo siguiente es ver DJs de su ciudad, no la página de toda España.
const CIUDADES = [['madrid', 'Madrid'], ['barcelona', 'Barcelona'], ['valencia', 'Valencia'], ['sevilla', 'Sevilla']];

export default function EnlacesDjCiudad({ oscuro = false }: { oscuro?: boolean }) {
  return (
    <p className="text-sm mt-4" style={{ color: oscuro ? '#d1d5db' : '#3d3d4e' }}>
      O míralos por ciudad:{' '}
      {CIUDADES.map(([slug, nombre], i) => (
        <span key={slug}>
          {i > 0 && ' · '}
          <a href={`/contratar-dj/${slug}`} className="inline-block py-1.5 font-bold underline decoration-dotted underline-offset-4" style={{ color: oscuro ? '#E8C75A' : '#8B6A00' }}>{`DJ en ${nombre}`}</a>
        </span>
      ))}
    </p>
  );
}
