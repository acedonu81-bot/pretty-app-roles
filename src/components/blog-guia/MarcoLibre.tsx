import type { ReactNode, RefObject } from 'react';

/** Como MarcoPieza, pero con una figura propia en vez de una foto que llena el hueco.
 *  `pegada`: en el móvil la figura se queda arriba mientras se tocan los botones de debajo.
 *  `estrecha`: en el móvil la figura va en una columna al lado de los botones y no se pierde al bajar. */
export default function MarcoLibre({ zona, color, texto = '#fff', figura, titulo, children, creditos, estrecha = false, pegada = false, derecha = false }: {
  zona: RefObject<HTMLElement>; color: string; texto?: string; figura: ReactNode; titulo: string; children: ReactNode; creditos: ReactNode; estrecha?: boolean; pegada?: boolean; derecha?: boolean;
}) {
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: color, color: texto }}>
      <div className={`grid max-w-[100rem] mx-auto lg:grid-cols-2 ${estrecha ? 'grid-cols-[46%_54%]' : ''}`}>
        <div className={`min-w-0 ${derecha ? 'lg:order-2' : ''} ${estrecha ? 'max-lg:sticky max-lg:top-0 self-start' : 'self-center'} ${pegada ? 'max-lg:portrait:sticky max-lg:portrait:top-0 max-lg:portrait:z-10' : ''}`} style={pegada ? { background: color } : undefined}>{figura}</div>
        <div className={`min-w-0 px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem] ${derecha ? 'lg:ml-auto lg:w-full' : ''}`}>
          <h2 id="pieza" className={`${estrecha ? 'text-2xl' : 'text-3xl'} sm:text-5xl font-black leading-tight`}>{titulo}</h2>
          {children}
          <p className="text-xs leading-relaxed mt-5">{creditos}</p>
        </div>
      </div>
    </section>
  );
}
