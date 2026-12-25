import { useRef } from 'react';
import { motion } from 'framer-motion';
import { isNative } from '@/lib/capacitor';

interface NativeStackTransitionProps {
  activeKey: string;
  direction: 'forward' | 'back';
  children: React.ReactNode;
}

// En web es pasarela pura. En la app la pantalla nueva entra deslizando y la
// anterior se quita al momento. Antes salía animada con AnimatePresence y, si
// esa salida no terminaba, se quedaba pintada: en el iPhone el chat apareció
// pegado debajo del inicio (25 dic 2026).
export function NativeStackTransition({ activeKey, direction, children }: NativeStackTransitionProps) {
  const primera = useRef(activeKey);
  const cambiado = useRef(false);
  if (activeKey !== primera.current) cambiado.current = true;

  if (!isNative) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={activeKey}
      initial={cambiado.current ? { x: direction === 'forward' ? '30%' : '-30%', opacity: 0 } : false}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
    >
      {children}
    </motion.div>
  );
}
