import { describe, expect, it } from 'vitest';
import { ANIMACION_CALLE, CIRCO, ZANCOS } from './animacionCalle';
import { CACHES_HUMOR, CASOS_HUMOR, HUMOR } from './cachesHumor';
import { BAILE } from './clasesDeBaile';
import { AZAFATA_ACTO, CASOS_FOTO, FOTO, FOTO_NOCHE } from './contratosGuias';
import { DIECIOCHO, MARGEN, TEMAS_ARROZ } from './temasArroz';
import { ORDEN_CANTO, silabas, VERSOS } from './coplaJota';
import { COMPRAS, SESION } from './estilistas';
import { CONTRATOS_FOTOMATON, FOTOMATON } from './fotomaton';
import { MENU_COMUNION, MENUS_COMUNION, totalComunion } from './menusComunion';
import { BARRA, cuentaBarra, MENU_BODA, MENUS_BODA, textoMenuBoda } from './menusBoda';
import { alosDiecisiete, NUMEROS_UNO } from './numerosUno';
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

describe('menús de boda', () => {
  it('las horquillas salen de los folletos', () => {
    expect(MENU_BODA).toEqual({ sinBarra: '92-110 €', conBarra: '125-140 €', granHotel: '170-190 €', ibiza: '120-150 €' });
    MENUS_BODA.forEach(m => expect(m.url).toMatch(/^https:\/\/.+\.pdf$/));
    expect(textoMenuBoda).toContain('de 12.500 a 14.000 €');
  });
  it('la barra compara cien invitados con tacos de diez', () => {
    expect(cuentaBarra(100, 2, 1)).toEqual({ libre: 2000, tickets: 1650 });
    expect(cuentaBarra(25, 1, 1)).toEqual({ libre: 500, tickets: 30 * (BARRA.combinado + BARRA.cerveza) });
  });
});

describe('precios de baile', () => {
  it('cada precio por sesión es el total entre las sesiones', () => {
    [BAILE.hora, BAILE.taller, BAILE.magistral].forEach(b => expect(`${Math.round(b.total / b.sesiones)} €`).toBe(b.precio));
  });
});

describe('números uno por año', () => {
  it('hay uno por año, sin huecos ni repetidos', () => {
    const anios = Object.keys(NUMEROS_UNO).map(Number);
    expect(anios).toEqual(Array.from({ length: 52 }, (_, i) => 1974 + i));
    expect(new Set(Object.values(NUMEROS_UNO).map(([c]) => c)).size).toBe(52);
  });
  it('quien cumple 40 en 2027 tenía 17 en 2004', () => expect(alosDiecisiete(40)).toMatchObject({ anio: 2004, artista: 'O-Zone' }));
});

describe('fotomatón', () => {
  it('las horquillas salen de las tarifas publicadas', () => {
    expect(FOTOMATON).toEqual({ dos: '250-396 €', tres: '300-490 €', giro: '400-490 €', extra: '50-94 €', publicos: '424-800 €' });
  });
  it('los contratos van de menos a más y enlazan al registro', () => {
    expect([...CONTRATOS_FOTOMATON].sort((a, b) => a.precio - b.precio)).toEqual(CONTRATOS_FOTOMATON);
    CONTRATOS_FOTOMATON.forEach(c => expect(c.url).toMatch(/^https:\/\/contractaciopublica\.cat\/ca\/detall-publicacio\/[0-9a-f-]{36}\/\d+$/));
  });
});

describe('dieciocho minutos de arroz', () => {
  it('hay varias formas de clavarlo', () => {
    let clavadas = 0;
    for (let m = 1; m < 1 << TEMAS_ARROZ.length; m++) if (TEMAS_ARROZ.reduce((s, t, i) => s + (m >> i & 1 ? t.s : 0), -DIECIOCHO) ** 2 <= MARGEN ** 2) clavadas++;
    expect(clavadas).toBeGreaterThan(10);
  });
});

describe('copla de jota', () => {
  const junto = (t: string) => t.toLowerCase().replace(/[^a-záéíóúñü]/g, '');
  it('los cortes reproducen el verso y cada hueco tiene dos versos de ocho', () => {
    VERSOS.forEach(h => { h.forEach(v => expect(junto(v.cortes)).toBe(junto(v.texto))); expect(h.filter(v => silabas(v) === 8)).toHaveLength(2); });
  });
  it('se empieza con algo que arreglar y hay dos rimas que funcionan', () => {
    VERSOS.forEach(h => expect(silabas(h[0])).not.toBe(8));
    expect(VERSOS[1].filter(v => silabas(v) === 8).map(v => v.rima).sort()).toEqual(VERSOS[3].filter(v => silabas(v) === 8).map(v => v.rima).sort());
    expect(ORDEN_CANTO).toHaveLength(7);
  });
});

describe('zancos, circo y estilismo', () => {
  it('las horquillas salen de los contratos y las tarifas', () => {
    [ZANCOS, CIRCO].forEach(l => expect(l.map(x => x.precio)).toEqual([...l.map(x => x.precio)].sort((a, b) => a - b)));
    expect(ANIMACION_CALLE).toEqual({ zancos: '605-2.178 €', circo: '871-3.300 €' });
    expect([COMPRAS, SESION]).toEqual(['158-180 €', '653-666 €']);
  });
});
