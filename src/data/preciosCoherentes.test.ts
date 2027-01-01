import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FOTOMATON } from './fotomaton';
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
