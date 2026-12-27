import { useEffect } from 'react';
import { isNative, isIOS } from '@/lib/capacitor';
import { cobrosActivos } from '@/lib/pagos';

/** En el iPhone: activa lo que se haya pagado y el servidor aún no sepa, y escucha renovaciones. */
export function useComprasApple(userId: string | undefined, alActivar: () => void) {
  useEffect(() => {
    if (!isNative || !isIOS || !userId || !cobrosActivos()) return;
    let vivo = true;
    let quitar: (() => void) | undefined;
    void (async () => {
      const m = await import('@/lib/comprasApple');
      const h = await m.alLlegarCompra(c => { void m.presentar(c).then(r => { if (vivo && r === 'activa') alActivar(); }).catch(() => {}); });
      if (!vivo) { void h.remove(); return; }
      quitar = () => { void h.remove(); };
      if ((await m.presentarPendientes()) === 'activa' && vivo) alActivar();
    })().catch(() => { /* sin compras: la app funciona igual */ });
    return () => { vivo = false; quitar?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
}
