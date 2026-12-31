import { describe, expect, it } from 'vitest';
import { CACHES_HUMOR, CASOS_HUMOR, HUMOR } from './cachesHumor';
import { AZAFATA_ACTO, CASOS_FOTO, FOTO, FOTO_NOCHE } from './contratosGuias';
import { MENU_COMUNION, MENUS_COMUNION, totalComunion } from './menusComunion';
import { plusNoche } from './preciosOficios';

describe('cachés de humor', () => {
  it('están ordenados y la mitad sale de la lista', () => {
    expect([...CACHES_HUMOR].sort((a, b) => a - b)).toEqual(CACHES_HUMOR);
    expect(HUMOR.mitad).toBe('1.815 €');
    expect(HUMOR.rango).toBe('1.150-2.660 €');
  });
  it('los casos de la pieza son contratos de la lista y llevan enlace', () => {
    CASOS_HUMOR.forEach(c => { expect(CACHES_HUMOR).toContain(c.precio); expect(c.url).toMatch(/^https:\/\/contractaciopublica\.cat\//); });
  });
});

describe('menús de comunión', () => {
  it('la horquilla sale de los seis folletos', () => {
    expect(MENU_COMUNION).toEqual({ adulto: '52,5-89 €', nino: '27-57 €' });
    expect(totalComunion(MENUS_COMUNION[1], 38, 12, 0)).toBe(38 * 60 + 12 * 27);
  });
});

describe('plus de noche en Madrid', () => {
  it('de día no suma nada', () => expect(plusNoche(720, 1080)).toBe(0));
  it('de doce a dos suma un 25 % de dos horas', () => expect(plusNoche(1200, 1560)).toBeCloseTo((2 * 0.01 + 2 * 0.25) * 1250.91 / 160, 5));
  it('con cinco horas de noche cuenta el turno entero', () => expect(plusNoche(1200, 1620)).toBeCloseTo(7 * 0.25 * 1250.91 / 160, 5));
});

describe('contratos de fotos y azafatas', () => {
  it('la lista está ordenada y la horquilla sale de ella', () => {
    expect([...FOTO_NOCHE].sort((a, b) => a - b)).toEqual(FOTO_NOCHE);
    expect(FOTO).toMatchObject({ rango: '160-430 €', mitad: '260 €' });
  });
  it('cada caso enlaza a su contrato', () => {
    [...CASOS_FOTO, ...AZAFATA_ACTO.casos, { url: AZAFATA_ACTO.urlArco }].forEach(c => expect(c.url).toMatch(/^https:\/\/contractaciopublica\.cat\/ca\/detall-publicacio\/[0-9a-f-]{36}\/\d+$/));
  });
});
