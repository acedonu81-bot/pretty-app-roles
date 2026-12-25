import { useState, useCallback, useRef, ReactNode, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

/* ── Module-level add function (live binding for shim) ─────────────────── */
export let _add: (item: Omit<ToastItem, 'id'>) => void = () => {};

/* ── Tarjeta con Xpeaky en el centro (25 dic 2026, elegida entre 3 opciones) ──
 * Antes: pastilla pegada arriba, que en el iPhone quedaba debajo del reloj y la
 * cabecera. El color del borde dice si ha ido bien o mal. */
const borde: Record<ToastType, string> = {
  success: '#16a34a',
  error: '#dc2626',
  info: '#D4AF37',
  warning: '#f59e0b',
};

// Lo que ha fallado se queda más rato: hay que leerlo.
const duracion = (item: Omit<ToastItem, 'id'>) =>
  item.duration ?? (item.type === 'error' || item.type === 'warning' || item.description ? 4000 : 2200);

/* ── Single Toast ──────────────────────────────────────────────────────── */
const XToast = ({ item, onRemove }: { item: ToastItem; onRemove: () => void }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.18 } }}
    transition={{ type: 'spring', stiffness: 440, damping: 26 }}
    role={item.type === 'error' ? 'alert' : 'status'}
    onClick={onRemove}
    style={{
      position: 'relative', width: 'min(260px, 82vw)', marginTop: 56, padding: '50px 18px 20px',
      background: '#fff', border: `2px solid ${borde[item.type]}`, borderRadius: 20,
      boxShadow: '0 18px 44px rgba(0,0,0,0.25)', textAlign: 'center', cursor: 'pointer',
      fontFamily: 'Inter, sans-serif',
    }}
  >
    <img src="/xpeaky/xpeaky.png" alt="" width={104} height={104}
      style={{ position: 'absolute', top: -62, left: '50%', marginLeft: -52, objectFit: 'contain' }} />
    <p style={{ margin: 0, fontWeight: 800, fontSize: 17, lineHeight: 1.3, color: '#141414' }}>{item.title}</p>
    {item.description && (
      <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.4, color: '#666' }}>{item.description}</p>
    )}
  </motion.div>
);

/* ── Provider ──────────────────────────────────────────────────────────── */
export const XPeakToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const remove = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const add = useCallback((item: Omit<ToastItem, 'id'>) => {
    // Deduplicar por título+tipo: un doble tap en móvil (muy común cuando el
    // usuario no ve reacción inmediata) podía disparar el mismo submit fallido
    // dos veces y apilar el mismo aviso duplicado uno encima del otro (ej.
    // "Completa todos los campos" x2, visto en grabación real de Clarity).
    setToasts(prev => {
      const dupe = prev.find(t => t.type === item.type && t.title === item.title);
      if (dupe) {
        clearTimeout(timers.current.get(dupe.id));
        const duration = duracion(item);
        const t = setTimeout(() => remove(dupe.id), duration + 300);
        timers.current.set(dupe.id, t);
        return prev;
      }
      const id = crypto.randomUUID();
      const duration = duracion(item);
      const t = setTimeout(() => remove(id), duration + 300);
      timers.current.set(id, t);
      // Uno cada vez: apiladas en el centro taparían la pantalla.
      return [{ ...item, id }];
    });
  }, [remove]);

  // Register the add function in the module-level variable so the shim can call it
  useLayoutEffect(() => {
    _add = add;
    return () => { _add = () => {}; };
  }, [add]);

  const portal = createPortal(
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      pointerEvents: 'none',
    }}>
      <AnimatePresence mode="popLayout">
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: 'auto' }}>
            <XToast item={t} onRemove={() => remove(t.id)} />
          </div>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );

  return (
    <>
      {children}
      {portal}
    </>
  );
};
