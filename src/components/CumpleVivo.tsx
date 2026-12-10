// Color y movimiento de la cabecera de "DJ para cumpleaños" (10 dic 2026).
// Todo se mueve con transform y trazos, así el formulario nunca salta de sitio,
// y con "reducir movimiento" activado se queda quieto.

const CSS = `
@keyframes cv-trazo { to { stroke-dashoffset: 0 } }
@keyframes cv-marca { to { background-size: 100% 100% } }
@keyframes cv-entra { 0% { transform: translateY(-28px) rotate(-9deg) scale(.9) } 60% { transform: translateY(4px) rotate(1.5deg) scale(1.02) } 100% { transform: rotate(-1.5deg) } }
@keyframes cv-baila { 0%, 86%, 100% { transform: rotate(-1.5deg) } 89% { transform: rotate(1.5deg) } 92% { transform: rotate(-3deg) } 95% { transform: rotate(0) } }
@keyframes cv-salta { 0%, 70%, 100% { transform: scale(1) } 80% { transform: scale(1.16) } }
@keyframes cv-late { 0% { box-shadow: 0 0 0 0 rgba(5,150,105,.55) } 100% { box-shadow: 0 0 0 9px rgba(5,150,105,0) } }
@keyframes cv-confeti { 0% { transform: translate(0,0) rotate(0); opacity: 1 } 70% { opacity: 1 } 100% { transform: translate(var(--x), var(--y)) rotate(var(--g)); opacity: 0 } }
@keyframes cv-eq { 0%, 100% { transform: scaleY(.3) } 50% { transform: scaleY(1) } }
.cv-trazo { stroke-dasharray: 1; stroke-dashoffset: 1; animation: cv-trazo .9s .35s ease-out forwards }
.cv-marca { background: linear-gradient(transparent 58%, #FFD84D 58%) no-repeat; background-size: 0 100%; animation: cv-marca .7s 1.1s ease-out forwards; font-weight: 700; color: #111 }
.cv-entrada { animation: cv-entra .8s .2s cubic-bezier(.3,1.3,.5,1) both, cv-baila 5s 2.5s ease-in-out infinite }
.cv-precio { animation: cv-salta 2.6s 1.4s ease-in-out infinite }
.cv-libre { animation: cv-late 1.4s ease-out infinite }
.cv-confeti { opacity: 0; animation: cv-confeti 1.5s .75s ease-out forwards }
.cv-eq { transform-origin: bottom; animation: cv-eq .8s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) {
  .cv-trazo { animation: none; stroke-dashoffset: 0 }
  .cv-marca { animation: none; background-size: 100% 100% }
  .cv-entrada, .cv-precio, .cv-libre, .cv-eq { animation: none }
  .cv-confeti { display: none }
}`;

const titular = { fontFamily: 'Syne, Inter, sans-serif' };

/** Palabra con un subrayado a mano que se dibuja al entrar. */
export function Subrayado({ children }: { children: string }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <style>{CSS}</style>
      {children}
      <svg aria-hidden="true" viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute left-0 w-full h-[0.32em] -bottom-[0.14em]" fill="none">
        <path className="cv-trazo" pathLength={1} d="M4 13 C 60 4, 130 3, 190 9 S 270 16, 296 6" stroke="#FF4F81" strokeWidth="7" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Marca({ children }: { children: string }) {
  return <span className="cv-marca">{children}</span>;
}

const CONFETI = [
  ['#FF4F81', '-46px', '-52px', '220deg'], ['#2563EB', '-8px', '-70px', '-180deg'], ['#059669', '34px', '-58px', '300deg'],
  ['#FFD84D', '58px', '-22px', '-260deg'], ['#FF4F81', '52px', '36px', '160deg'], ['#2563EB', '-60px', '22px', '-320deg'],
  ['#059669', '-30px', '54px', '200deg'], ['#D4AF37', '14px', '60px', '-140deg'],
];

// Ejemplo de lo que se recibe al pedir, con forma de entrada de fiesta (idea vista
// en showon.es). El total sale de la tarifa más habitual; la tarjeta se pinta
// siempre, haya cifra o no, para que el formulario no salte al cargar.
export function TarjetaEjemplo({ total, horas }: { total: number | null; horas: number }) {
  const muesca = 'absolute -left-[10px] w-[18px] h-[18px] rounded-full bg-white';
  return (
    <div className="max-w-md mb-5">
      <style>{CSS}</style>
      <div className="relative">
        <div className="cv-entrada flex rounded-2xl overflow-hidden" style={{ background: '#FFD84D', color: '#111', boxShadow: '0 10px 24px -10px rgba(37,99,235,.45)' }}>
          <div className="flex-1 p-4">
            <p className="text-[15px] font-black leading-snug" style={titular}>Tu cumpleaños, el sábado</p>
            <p className="flex items-center gap-2 text-sm font-bold mt-2">
              <span className="cv-libre w-2.5 h-2.5 rounded-full shrink-0" style={{ background: '#059669' }} />
              DJ libre ese día
            </p>
            <p className="text-sm mt-1 leading-normal">Música comercial y reguetón<br />Con equipo propio</p>
            <div aria-hidden="true" className="flex items-end gap-[3px] h-4 mt-2">
              {[0, .35, .15, .5, .25, .6, .05, .45, .2, .55, .1, .4].map((d, i) => (
                <span key={i} className="cv-eq w-[5px] h-full rounded-sm" style={{ background: ['#FF4F81', '#2563EB', '#059669'][i % 3], animationDelay: `${d}s` }} />
              ))}
            </div>
          </div>
          <div className="relative w-32 shrink-0 flex flex-col items-center justify-center text-center border-l-2 border-dashed border-white text-white" style={{ background: 'linear-gradient(160deg,#2563EB,#7C3AED)' }}>
            <span className={`${muesca} -top-[9px]`} />
            <span className={`${muesca} -bottom-[9px]`} />
            <p className="cv-precio text-xl font-black whitespace-nowrap" style={titular}>{total ? `${total} €` : 'Su precio'}</p>
            <p className="text-xs font-bold">{horas} horas</p>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute right-16 top-1/2">
          {CONFETI.map(([c, x, y, g], i) => (
            <span key={i} className="cv-confeti absolute w-2 h-3 rounded-[2px]" style={{ background: c, '--x': x, '--y': y, '--g': g } as React.CSSProperties} />
          ))}
        </div>
      </div>
      <p className="text-[13px] mt-3 leading-snug" style={{ color: '#4b5563' }}>Es un ejemplo. Cada DJ te da su precio y habláis por el chat de XPEAK.</p>
    </div>
  );
}
