import { useState } from 'react';

// Un fallo de red NO es lo mismo que "no existe" (22 dic 2026). Hasta hoy, si la
// consulta fallaba mientras Google pintaba la página, la ficha decía "Perfil no
// encontrado" y se ponía noindex sola: Search Console tenía decenas de páginas
// abiertas marcadas "Excluida por noindex". Aquí no se toca robots y se enseña el
// HTML prerenderizado de esa misma ruta, que main.tsx guarda al arrancar.
declare global {
  interface Window { __SSR_HTML__?: { ruta: string; html: string } }
}

export default function FalloCarga({ que }: { que: string }) {
  const [html] = useState(() => {
    const previo = typeof window !== 'undefined' ? window.__SSR_HTML__ : undefined;
    return previo && previo.ruta === window.location.pathname ? previo.html.replace(/<!--toques-->[\s\S]*?<!--\/toques-->/g, '') : null; // sin botones: aquí nadie los atiende
  });
  return (
    <div className="min-h-screen" style={{ background: '#FFFDF7', color: '#222' }}>
      {html && <div dangerouslySetInnerHTML={{ __html: html }} />}
      <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
        <p style={{ color: '#4b5563' }}>No hemos podido cargar {que}. Revisa tu conexión y prueba otra vez.</p>
        <button type="button" onClick={() => window.location.reload()} className="text-sm font-bold py-3 px-5 rounded-xl" style={{ background: '#D4AF37', color: '#1f2937' }}>
          Reintentar
        </button>
      </div>
    </div>
  );
}
