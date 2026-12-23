import { useEffect, useRef, useState } from 'react';
import { alPedirPermisoIA, guardarPermisoIA, hayPermisoIA, pedirPermisoIA } from '@/lib/permisoIA';

/**
 * Aviso de permiso de IA de la app. También frena el selector de fotos hasta
 * que se acepta: las fotos de la ficha se revisan con IA nada más subirlas.
 * Los selectores que no pasan por la IA llevan `data-sin-ia`.
 */
export default function PermisoIA() {
  const [abierto, setAbierto] = useState(false);
  const espera = useRef<((si: boolean) => void)[]>([]);

  useEffect(() => alPedirPermisoIA(r => { espera.current.push(r); setAbierto(true); }), []);
  useEffect(() => {
    const alTocar = (e: MouseEvent) => {
      const i = e.target;
      if (!(i instanceof HTMLInputElement) || i.type !== 'file' || !i.accept.includes('image') || i.dataset.sinIa !== undefined || hayPermisoIA()) return;
      e.preventDefault();
      void pedirPermisoIA();
    };
    document.addEventListener('click', alTocar, true);
    return () => document.removeEventListener('click', alTocar, true);
  }, []);

  const responder = (si: boolean) => {
    guardarPermisoIA(si);
    setAbierto(false);
    espera.current.splice(0).forEach(r => r(si));
  };
  if (!abierto) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="permiso-ia" className="fixed inset-0 z-[210] flex items-end sm:items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="w-full max-w-sm rounded-2xl p-5" style={{ background: '#fff', color: '#111', marginBottom: 'env(safe-area-inset-bottom)' }}>
        <p id="permiso-ia" className="text-base font-bold mb-2">Tu permiso para usar inteligencia artificial</p>
        <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>XPEAK envía estos datos a <b>Anthropic</b>, una empresa externa de inteligencia artificial:</p>
        <ul className="my-2 list-disc pl-5 text-sm leading-relaxed" style={{ color: '#4b5563' }}>
          <li>Lo que escribes al ayudante, para poder contestarte.</li>
          <li>Las fotos que subes a tu ficha, para comprobar que no llevan datos de contacto.</li>
        </ul>
        <p className="text-sm mb-4" style={{ color: '#4b5563' }}>Si no aceptas, puedes usar el resto de la app. Lo puedes cambiar en Ajustes.</p>
        <button type="button" onClick={() => responder(true)} className="w-full rounded-xl py-3 text-sm font-bold" style={{ background: '#D4AF37', color: '#111' }}>Acepto</button>
        <button type="button" onClick={() => responder(false)} className="mt-1 w-full rounded-xl py-3 text-sm font-bold" style={{ color: '#4b5563' }}>Ahora no</button>
      </div>
    </div>
  );
}
