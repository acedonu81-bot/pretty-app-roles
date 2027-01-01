import { useState } from 'react';
import { Check, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';
import { LogoWhatsApp } from '@/components/IconosMarcas';
import { logEvent } from '@/lib/track';
import './pase.css';

const TEXTO = '¡Gracias por contar conmigo! ¿Me dejas una reseña en XPEAK? Es un minuto y no hace falta registrarse:';

/** Tarjeta del panel del profesional: su enlace para que le valoren, con el mensaje escrito. */
export default function PideTuResena({ userId, nombre, foto }: { userId: string; nombre: string; foto: string | null }) {
  const [copiado, setCopiado] = useState(false);
  const enlace = `https://xpeak.es/valorar?p=${userId}`;
  const mensaje = `${TEXTO} ${enlace}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
      void logEvent('cta_click', '/dashboard', 'pide_resena copiar');
    } catch { toast.error('No se ha podido copiar el enlace'); }
  };

  return (
    <section className="pide" aria-labelledby="pide-tu-resena">
      <div className="min-w-0">
        <h3 id="pide-tu-resena" className="pide-titulo">Pide tu reseña</h3>
        <p className="text-[15px] leading-relaxed mt-1 mb-5" style={{ color: '#3A2B00' }}>
          Manda tu enlace a los clientes con los que hayas trabajado en los últimos 30 días, aunque te contrataran fuera de XPEAK. No necesitan cuenta.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer"
            onClick={() => void logEvent('cta_click', '/dashboard', 'pide_resena whatsapp')}
            className="pide-wa inline-flex items-center justify-center gap-2 min-h-[52px] px-5 rounded-2xl text-[15px] font-extrabold flex-1 whitespace-nowrap">
            <LogoWhatsApp className="w-[19px] h-[19px]" /> Pedir por WhatsApp
          </a>
          <button type="button" onClick={copiar}
            className="pide-copiar inline-flex items-center justify-center gap-2 min-h-[52px] px-5 rounded-2xl text-[15px] font-bold flex-1 whitespace-nowrap">
            {copiado ? <Check size={17} /> : <LinkIcon size={17} />} {copiado ? 'Copiado' : 'Copiar enlace'}
          </button>
        </div>
        <p className="text-[13px] leading-relaxed mt-4" style={{ color: '#4A3600' }}>
          Tu cliente confirma su correo y XPEAK revisa la reseña. Salen las buenas y las malas, y no se puede dar nada a cambio.
        </p>
      </div>
      <figure className="min-w-0">
        <figcaption className="text-[13px] font-bold text-center mb-2.5" style={{ color: '#4A3600' }}>Así le llega a tu cliente</figcaption>
        <div className="pide-burbuja">
          <div className="pide-vista">
            <div className="pide-imagen" aria-hidden="true">
              <img src="/images/resenas/fondo.jpg" alt="" />
              <img src={foto || '/images/resenas/sin-foto.jpg'} alt="" className="pide-foto" />
              <img src="/images/resenas/marco.png" alt="" />
            </div>
            <div className="px-3 py-2">
              <p className="text-[14px] font-bold leading-snug break-words" style={{ color: '#111' }}>¿Qué tal con {nombre}?</p>
              <p className="text-[12px] leading-snug mt-0.5" style={{ color: '#3F4B38' }}>Déjale tu reseña en XPEAK. Es un minuto y sin registrarte.</p>
              <p className="text-[12px] mt-0.5" style={{ color: '#3F4B38' }}>xpeak.es</p>
            </div>
          </div>
          <p className="text-[14px] leading-snug px-2 pt-2 pb-1.5" style={{ color: '#111' }}>
            {TEXTO} <span className="break-all" style={{ color: '#0B5CAD' }}>xpeak.es/valorar…</span>
          </p>
        </div>
      </figure>
    </section>
  );
}
