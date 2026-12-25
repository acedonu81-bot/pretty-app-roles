// Fecha (en español, hora de Madrid) del primer cobro que hay que avisar, o null si no
// hay nada que avisar: otro tipo de evento o la persona ya ha cancelado.
export function fechaPrimerCobro(evento: { type: string; data: { object: any } }): string | null {
  const s = evento.data.object;
  if (evento.type !== 'customer.subscription.trial_will_end') return null;
  if (s.cancel_at_period_end || s.cancel_at || !s.trial_end) return null;
  return new Date(s.trial_end * 1000).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' });
}
