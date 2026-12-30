import type { ReactNode } from 'react';
// Los dibujos de lucide que usa la página, a mano: el paquete entero pesa más que toda ella.
const svg = (dentro: ReactNode, lleno = false) => () => (
  <svg viewBox="0 0 24 24" fill={lleno ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{dentro}</svg>
);
export const Play = svg(<polygon points="6 3 20 12 6 21 6 3" />, true);
export const Pausa = svg(<><rect x="14" y="4" width="4" height="16" rx="1" /><rect x="6" y="4" width="4" height="16" rx="1" /></>, true);
export const Listo = svg(<path d="M20 6 9 17l-5-5" />);
export const Izquierda = svg(<><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></>);
export const Mensaje = svg(<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />);
export const Sitio = svg(<><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></>);
export const Reloj = svg(<><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>);
export const Calendario = svg(<><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></>);
export const Euro = svg(<><path d="M4 10h12" /><path d="M4 14h9" /><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2" /></>);
