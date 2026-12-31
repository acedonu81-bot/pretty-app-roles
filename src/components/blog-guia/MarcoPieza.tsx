import type { ReactNode, RefObject } from 'react';

/** Hueco común de las piezas que se tocan: foto a un lado, texto y botones al otro. */
export default function MarcoPieza({ zona, color, foto, alt, pos, sobre, titulo, children, creditos, derecha = false, apagada = false, texto = '#fff' }: {
  zona: RefObject<HTMLElement>; color: string; foto: string; alt: string; pos?: string; sobre?: ReactNode; titulo: string;
  children: ReactNode; creditos: ReactNode; derecha?: boolean; apagada?: boolean; texto?: string;
}) {
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: color, color: texto }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className={`relative h-48 sm:h-96 lg:h-auto overflow-hidden ${derecha ? 'lg:order-2' : ''}`}>
          <img src={`/images/blog/guias/${foto}.jpg`} alt={alt} className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-300" style={{ objectPosition: pos, filter: apagada ? 'brightness(.18)' : undefined }} />
          {sobre}
        </div>
        <div className={`px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem] ${derecha ? 'lg:ml-auto lg:w-full' : ''}`}>
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">{titulo}</h2>
          {children}
          <p className="text-xs leading-relaxed mt-5">{creditos}</p>
        </div>
      </div>
    </section>
  );
}
