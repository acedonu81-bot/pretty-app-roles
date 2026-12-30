// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { elegirParaBusqueda, esTodaEspana } from './mcpBusqueda';

const MADRID = { lat: 40.416782, lng: -3.703507 };
const ALCALA = { lat: 40.481954, lng: -3.363981 };
const TORREJON = { lat: 40.4587767, lng: -3.4793343 };
const SEVILLA = { lat: 37.3886303, lng: -5.9953403 };
const coords = new Map([['madrid', MADRID], ['alcala de henares', ALCALA], ['torrejon de ardoz', TORREJON], ['sevilla', SEVILLA]]);

const pro = (user_id: string, zone: string | null, city_ref: string | null, region: string | null = null, is_flash_active = false) =>
  ({ user_id, zone, city_ref, region, is_flash_active });

const ids = (r: { p: { user_id: string } }[]) => r.map(x => x.p.user_id);

describe('elegirParaBusqueda', () => {
  it('en Torrejón, donde no hay nadie, salen los de Alcalá y Madrid con sus kilómetros, y no los de Sevilla', () => {
    const r = elegirParaBusqueda([pro('madrid', 'Madrid', 'Madrid'), pro('sevilla', 'Sevilla', 'Sevilla'), pro('alcala', 'Alcalá de Henares', 'Madrid')],
      'Torrejón de Ardoz', coords, 10);
    expect(ids(r)).toEqual(['alcala', 'madrid']);
    expect(r[0].km).toBeGreaterThan(5);
    expect(r[0].km).toBeLessThan(15);
    expect(r[1].km).toBeGreaterThan(15);
    expect(r[1].km).toBeLessThan(25);
  });

  it('los de la ciudad van primero y sin kilómetros; los de cerca rellenan', () => {
    const r = elegirParaBusqueda([pro('madrid', 'Madrid', 'Madrid', null, true), pro('alcala', 'Alcalá de Henares', 'Madrid')],
      'Alcalá de Henares', coords, 10);
    expect(ids(r)).toEqual(['alcala', 'madrid']);
    expect(r[0].km).toBeNull();
    expect(r[1].km).toBeGreaterThan(20);
  });

  it('sigue contando como de Madrid quien vive en un pueblo cuya ciudad grande es Madrid', () => {
    const r = elegirParaBusqueda([pro('alcala', 'Alcalá de Henares', 'Madrid')], 'Madrid', coords, 10);
    expect(r).toEqual([{ p: pro('alcala', 'Alcalá de Henares', 'Madrid'), km: null }]);
  });

  it('da igual escribir la ciudad sin tilde', () => {
    expect(ids(elegirParaBusqueda([pro('m', 'Málaga', 'Málaga')], 'malaga', new Map(), 10))).toEqual(['m']);
  });

  it('una comunidad entera encuentra a los de sus ciudades', () => {
    const todos = [pro('se', 'Sevilla', 'Sevilla', 'Andalucía'), pro('ma', 'Madrid', 'Madrid', 'Madrid')];
    expect(ids(elegirParaBusqueda(todos, 'Andalucía', new Map(), 10))).toEqual(['se']);
  });

  it('al buscar una comunidad no rellena con los de fuera, aunque estén cerca de su centro', () => {
    const conCentro = new Map([...coords, ['andalucia', SEVILLA], ['zafra', { lat: 38.42, lng: -6.42 }]]);
    const todos = [pro('se', 'Sevilla', 'Sevilla', 'Andalucía'), pro('za', 'Zafra', 'Zafra', 'Extremadura')];
    expect(ids(elegirParaBusqueda(todos, 'Andalucía', conCentro, 10))).toEqual(['se']);
    expect(ids(elegirParaBusqueda(todos, 'Sevilla', conCentro, 10))).toEqual(['se', 'za']);
  });

  it('buscar en León no trae como de la ciudad a toda Castilla y León', () => {
    expect(elegirParaBusqueda([pro('sa', 'Salamanca', 'Salamanca', 'Castilla y León')], 'León', new Map(), 10)).toEqual([]);
  });

  it('no confunde Palma con Las Palmas', () => {
    expect(elegirParaBusqueda([pro('x', 'Las Palmas de Gran Canaria', null)], 'Palma', new Map(), 10)).toEqual([]);
  });

  it('entre los de la ciudad, primero los que tienen disponibilidad inmediata', () => {
    const r = elegirParaBusqueda([pro('a', 'Madrid', 'Madrid'), pro('b', 'Madrid', 'Madrid', null, true)], 'Madrid', coords, 10);
    expect(ids(r)).toEqual(['b', 'a']);
  });

  it('respeta el máximo', () => {
    const muchos = Array.from({ length: 30 }, (_, i) => pro(String(i), 'Madrid', 'Madrid'));
    expect(elegirParaBusqueda(muchos, 'Torrejón de Ardoz', coords, 10)).toHaveLength(10);
  });

  it('sin ciudad devuelve los que haya, con disponibilidad inmediata primero', () => {
    const r = elegirParaBusqueda([pro('a', 'Madrid', 'Madrid'), pro('b', 'Sevilla', 'Sevilla', null, true)], '', coords, 10);
    expect(ids(r)).toEqual(['b', 'a']);
  });

  it('una ciudad que no está en el mapa y sin nadie no inventa resultados', () => {
    expect(elegirParaBusqueda([pro('a', 'Madrid', 'Madrid')], 'Villainventada', coords, 10)).toEqual([]);
  });
});

describe('esTodaEspana', () => {
  it('reconoce que "España" no es una ciudad', () => {
    expect(['España', 'toda España', ''].map(esTodaEspana)).toEqual([true, true, true]);
    expect(esTodaEspana('Madrid')).toBe(false);
  });
});
