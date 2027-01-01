import type { Enlace } from '@/lib/enlacesOficio';

/** Fila de enlaces internos, con el mismo aspecto que «en otras ciudades». */
const EnlacesChips = ({ enlaces }: { enlaces: Enlace[] }) => (
  <div className="flex flex-wrap gap-2">
    {enlaces.map(e => (
      <a key={e.href} href={e.href} className="cv-enlace px-4 py-2.5 rounded-xl text-sm font-bold"
        style={{ background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', color: '#111' }}>
        {e.texto}
      </a>
    ))}
  </div>
);

export default EnlacesChips;
