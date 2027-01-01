import { relExterno } from '@/lib/relExterno';
import { BAILE } from '@/data/clasesDeBaile';
import { CIRCO, ZANCOS } from '@/data/animacionCalle';
import { ESTILISTAS, SESION_FOTOS } from '@/data/estilistas';
import { CONTRATOS_FOTOMATON, TARIFAS_FOTOMATON } from '@/data/fotomaton';
import { CUCHUFLETA, MUSICALES } from '@/data/preciosAnimadores';
import { MENUS_BODA } from '@/data/menusBoda';
import type { ReactNode } from 'react';
import { BODA_TOTAL, COMUNION, CONSUEGRA, CONVENIO_DJ, DISCO_MOVIL, EN_VIVO, MAGO, MENU_EMPRESA, STAFF, TUREGANO } from '@/data/preciosDjFuentes';
import { MAQUILLAJE, MARBELLA, MINIMO_JORNADA, NOVIA, NOVIA_MADRID } from '@/data/preciosOficios';
import { CACHES_HUMOR, HUMOR } from '@/data/cachesHumor';
import { AZAFATA_ACTO, FOTO_NOCHE, REGISTRO_CATALUNA } from '@/data/contratosGuias';
import { COMUNION_FOTO } from '@/data/preciosFotografo';
import { MENUS_COMUNION } from '@/data/menusComunion';
import { TARIFAS, TARIFAS_MADRID } from '@/data/tarifasDj';

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel={relExterno(href)} className="font-bold underline" style={{ color: '#8B6A00' }}>{children}</a>
);

const FUENTES = {
  xpeak: <>Solo el DJ: la tarifa por hora que publican {TARIFAS.djs} DJs en XPEAK ({TARIFAS.fecha}), la mitad central, multiplicada por las horas. Equipo, luces y desplazamiento pueden ir aparte.</>,
  madrid: <>Solo el DJ: la tarifa por hora que publican {TARIFAS_MADRID.djs} DJs de Madrid en XPEAK ({TARIFAS_MADRID.fecha}), la mitad central. Son DJs de todos los estilos, no solo de techno.</>,
  disco: <>Disco móvil: la tarifa por hora de las {DISCO_MOVIL.n} que publican precio en XPEAK ({TARIFAS.fecha}), la mitad central, redondeada a decenas. Son pocas: tómalo como orientación.</>,
  cronoshare: <>DJ, lo habitual en España: media de 425 € según <A href="https://www.cronoshare.com/servicios/djs-profesionales">Cronoshare</A>, para cualquier evento. Consultado el 26 de diciembre de 2026.</>,
  convenio: <>Mínimos en bruto del convenio estatal de salas de fiesta y discotecas, tablas de 2026: <A href={CONVENIO_DJ.url}>BOE del 20 de mayo de 2026</A>. «Bolo» es una actuación suelta, de 1 a 3 días seguidos. Se puede pagar más, no menos, a quien está contratado.</>,
  ibiza: <>Ibiza: el presidente de la asociación de DJs DIPEF en <A href="https://lavozdeibiza.com/sociedad/cuanto-cobra-un-dj-por-pinchar-en-ibiza-las-cifras-reales-que-sorprenden-a-muchos/">La Voz de Ibiza</A>, septiembre de 2025.</>,
  pueblos: <>Contratos públicos, sin IVA: fiestas de <A href={TUREGANO.url}>Turégano</A> (Segovia, 2024) y ferias de <A href={CONSUEGRA.url}>Consuegra</A> (Toledo, 2024).</>,
  galicia: <>Orquestas grandes de Galicia: <A href="https://metropolitano.gal/enfoque/cuanto-cuesta-contratar-a-la-panorama-desvelado-el-cache-de-las-orquestas-top-de-galicia">Metropolitano</A>, octubre de 2024.</>,
  vivo: <>Música en directo: guía de precios de <A href={EN_VIVO.url}>Musiqua</A>, septiembre de 2026. Son orientativos.</>,
  bodaTotal: <>Boda completa y catering: gasto medio de una encuesta de Raisin a 1.500 personas, contada por <A href={BODA_TOTAL.url}>Euronews</A>, junio de 2026.</>,
  comunion: <>Comunión completa y cubierto: Asociación Española de Consumidores, 2026. Animación, mago y mesa dulce: Cronoshare. Las dos, en <A href={COMUNION.url}>Vozpópuli</A>.</>,
  menus: <>Menús de empresa por persona: en Madrid, dos restaurantes en la Navidad de 2026 (<A href={MENU_EMPRESA.urlMadrid}>Vozpópuli</A>); en Barcelona, seis sitios con vino incluido (<A href={MENU_EMPRESA.urlBarcelona}>Barcelona Urbana</A>).</>,
  staff: <>Camareros y personal de sala: la tarifa por hora de los {STAFF.n} que publican precio en XPEAK ({TARIFAS.fecha}), la mitad central. Son pocos: tómalo como orientación.</>,
  personal: <>Por horas: la tarifa de las {STAFF.n} personas de sala y azafatas que la publican en XPEAK ({TARIFAS.fecha}), la mitad central y de toda España. Son pocas: tómalo como orientación.</>,
  discoteca: <>Discoteca: mínimo en bruto del convenio estatal, tablas de 2026, <A href={CONVENIO_DJ.url}>BOE del 20 de mayo de 2026</A>.</>,
  minimo: <>Mínimo legal: salario mínimo por jornada completa en contratos de hasta 120 días, con pagas y festivos incluidos. En 2026 eran {MINIMO_JORNADA.a2026}. Real Decreto 1013/2026, <A href={MINIMO_JORNADA.url}>BOE</A>. La Seguridad Social va aparte.</>,
  fresha: <>Lo que publican los salones en Fresha en <A href={MAQUILLAJE.urls.Madrid}>Madrid</A>, <A href={MAQUILLAJE.urls.Barcelona}>Barcelona</A> y <A href={MAQUILLAJE.urls.Valencia}>Valencia</A>, leído el 27 de diciembre de 2026. Novia: la mitad central de {NOVIA.length} salones. Prueba e invitada: de menos a más, con pocos salones.</>,
  freshaMadrid: <>Lo que publican los salones en <A href={MAQUILLAJE.urls.Madrid}>Fresha</A>, leído el 27 de diciembre de 2026. Novia: la mitad central de {NOVIA_MADRID.length} salones de Madrid. Prueba e invitada: de menos a más, con pocos salones de Madrid y Barcelona.</>,
  freshaMarbella: <>Lo que publican cuatro salones de Marbella y su zona en <A href={MARBELLA.url}>Fresha</A>, leído el 1 de enero de 2027. Son pocos: tómalo como orientación.</>,
  humor: <>Humor: {CACHES_HUMOR.length} monólogos y actuaciones de humor que contrataron ayuntamientos y otras entidades públicas de Cataluña entre 2023 y 2026, <A href={HUMOR.url}>registro de contratos de la Generalitat</A>. Con IVA. La mitad central, sin contar teatro ni charlas.</>,
  humorMadrid: <>Madrid: <A href={HUMOR.urlMadrid}>contratos menores del Ayuntamiento</A>, con IVA.</>,
  menusComunion: <>Menús: lo que publican {MENUS_COMUNION.length} sitios en su folleto, con IVA, leído el 31 de diciembre de 2026: {MENUS_COMUNION.map((m, i) => <span key={m.id}>{i ? ', ' : ''}<A href={m.url}>{m.nombre}</A> ({m.anio})</span>)}.</>,
  fotoNoche: <>Fotografía: {FOTO_NOCHE.length} encargos de una sola noche o un solo acto que pagaron universidades, ayuntamientos y centros de cultura de Cataluña entre 2023 y 2026, <A href={REGISTRO_CATALUNA}>registro de contratos de la Generalitat</A>. Con IVA. El primer precio es la mitad central.</>,
  azafataActo: <>Una azafata para un acto: tres contratos públicos de Cataluña de 2026, con agencia e IVA: {AZAFATA_ACTO.casos.map((c, i) => <span key={c.url}>{i ? ', ' : ''}<A href={c.url}>{c.que}</A></span>)}.</>,
  fotoComunion: <>Reportaje de comunión: lo habitual según <A href={COMUNION_FOTO.cronoshare.url}>Cronoshare</A>. Gasto medio en fotos: <A href={COMUNION_FOTO.bankinter.url}>Bankinter</A>.</>,
  menusBoda: <>Cubierto: lo que publican tres hoteles en su folleto de bodas, IVA incluido, leído el 31 de diciembre de 2026: {MENUS_BODA.map((m, i) => <span key={m.url}>{i ? ', ' : ''}<A href={m.url}>{m.nombre}, {m.sitio}</A> ({m.anio})</span>)}.</>,
  baile: <>Clase por horas, talleres y actuaciones: contratos de ayuntamientos de Cataluña, con IVA: {[BAILE.hora, BAILE.taller, BAILE.magistral, BAILE.gala, BAILE.fiesta].map((b, i) => <span key={b.url}>{i ? ', ' : ''}<A href={b.url}>{b.que}</A></span>)}. Escuelas: las de Barcelona que recoge <A href={BAILE.urlEscuelas}>Barcelona Urbana</A>, diciembre de 2026.</>,
  fotomaton: <>Tarifas: lo que publican en su web {TARIFAS_FOTOMATON.map((t, i) => <span key={t.url}>{i ? ', ' : ''}<A href={t.url}>{t.nombre}</A> ({t.sitio})</span>)}, leído el 1 de enero de 2027. Pregunta si llevan IVA. Actos públicos: contratos de Cataluña de 2025 y 2026, con IVA: {CONTRATOS_FOTOMATON.map((c, i) => <span key={c.url}>{i ? ', ' : ''}<A href={c.url}>{c.que}</A></span>)}.</>,
  estilista: <>De compras y asesoría: lo que publican en su web {ESTILISTAS.map((t, i) => <span key={t.url}>{i ? ', ' : ''}<A href={t.url}>{t.nombre}</A> ({t.sitio})</span>)}, leído el 1 de enero de 2027. Son tres: tómalo como orientación. Sesión de fotos: dos contratos públicos de Cataluña de 2025, con IVA: {SESION_FOTOS.map((t, i) => <span key={t.url}>{i ? ', ' : ''}<A href={t.url}>{t.que}</A></span>)}.</>,
  calle: <>Zancos: lo que pagaron ayuntamientos de Cataluña en 2025 y 2026, con IVA: {ZANCOS.map((t, i) => <span key={t.url}>{i ? ', ' : ''}<A href={t.url}>{t.que}</A></span>)}. Circo: espectáculos que contrató Esparreguera entre 2024 y 2026, con IVA: {CIRCO.map((t, i) => <span key={t.url}>{i ? ', ' : ''}<A href={t.url}>{t.que}</A></span>)}.</>,
  animadores: <>Animadores y magia para niños: lo que publican <A href={MUSICALES.url}>Animaciones Infantiles Musicales</A> y <A href={CUCHUFLETA.url}>Cuchufleta</A>, en Madrid, leído el 31 de diciembre de 2026. Sin IVA.</>,
  mago: <>Mago: lo habitual según <A href={MAGO.url}>Cronoshare</A>, para cualquier evento.</>,
};

export type FuenteDj = keyof typeof FUENTES;

/** Tabla de precios de las guías de DJ, con sus fuentes debajo. */
export default function PreciosDj({ filas, fuentes, grande = false, children }: {
  filas: { que: string; precio: string }[]; fuentes: FuenteDj[]; grande?: boolean; children?: ReactNode;
}) {
  if (grande) return (
    <>
      <dl className="mb-5">{filas.map((f, i) => (
        <div key={f.que} className="sm:flex items-baseline justify-between gap-6 py-4" style={{ borderTop: i ? '1px solid #E7E2D6' : '4px solid #161412' }}>
          <dt className="text-lg">{f.que}</dt><dd className="text-2xl font-black whitespace-nowrap" style={{ color: '#161412' }}>{f.precio}</dd>
        </div>))}</dl>
      {fuentes.map(k => <p key={k} className="text-sm leading-relaxed mb-3" style={{ color: '#4b5563' }}>{FUENTES[k]}</p>)}
      {children && <div className="mt-5 mb-8">{children}</div>}
    </>
  );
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
