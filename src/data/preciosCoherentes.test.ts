import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cuenta200Gramos, cuentaAsturias } from './foodTruck';
import { FOTOMATON } from './fotomaton';
import { REFERENCIA, respuestaPrecioOficio } from './precioOficio';
import { presupuestosDjTexto } from './presupuestosDj';
import { CUCHUFLETA, MUSICALES } from './preciosAnimadores';
import { MAGIA_SALON } from './preciosBodaSueltos';
import { BODA_TOTAL, MAGO, rangoDiscoMovil } from './preciosDjFuentes';
import { DIEZ_HORAS, MEDIA_ESPANA } from './preciosFotografo';
import { PARTE_CATERING, PRECIOS_BODA, numeros } from './presupuestoBoda';
import { rangoHoras } from './tarifasDj';

const leer = (f: string) => readFileSync(f, 'utf8');
const llms = leer('public/llms.txt');

describe('llms.txt da los mismos precios que las guías que enlaza', () => {
  it('mago', () => {
    expect(llms).toContain(`Mago para un cumpleaños infantil (45-60 min): ${MAGO.rango}`);
    expect(llms).toContain(`Magia de salón (30-60 min): ${MAGIA_SALON}`);
  });
  it('fotógrafo y fotomatón', () => {
    expect(llms).toContain(`Fotógrafo de boda: ${MEDIA_ESPANA} de media y ${DIEZ_HORAS} por 10 horas`);
    expect(llms).toContain(`${FOTOMATON.dos} por 2 horas y ${FOTOMATON.tres} por 3`);
  });
  it('animador: dos horas en las dos empresas de Madrid', () => {
    const [uno, dos, tres] = MUSICALES.dosHoras, c = CUCHUFLETA.horas[2];
    expect(uno).toBe(c[0]);
    expect(llms).toContain(`${uno} € con un animador, ${dos}-${c[1]} € con dos y ${tres}-${c[2]} € con tres`);
  });
});

describe('calculadora de boda: las mismas cifras que el blog', () => {
  it('DJ y disco móvil, seis horas', () => {
    expect(`${PRECIOS_BODA.dj.join('-')} €`).toBe(rangoHoras(6));
    expect(`${PRECIOS_BODA.discomovil.join('-')} €`).toBe(rangoDiscoMovil(6));
  });
  it('todos los rangos son números y van de menos a más', () => {
    Object.values(PRECIOS_BODA).forEach(r => { expect(r).toHaveLength(2); expect(r[0]).toBeGreaterThan(0); expect(r[1]).toBeGreaterThan(r[0]); });
    expect(numeros('1.300-1.700 €')).toEqual([1300, 1700]);
    expect(numeros('14,50-23,75 €')).toEqual([14.5, 23.75]);
  });
  it('el catering de la boda media', () => {
    expect(PARTE_CATERING).toBe(22);
    expect(PRECIOS_BODA.catering[0] * BODA_TOTAL.invitados).toBeGreaterThan(BODA_TOTAL.cateringNum * 0.98);
  });
});

describe('sin precios escritos a mano', () => {
  it.each(['HubStaff', 'HubFotografia', 'BlogFotografoConseguirClientes'])('%s', p => {
    const a_mano = leer(`src/pages/${p}.tsx`).match(/\d[\d.]* ?€/g) ?? [];
    expect(a_mano.filter(x => x !== '30€' && x !== '960€')).toEqual([]);
  });
});

describe('páginas de contratar: el precio sale de las guías', () => {
  it('cada referencia lleva cifra y una guía que existe', () => {
    const rutas = leer('src/App.tsx');
    Object.entries(REFERENCIA).forEach(([oficio, r]) => {
      expect(r.valor, oficio).toMatch(/\d.*€/);
      expect(r.texto, oficio).not.toMatch(/undefined|NaN|\.\./);
      expect(rutas, oficio).toContain(`path="${r.guia}"`);
    });
  });
  it('mago en Madrid: el mismo precio que la guía y dice que no es de la ciudad', () => {
    const r = respuestaPrecioOficio('mago', 'Mago', 'Madrid', null);
    expect(r).toContain(MAGO.rango);
    expect(r).toContain('aún no hay bastantes tarifas de Madrid');
  });
  it('con cinco tarifas manda la de la ciudad; sin fuente no hay cifra', () => {
    const st = { n: 6, min: 50, max: 200, p25: 60, p75: 90, tipico: 75 };
    expect(respuestaPrecioOficio('mago', 'Mago', 'Madrid', st)).toContain('60 y 90 €');
    expect(respuestaPrecioOficio('vestuario', 'Estilista', 'Madrid', null)).not.toMatch(/\d/);
  });
  it('presupuestos reales de DJ: llms.txt dice lo mismo que la guía', () => {
    expect(llms).toContain(presupuestosDjTexto);
  });
  it('food truck: las cuentas salen de la tarifa', () => {
    expect([cuenta200Gramos(50), cuenta200Gramos(100), cuentaAsturias(100)]).toEqual([1220, 1770, 1500]);
  });
});

it('ninguna página pública cita a Bodas.net', () => {
  ['src/pages/BlogFoodTruckPrecio.tsx', 'src/pages/BlogFotografoBoda.tsx', 'src/pages/CategoryLanding.tsx', 'src/components/blog-foodtruck/Piezas.tsx']
    .forEach(f => expect(leer(f), f).not.toMatch(/bodas\.net/i));
});

it('CATEGORY_DATA no usa constantes: prerender-meta.mjs lo lee como texto y sin ellas no se construye la web', () => {
  const src = leer('src/pages/CategoryLanding.tsx'), i = src.indexOf('export const CATEGORY_DATA');
  const literal = src.slice(src.indexOf('{', src.indexOf('=', i)), src.indexOf('\n};', i) + 2);
  expect(() => new Function(`return (${literal})`)()).not.toThrow();
});
