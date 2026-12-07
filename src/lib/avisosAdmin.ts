// ¿Hay un cobro posterior a la última vez que este admin miró la pestaña Cobros?
export function cobroSinVer(movimientos: { tipo: string; fecha: string }[], vistoAt: string | null): boolean {
  const visto = vistoAt ? Date.parse(vistoAt) : 0;
  return movimientos.some(m => m.tipo === 'cobro' && Date.parse(m.fecha) > visto);
}
