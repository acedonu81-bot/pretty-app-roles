// Oferta de Premium, 2 meses por 6,99 € (25 dic 2026). La fecha debe ser igual que en
// supabase/functions/_shared/stripePlanes.ts: allí se decide el cobro.
export const FIN_OFERTA_PREMIUM = new Date('2027-01-31T23:00:00Z'); // 31 ene 23:59 Madrid

export interface Restante { dias: number; horas: number; minutos: number; segundos: number }

/** Lo que queda de oferta, o null si ya ha terminado. */
export function restanteOferta(ahora = new Date()): Restante | null {
  const s = Math.floor((FIN_OFERTA_PREMIUM.getTime() - ahora.getTime()) / 1000);
  if (s <= 0) return null;
  return { dias: Math.floor(s / 86400), horas: Math.floor(s / 3600) % 24, minutos: Math.floor(s / 60) % 60, segundos: s % 60 };
}
