import type { ReactNode } from 'react';
import { CONSUEGRA, CONVENIO_DJ, DISCO_MOVIL, MUSICA_BODA, TUREGANO } from '@/data/preciosDjFuentes';
import { TARIFAS, TARIFAS_MADRID } from '@/data/tarifasDj';

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-bold underline" style={{ color: '#8B6A00' }}>{children}</a>
);

const FUENTES = {
  xpeak: <>Solo el DJ: la tarifa por hora que publican {TARIFAS.djs} DJs en XPEAK ({TARIFAS.fecha}), la mitad central, multiplicada por las horas. Equipo, luces y desplazamiento pueden ir aparte.</>,
  madrid: <>Solo el DJ: la tarifa por hora que publican {TARIFAS_MADRID.djs} DJs de Madrid en XPEAK ({TARIFAS_MADRID.fecha}), la mitad central. Son DJs de todos los estilos, no solo de techno.</>,
  disco: <>Disco móvil: la tarifa por hora de las {DISCO_MOVIL.n} que publican precio en XPEAK ({TARIFAS.fecha}), la mitad central, redondeada a decenas. Son pocas: tómalo como orientación.</>,
  anuncios: <>Disco móvil anunciada para bodas: precio «desde» en las fichas de <A href="https://www.bodas.net/musica/plusmusic--e29327">Plusmusic</A> (4 horas, con luces y humo), <A href="https://www.bodas.net/musica/discomovil-mobile-sound--e1815">Mobile Sound</A> y <A href="https://www.bodas.net/musica/discomoviles-dalmau--e85521">Discomóviles Dalmau</A> (3 horas), leídas el 26 de diciembre de 2026. No publican precio de comunión.</>,
  cronoshare: <>DJ, lo habitual en España: media de 425 € según <A href="https://www.cronoshare.com/servicios/djs-profesionales">Cronoshare</A>, para cualquier evento. Consultado el 26 de diciembre de 2026.</>,
  boda: <>Música de la boda: gasto medio de las parejas en {MUSICA_BODA.zonas} zonas de España según <A href="https://www.bodas.net/bodas/proveedores/musica">Bodas.net</A>, contando DJs, grupos y orquestas. Consultado el 26 de diciembre de 2026.</>,
  convenio: <>Mínimos en bruto del convenio estatal de salas de fiesta y discotecas, tablas de 2026: <A href={CONVENIO_DJ.url}>BOE del 20 de mayo de 2026</A>. «Bolo» es una actuación suelta, de 1 a 3 días seguidos. Se puede pagar más, no menos, a quien está contratado.</>,
  ibiza: <>Ibiza: el presidente de la asociación de DJs DIPEF en <A href="https://lavozdeibiza.com/sociedad/cuanto-cobra-un-dj-por-pinchar-en-ibiza-las-cifras-reales-que-sorprenden-a-muchos/">La Voz de Ibiza</A>, septiembre de 2025.</>,
  pueblos: <>Contratos públicos, sin IVA: fiestas de <A href={TUREGANO.url}>Turégano</A> (Segovia, 2024) y ferias de <A href={CONSUEGRA.url}>Consuegra</A> (Toledo, 2024).</>,
  galicia: <>Orquestas grandes de Galicia: <A href="https://metropolitano.gal/enfoque/cuanto-cuesta-contratar-a-la-panorama-desvelado-el-cache-de-las-orquestas-top-de-galicia">Metropolitano</A>, octubre de 2024.</>,
};

export type FuenteDj = keyof typeof FUENTES;

/** Tabla de precios de las guías de DJ, con sus fuentes debajo. */
export default function PreciosDj({ filas, fuentes, children }: {
  filas: { que: string; precio: string }[]; fuentes: FuenteDj[]; children?: ReactNode;
}) {
  return (
    <>
      <div className="space-y-2">
        {filas.map((f, i) => (
          <div key={f.que} className="flex items-center justify-between p-4 rounded-xl" style={{ background: i % 2 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(0,0,0,0.015)', border: '1px solid rgba(0,0,0,0.04)' }}>
            <p className="text-sm font-medium" style={{ color: '#111' }}>{f.que}</p>
            <span className="text-sm font-bold ml-4 shrink-0" style={{ color: '#8B6A00' }}>{f.precio}</span>
          </div>
        ))}
      </div>
      {fuentes.map((k, i) => (
        <p key={k} className={`text-xs leading-relaxed ${i ? 'mt-2' : 'mt-3'}`} style={{ color: '#3d3d4e' }}>{FUENTES[k]}</p>
      ))}
      {children && <p className="text-sm leading-relaxed mt-4" style={{ color: '#222' }}>{children}</p>}
    </>
  );
}
