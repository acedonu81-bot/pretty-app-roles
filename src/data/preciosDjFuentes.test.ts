import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '@/pages/CityLanding';
import { OCCASIONS } from '@/pages/OccasionLanding';
import { BODA_TOTAL, COMUNION, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';

const GUIAS = ['HubDJ', ...['ComoContratarDJ', 'ContratoDJ', 'DJBodaCivil', 'DJBodaVsDiscoteca', 'DJComunion', 'DJCorporativo', 'DJEmpresa',
  'DJErroresBoda', 'DJFiestaPrivada', 'DJResidenteDiscoteca', 'DJTechnoMadrid', 'DiscoMovilComuniones', 'DiscoMovilVerbenas',
  'EmpezarDJPrincipiante'].map(g => `Blog${g}`)];
/** Euros escritos a mano (descripciones y textos fijos) que sí tienen fuente en
 *  PreciosDj.tsx. Los que son dato se leen de él: si cambia, la prueba avisa. */
const CON_FUENTE = [BODA_TOTAL.media, COMUNION.media, `${COMUNION.cubierto} el cubierto`, '350-500 €', '7.000-35.000 €', 'rara vez más de 300 €'];

const GENERALES = ['HubBodas', 'HubComuniones', 'BodasLanding', 'OccasionLanding', ...['CosteBoda', 'BodaLowCost', 'MusicaBoda', 'MusicaEnVivoBodas', 'SaxofonistaBodas',
  'SaxofonistaEventosPrecio', 'CantanteBodas', 'TecnicoSonido', 'ComunionCosto', 'CateringComuniones', 'FiestaEmpresa', 'OrganizarFiestaEmpresa',
  'EventoEmpresaIdeas', 'ContratarPersonalEvento', 'FiestaVillaIbiza', 'ChecklistEventoSala', 'CenaNavidadEmpresaMadrid', 'StaffDiscoteca',
  'RRPPDiscoteca', 'CuantoCobraPromotorRRPP', 'PromotoresEventos', 'ComoSerPromotorEventos',
  ...['Granada', 'Zaragoza', 'Tenerife', 'Cordoba', 'Murcia', 'Alicante', 'Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Malaga', 'Mallorca'].map(c => `FotografoBoda${c}`),
  'FotografoComunionMadrid', 'FotografoComunionBarcelona', 'AnimadoresInfantiles', 'AnimadoresComunionPrecio'].map(g => `Blog${g}`)];

describe('guías de DJ: ningún precio sin fuente', () => {
  it.each(GUIAS)('%s no lleva euros ni recargos escritos a mano', g => {
    let s = readFileSync(`src/pages/${g}.tsx`, 'utf8');
    for (const c of CON_FUENTE) s = s.split(c).join('');
    expect(s.match(/\d[\d.]* ?(€|euros)|sobreprecio|\d+-\d+ ?% mayor|\dx más/g)).toBeNull();
  });

  it.each(GENERALES)('%s: ni euros a mano ni Bodas.net', g => {
    let s = readFileSync(`src/pages/${g}.tsx`, 'utf8');
    for (const c of CON_FUENTE) s = s.split(c).join('');
    expect(s.match(/\d[\d.]* ?(€|euros)|bodas\.net/gi)).toBeNull();
  });

  it('la página y su dirección canónica coinciden', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    for (const g of GUIAS) {
      const ruta = app.match(new RegExp(`path="([^"]+)" element=\\{<${g} `))?.[1];
      expect(ruta, g).toBeTruthy();
      const s = readFileSync(`src/pages/${g}.tsx`, 'utf8');
      const slug = ruta!.replace('/blog/', '');
      expect(s.includes(`https://xpeak.es${ruta}"`) || s.includes(`const slug = '${slug}'`) || s.includes(`path: '${ruta}'`) || s.includes(`const path = '${ruta}'`), g).toBe(true);
    }
  });

  it('los precios por ocasión usan el nombre real de cada oficio', () => {
    // «Mago» en la tabla y «Mago e Ilusionista» en la página: el precio no salía (27 dic 2026).
    const oficios = Object.values(CATEGORIES).map(c => c.keyword);
    for (const o of Object.values(OCCASIONS)) for (const rol of Object.keys(o.precio)) expect(oficios, `${o.slug}: ${rol}`).toContain(rol);
  });

  it('las cifras calculadas salen como se espera', () => {
    expect(rangoDiscoMovil(4)).toBe('310-390 €');
    expect(rangoDiscoMovil(6)).toBe('470-590 €');
    expect(soloDjTexto(4)).toContain('200-400 €');
  });
});
