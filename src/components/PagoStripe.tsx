import { Lock } from 'lucide-react';
import stripeLogo from '@/assets/stripe.svg';
import { isNative } from '@/lib/capacitor';

// Quién cobra los planes, a la vista antes de pulsar (31 dic 2026, opción B elegida
// por Daniel con Stripe de protagonista). Logo del kit oficial de Stripe, sin retocar.
// Sale en Mi plan, la portada, /precios y /para-djs (1 ene 2027). Solo en la web: en la app
// de iPhone cobra Apple.
// En la pastilla, el margen negativo evita que el logo la haga más alta que un renglón.
const LogoStripe = ({ alto }: { alto: number }) => (
  <img src={stripeLogo} alt="Stripe" width={alto * 2.4} height={alto} style={{ height: alto, width: alto * 2.4, margin: alto < 40 ? '-3px 0' : undefined }} />
);

/** Bajo el botón de cada plan. */
export const PagoConStripe = () => isNative ? null : (
  <p className="self-center inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold" style={{ background: '#fff', color: '#1d1a12' }}>
    <Lock size={13} strokeWidth={2.4} aria-hidden="true" /> Pago seguro con <LogoStripe alto={24} />
  </p>
);

const Visa = () => (
  <span className="inline-flex items-center justify-center rounded-md" style={{ width: 50, height: 32, background: '#fff', border: '1px solid rgba(0,0,0,.14)' }}>
    <svg role="img" aria-label="Visa" width="36" height="36" viewBox="0 0 24 24" fill="#1434CB"><path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" /></svg>
  </span>
);
const Mastercard = () => (
  <span className="inline-flex items-center justify-center rounded-md" style={{ width: 50, height: 32, background: '#fff', border: '1px solid rgba(0,0,0,.14)' }}>
    <svg role="img" aria-label="Mastercard" width="32" height="20" viewBox="0 0 32 20">
      <circle cx="10" cy="10" r="10" fill="#EB001B" /><circle cx="22" cy="10" r="10" fill="#F79E1B" />
      <path d="M16 2a10 10 0 0 1 0 16 10 10 0 0 1 0-16z" fill="#FF5F00" />
    </svg>
  </span>
);

/** Bajo las tarjetas de los planes. */
export const BloqueStripe = ({ className = '' }: { className?: string }) => isNative ? null : (
  <section aria-label="Pago seguro con Stripe" className={`rounded-2xl p-5 md:px-7 md:py-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-7 ${className}`}
    style={{ background: '#fff', border: '1.5px solid rgba(99,91,255,.45)' }}>
    <LogoStripe alto={64} />
    <div className="flex-1 min-w-0">
      <h3 className="font-black text-lg leading-tight" style={{ color: '#111' }}>Tu pago lo gestiona Stripe</h3>
      <p className="text-sm mt-1" style={{ color: '#444' }}>
        Metes la tarjeta en la página de Stripe, que tiene el nivel más alto de certificación en pagos con tarjeta (PCI, nivel 1). XPEAK no ve ni guarda el número.
      </p>
    </div>
    <div className="flex items-center gap-2 shrink-0"><Visa /><Mastercard /></div>
  </section>
);
