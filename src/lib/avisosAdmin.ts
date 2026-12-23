// ¿Hay un cobro posterior a la última vez que este admin miró la pestaña Cobros?
export function cobroSinVer(movimientos: { tipo: string; fecha: string }[], vistoAt: string | null): boolean {
  const visto = vistoAt ? Date.parse(vistoAt) : 0;
  return movimientos.some(m => m.tipo === 'cobro' && Date.parse(m.fecha) > visto);
}

export type Premio = { importe: number; plan: string; quien: string; hasta: string };
type Cobro = { tipo: string; fecha: string; importe: number; persona: { user_id: string; nombre: string | null; email: string | null } | null };

const PLAN: Record<string, string> = { starter: 'Plan Profesional', business: 'Plan Premium' };

// Lo que la tragaperras tiene que celebrar: cobros posteriores a todas las marcas
// (celebrado en la máquina o ya mirado en Cobros) Y de las últimas 48 h: el 12 dic 2026 la
// máquina celebró como nuevos dos cobros de noviembre y del 1 de diciembre. Con la ventana,
// un cobro antiguo no puede volver a salir aunque falle cualquier marca. Importe en euros.
export function premioPendiente(
  movimientos: Cobro[],
  suscripciones: { user_id: string; plan: string }[],
  marcas: (string | null)[],
  ahora: Date = new Date(),
): Premio | null {
  const desde = Math.max(ahora.getTime() - 48 * 3_600_000, ...marcas.map(m => (m ? Date.parse(m) : 0)));
  const nuevos = movimientos
    .filter(m => m.tipo === 'cobro' && Date.parse(m.fecha) > desde)
    .sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha));
  if (!nuevos.length) return null;
  const ultimo = nuevos[0];
  const nombre = ultimo.persona?.nombre ?? ultimo.persona?.email ?? 'Cliente nuevo';
  const plan = PLAN[suscripciones.find(s => s.user_id === ultimo.persona?.user_id)?.plan ?? ''] ?? 'Suscripción XPEAK';
  return {
    importe: nuevos.reduce((s, m) => s + m.importe, 0) / 100,
    plan: nuevos.length > 1 ? `${nuevos.length} cobros nuevos` : plan,
    quien: nuevos.length > 1 ? `${nombre} y ${nuevos.length - 1} más` : nombre,
    hasta: ultimo.fecha,
  };
}
