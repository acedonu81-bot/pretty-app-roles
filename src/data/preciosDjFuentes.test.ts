import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MUSICA_BODA, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';

const GUIAS = ['HubDJ', ...['ComoContratarDJ', 'ContratoDJ', 'DJBodaCivil', 'DJBodaVsDiscoteca', 'DJComunion', 'DJCorporativo', 'DJEmpresa',
  'DJErroresBoda', 'DJFiestaPrivada', 'DJResidenteDiscoteca', 'DJTechnoMadrid', 'DiscoMovilComuniones', 'DiscoMovilVerbenas',
  'EmpezarDJPrincipiante'].map(g => `Blog${g}`)];
/** Euros escritos a mano que sí tienen fuente en PreciosDj.tsx. */
const CON_FUENTE = ['350-500 €', '250-900 €', '7.000-35.000 €', 'rara vez más de 300 €'];

describe('guías de DJ: ningún precio sin fuente', () => {
  it.each(GUIAS)('%s no lleva euros ni recargos escritos a mano', g => {
    let s = readFileSync(`src/pages/${g}.tsx`, 'utf8');
    for (const c of CON_FUENTE) s = s.split(c).join('');
    expect(s.match(/\d[\d.]* ?(€|euros)|sobreprecio|\d+-\d+ ?% mayor|\dx más/g)).toBeNull();
  });

  it('la página y su dirección canónica coinciden', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    for (const g of GUIAS) {
      const ruta = app.match(new RegExp(`path="([^"]+)" element=\\{<${g} `))?.[1];
      expect(ruta, g).toBeTruthy();
      const s = readFileSync(`src/pages/${g}.tsx`, 'utf8');
      const slug = ruta!.replace('/blog/', '');
      expect(s.includes(`https://xpeak.es${ruta}"`) || s.includes(`const slug = '${slug}'`) || s.includes(`path: '${ruta}'`), g).toBe(true);
    }
  });

  it('las cifras calculadas salen como se espera', () => {
    expect(rangoDiscoMovil(4)).toBe('310-390 €');
    expect(MUSICA_BODA.zonas).toBe(39);
    expect(soloDjTexto(4)).toContain('200-400 €');
  });
});
