import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TARIFAS, TARIFAS_DJS, TARIFAS_MADRID as M, rangoHoras } from './tarifasDj';

const llms = readFileSync('public/llms.txt', 'utf8');

describe('precios de DJ: una sola cifra en toda la web', () => {
  it('la lista no lleva tarifas por defecto ni vacías', () => {
    expect(TARIFAS.djs).toBe(TARIFAS_DJS.length);
    expect(TARIFAS_DJS.every(t => t >= 10 && t !== 40)).toBe(true);
  });

  it('llms.txt dice lo mismo que el blog y la calculadora', () => {
    expect(llms).toContain(`los ${TARIFAS.djs} DJs que publican su precio en XPEAK cobra entre ${TARIFAS.p25} y ${TARIFAS.p75} € la hora (${TARIFAS.fecha})`);
    expect(llms).toContain(`los ${M.djs} DJs de Madrid que publican su precio en XPEAK cobra entre ${M.p25} y ${M.p75} € la hora, y lo más habitual son ${M.mediana} € (${M.fecha})`);
    expect(llms).toContain(`DJ para cumpleaños: ${rangoHoras(4)} por 4 horas`);
    expect(llms).toContain(`solo el DJ: ${rangoHoras(6)} por 6 horas`);
  });
});
