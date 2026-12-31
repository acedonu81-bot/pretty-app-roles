import { marcaPedir } from '@/lib/toqueTemprano';

export const BotonPedir = ({ onPedir, sitio }: { onPedir: () => void; sitio: string }) => (
  <button type="button" {...marcaPedir(sitio)} onClick={onPedir} className="rounded-xl px-6 py-3 min-h-[44px] text-sm md:text-base font-black transition-transform hover:scale-[1.03]"
    style={{ background: 'linear-gradient(90deg,#F3D774,#D4AF37 55%,#B8941E)', color: '#1a1208', boxShadow: '0 10px 28px rgba(212,175,55,0.35)' }}>
    Pedir presupuesto
  </button>
);

/** A mitad de página no había dónde pedir: del «Soy particular» al cierre iban 14 pantallas de móvil (31 dic 2026). */
export const PedirTrasResenas = ({ onPedir }: { onPedir: () => void }) => (
  <section aria-labelledby="pedir-portada" className="max-w-[640px] mx-auto px-6 py-12 md:py-16 text-center">
    <h2 id="pedir-portada" className="text-2xl md:text-3xl font-black tracking-tight font-display" style={{ color: '#111', lineHeight: 1.2 }}>¿Tienes una fiesta a la vista?</h2>
    <p className="mt-3 mb-6 text-sm md:text-base" style={{ color: '#444' }}>Cuenta la fecha, la ciudad y qué necesitas. Es gratis y sin registro.</p>
    <BotonPedir onPedir={onPedir} sitio="resenas" />
  </section>
);

/** La portada la lee sobre todo quien va a contratar: sus reseñas van antes. Dentro de cada grupo se respeta el orden. */
export const primeroQuienContrata = <T extends { reviewer_role: string }>(resenas: T[]): T[] => {
  const esProfesional = (r: T) => r.reviewer_role === 'Profesional';
  return [...resenas.filter(r => !esProfesional(r)), ...resenas.filter(esProfesional)];
};
