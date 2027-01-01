import { useState } from 'react';
import { Check, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';
import { LogoWhatsApp } from '@/components/IconosMarcas';
import { logEvent } from '@/lib/track';

/** Tarjeta del panel del profesional: su enlace para que le valoren, con el mensaje escrito. */
export default function PideTuResena({ userId }: { userId: string }) {
  const [copiado, setCopiado] = useState(false);
  const enlace = `https://xpeak.es/valorar?p=${userId}`;
  const mensaje = `¡Gracias por contar conmigo! ¿Me dejas una reseña en XPEAK? Es un minuto y no hace falta registrarse: ${enlace}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
      void logEvent('cta_click', '/dashboard', 'pide_resena copiar');
    } catch { toast.error('No se ha podido copiar el enlace'); }
  };

  return (
    <section className="glass-panel px-4 py-4 mb-5" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.35)' }} aria-labelledby="pide-tu-resena">
      <h3 id="pide-tu-resena" className="text-base font-black">Pide tu reseña</h3>
      <p className="text-sm mt-1 mb-3" style={{ color: 'rgba(0,0,0,0.7)' }}>
        Manda tu enlace a los clientes con los que hayas trabajado en los últimos 30 días, aunque te contrataran fuera de XPEAK. No necesitan cuenta.
      </p>
      <div className="flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noopener noreferrer"
          onClick={() => void logEvent('cta_click', '/dashboard', 'pide_resena whatsapp')}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-sm font-black flex-1 sm:flex-none whitespace-nowrap"
          style={{ background: '#D4AF37', color: '#111' }}>
          <LogoWhatsApp className="w-[17px] h-[17px]" /> Pedir por WhatsApp
        </a>
        <button type="button" onClick={copiar}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-sm font-bold flex-1 sm:flex-none whitespace-nowrap"
          style={{ background: '#FFFFFF', color: '#374151', border: '1px solid #D1D5DB' }}>
          {copiado ? <Check size={16} /> : <LinkIcon size={16} />} {copiado ? 'Copiado' : 'Copiar enlace'}
        </button>
      </div>
      <p className="text-xs mt-3" style={{ color: 'rgba(0,0,0,0.6)' }}>
        Tu cliente confirma su correo y XPEAK revisa la reseña. Salen las buenas y las malas, y no se puede dar nada a cambio.
      </p>
    </section>
  );
}
