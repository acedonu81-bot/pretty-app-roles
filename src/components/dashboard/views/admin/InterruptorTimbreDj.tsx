import { useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { EVENTO_TIMBRE, ponerTimbre, sonarAlta, sonarTimbre, timbreActivo } from '@/lib/timbreDj';

export default function InterruptorTimbreDj() {
  const [activo, setActivo] = useState(timbreActivo);
  useEffect(() => {
    const leer = () => setActivo(timbreActivo());
    window.addEventListener(EVENTO_TIMBRE, leer);
    return () => window.removeEventListener(EVENTO_TIMBRE, leer);
  }, []);
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl p-3" style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.35)' }}>
      <button type="button" aria-pressed={activo} onClick={() => { ponerTimbre(!activo); if (!activo) void sonarTimbre(); }}
        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-black"
        style={{ background: activo ? '#D4AF37' : '#f5f4f0', color: '#111' }}>
        {activo ? <Bell size={14} /> : <BellOff size={14} />}
        Voz de solicitudes y altas: {activo ? 'activado' : 'apagado'}
      </button>
      <button type="button" onClick={() => void sonarTimbre()} className="px-3 py-2 rounded-xl text-xs font-bold" style={{ color: '#7a6216' }}>Probar solicitud</button>
      <button type="button" onClick={() => void sonarAlta()} className="px-3 py-2 rounded-xl text-xs font-bold" style={{ color: '#7a6216' }}>Probar alta</button>
      <p className="text-xs w-full" style={{ color: '#555' }}>Suena en este dispositivo mientras tengas XPEAK abierto.</p>
    </div>
  );
}
