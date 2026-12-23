// Las páginas /contratar-<oficio>/ibiza con la isla puesta (10 dic 2026): portada
// con una cala, olas, tira de fotos que se mueve y atardecer. Fotos reales de
// Wikimedia Commons con licencia libre; el crédito tiene que verse siempre.

const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
const RUTA = '/images/ciudades/ibiza/';

export const FOTOS_IBIZA = [
  { f: 'cristalina', sitio: 'Cala Xarraca', autor: 'Jjuanii', lic: 'CC BY-SA 3.0', pag: 'Cala_xarraca.JPG' },
  { f: 'conta', sitio: 'Cala Conta', autor: 'stavros1', lic: 'CC BY 3.0', pag: 'Cala_Conta_Ibiza_17_May_2011_(2).JPG' },
  { f: 'chiringuito', sitio: "Chiringuito en Playa d'en Bossa", autor: 'Sergey Kozak', lic: 'CC BY 2.0', pag: 'Bora_Bora_Ibiza_Beach_Restaurant.jpg' },
  { f: 'bassa', sitio: 'Cala Bassa', autor: 'Daria', lic: 'CC BY 3.0', pag: 'Cala_Bassa_-_panoramio_(3).jpg' },
  { f: 'saladeta', sitio: 'Cala Saladeta', autor: 'Enrique Ayesta Perojo', lic: 'CC BY-SA 4.0', pag: 'Eivissa_-_Cala_Saladeta.jpg' },
];
const PORTADA = { autor: 'pazzosi', lic: 'CC BY-SA 3.0', pag: 'Cala_Xarraca_-_panoramio.jpg' };
const ATARDECER = { autor: 'Alejandro Vallejo Ortega', lic: 'CC BY-SA 4.0', pag: 'Cala_Vedella_sunset.jpg' };

const CSS = `
@keyframes ib-acerca { from { transform: scale(1) } to { transform: scale(1.14) } }
@keyframes ib-ola { from { transform: translateX(0) } to { transform: translateX(-50%) } }
@keyframes ib-tira { from { transform: translateX(0) } to { transform: translateX(-50%) } }
@keyframes ib-sol { 0%, 100% { transform: translateY(0) rotate(0) } 50% { transform: translateY(-8px) rotate(20deg) } }
.ib-foto { animation: ib-acerca 14s ease-in-out infinite alternate }
.ib-ola { animation: ib-ola 9s linear infinite }
.ib-ola-lenta { animation: ib-ola 15s linear infinite reverse }
.ib-tira { animation: ib-tira 38s linear infinite }
.ib-marco:hover .ib-tira, .ib-marco:focus-within .ib-tira { animation-play-state: paused }
.ib-sol { animation: ib-sol 5s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) {
  .ib-foto, .ib-ola, .ib-ola-lenta, .ib-tira, .ib-sol { animation: none }
  .ib-marco { overflow-x: auto }
}`;

const titular = { fontFamily: 'Syne, Inter, sans-serif' };

function Credito({ autor, lic, pag, className = '' }: { autor: string; lic: string; pag: string; className?: string }) {
  return (
    <a href={COMMONS + pag} target="_blank" rel="noopener noreferrer" className={`text-[10px] leading-tight ${className}`}>
      Foto: {autor}, {lic}
    </a>
  );
}

// Dos olas iguales seguidas: al desplazar media anchura el bucle no se nota.
const OLA = 'M0 40 C 150 0, 300 80, 450 40 S 750 0, 900 40 S 1050 80, 1200 40 C 1350 0, 1500 80, 1650 40 S 1950 0, 2100 40 S 2250 80, 2400 40 V80 H0Z';

export function PortadaIbiza({ titulo }: { titulo: string }) {
  return (
    <header className="relative overflow-hidden h-[440px] sm:h-[540px]" style={{ background: '#12A5B8' }}>
      <style>{CSS}</style>
      <img src={`${RUTA}xarraca-grande.jpg`} alt="Aguas cristalinas de Cala Xarraca, en Ibiza"
        className="ib-foto absolute inset-0 w-full h-full object-cover" style={{ filter: 'saturate(1.2)' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,70,110,.05) 30%, rgba(0,60,95,.72) 100%)' }} />
      <svg aria-hidden="true" viewBox="0 0 64 64" className="ib-sol absolute right-5 top-5 w-14 h-14 sm:w-20 sm:h-20" stroke="#FFD84D" strokeWidth="5" strokeLinecap="round">
        <circle cx="32" cy="32" r="13" fill="#FFD84D" />
        <path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M12 52l6-6M46 18l6-6" />
      </svg>
      <div className="absolute inset-x-0 bottom-16 max-w-5xl mx-auto px-4 sm:px-6">
        <p className="inline-block text-sm font-black px-3 py-1 rounded-full mb-3 -rotate-2" style={{ background: '#FF4F81', color: '#fff' }}>Calas, chiringuitos y fiesta</p>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.05]" style={{ ...titular, color: '#fff', textShadow: '0 2px 18px rgba(0,40,70,.5)' }}>{titulo}</h1>
      </div>
      <Credito {...PORTADA} className="absolute right-3 bottom-11 text-white/90" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-10">
        <svg viewBox="0 0 2400 80" preserveAspectRatio="none" className="ib-ola-lenta absolute bottom-1 w-[200%] h-full" fill="#5FD6DF" opacity=".75"><path d={OLA} /></svg>
        <svg viewBox="0 0 2400 80" preserveAspectRatio="none" className="ib-ola absolute -bottom-px w-[200%] h-full" fill="#E3F8FA"><path d={OLA} /></svg>
      </div>
    </header>
  );
}

export function TiraCalas() {
  return (
    <section aria-label="Fotos de Ibiza" className="ib-marco overflow-hidden py-6">
      <div className="ib-tira flex w-max">
        {[0, 1].map(vuelta => FOTOS_IBIZA.map((p, i) => (
          <figure key={`${vuelta}-${p.f}`} aria-hidden={vuelta === 1} className="w-64 sm:w-80 shrink-0 mr-4 p-2 rounded-2xl bg-white"
            style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)`, boxShadow: '0 10px 24px -12px rgba(0,80,110,.5)' }}>
            <img src={`${RUTA}${p.f}.jpg`} alt={`${p.sitio}, Ibiza`} loading="lazy" className="w-full h-44 sm:h-52 object-cover rounded-xl" style={{ filter: 'saturate(1.2)' }} />
            <figcaption className="flex items-end justify-between gap-2 pt-2 px-1">
              <span className="text-sm font-black leading-tight" style={{ ...titular, color: '#06607A' }}>{p.sitio}</span>
              {vuelta === 0 && <Credito {...p} className="text-right text-gray-500" />}
            </figcaption>
          </figure>
        )))}
      </div>
    </section>
  );
}

export function AtardecerIbiza() {
  return (
    <figure className="relative h-64 sm:h-96 overflow-hidden my-6">
      <img src={`${RUTA}atardecer-grande.jpg`} alt="Atardecer en Cala Vedella, Ibiza" loading="lazy" className="ib-foto absolute inset-0 w-full h-full object-cover" />
      <figcaption className="absolute inset-0 flex items-center justify-center px-6 text-center text-2xl sm:text-4xl font-black" style={{ ...titular, color: '#fff', textShadow: '0 2px 16px rgba(80,20,0,.7)' }}>
        Que la música llegue con el atardecer
      </figcaption>
      <Credito {...ATARDECER} className="absolute right-3 bottom-2 text-white/90" />
    </figure>
  );
}
