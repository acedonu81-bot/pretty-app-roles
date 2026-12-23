// Portada baja con foto en las dos páginas de Google Ads (11 dic 2026, opción C
// elegida por Daniel). Baja a propósito: el formulario y su botón tienen que verse
// en el móvil sin deslizar.

const CSS = `
@keyframes pf-zoom { to { transform: scale(1.12) } }
.pf-foto { animation: pf-zoom 12s ease-in-out infinite alternate }
@media (prefers-reduced-motion: reduce) { .pf-foto { animation: none } }`;

export default function PortadaFiesta({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-40 sm:h-52 overflow-hidden">
      <style>{CSS}</style>
      <img src="/images/pexels/544961.jpg" alt="Brindis en una fiesta" width={800} height={450} className="pf-foto absolute inset-0 w-full h-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(rgba(0,0,0,.1), rgba(0,0,0,.72))' }} />
      <h1 className="absolute inset-x-0 bottom-8 max-w-5xl mx-auto px-4 sm:px-6 text-[26px] sm:text-5xl font-black tracking-tight leading-tight text-white" style={{ textShadow: '0 2px 12px rgba(0,0,0,.5)' }}>
        {children}
      </h1>
    </div>
  );
}
