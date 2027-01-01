import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import './pase.css';

export type Pro = { nombre: string; foto?: string | null; oficio?: string | null; zona?: string | null };

/** El pase del profesional. Las estrellas van dentro; al terminar lleva el sello. */
export default function Pase({ pro, titulo, sello, children }: { pro: Pro; titulo: string; sello?: boolean; children?: ReactNode }) {
  const dato = [pro.oficio, pro.zona].filter(Boolean).join(', ');
  return (
    <div className="pase">
      <span className="pase-cinta" aria-hidden="true" />
      <div className="pase-cuerpo">
        <span className="pase-ranura" aria-hidden="true" />
        <a href="/" className="pase-marca">XPEAK</a>
        <div className="pase-foto">
          <img src={pro.foto || '/images/resenas/sin-foto.jpg'} alt={pro.foto ? pro.nombre : ''} />
          {sello && <span className="pase-sello" aria-hidden="true"><Check size={34} strokeWidth={3.2} /></span>}
        </div>
        <h1 className="pase-titulo">{titulo}</h1>
        {dato && <p className="pase-dato">{dato}</p>}
        {children}
      </div>
    </div>
  );
}

/** Al pasar de pantalla, el pase se ve entero. */
export const subir = () => { document.documentElement.scrollTop = 0; };

/** La hoja blanca que va debajo del pase. */
export const Hoja = ({ children }: { children: ReactNode }) => <div className="pase-hoja">{children}</div>;

/** Mensajes sin profesional que enseñar (cargando, enlace caducado). */
export const Aviso = ({ titulo, children }: { titulo?: string; children: ReactNode }) => (
  <div className="text-center">
    <a href="/" className="pase-marca">XPEAK</a>
    <div className="pase-hoja text-center">
      {titulo && <h1 className="pase-titulo mb-2" style={{ marginTop: 0 }}>{titulo}</h1>}
      <p className="text-sm" style={{ color: '#374151' }}>{children}</p>
    </div>
  </div>
);
