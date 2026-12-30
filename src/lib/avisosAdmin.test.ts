// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { cobroSinVer, premioPendiente } from './avisosAdmin';

const mov = (tipo: string, fecha: string) => ({ tipo, fecha });

describe('cobroSinVer', () => {
  it('avisa si hay un cobro y nunca se ha visto', () => {
    expect(cobroSinVer([mov('cobro', '2026-12-01T16:00:00Z')], null)).toBe(true);
  });
  it('se apaga cuando ya se ha visto', () => {
    expect(cobroSinVer([mov('cobro', '2026-12-01T16:00:00Z')], '2026-12-07T10:00:00Z')).toBe(false);
  });
  it('vuelve a avisar con un cobro posterior', () => {
    expect(cobroSinVer([mov('cobro', '2027-01-01T16:00:00Z')], '2026-12-07T10:00:00Z')).toBe(true);
  });
  it('devoluciones y rechazos no sacan billetes', () => {
    expect(cobroSinVer([mov('devolucion', '2027-01-01T00:00:00Z'), mov('fallido', '2027-01-01T00:00:00Z')], null)).toBe(false);
  });
});

const cobro = (fecha: string, importe = 1999, nombre: string | null = 'DJ Marta', user_id = 'u1') =>
  ({ tipo: 'cobro', fecha, importe, persona: { user_id, nombre, email: 'x@example.com' } });
const AHORA = new Date('2026-12-11T14:00:00Z');
const subs = [{ user_id: 'u1', plan: 'starter' }, { user_id: 'u2', plan: 'business' }];

describe('premioPendiente', () => {
  it('nunca celebra cobros antiguos, aunque no haya ninguna marca de visto', () => {
    const ahora = new Date('2026-12-12T10:00:00Z');
    expect(premioPendiente([cobro('2026-12-01T16:18:10Z'), cobro('2026-11-23T10:52:00Z')], subs, [null, null], ahora)).toBeNull();
  });
  it('sí celebra uno de hace unas horas', () => {
    const ahora = new Date('2026-12-12T10:00:00Z');
    expect(premioPendiente([cobro('2026-12-12T07:00:00Z')], subs, [null, null], ahora)).toMatchObject({ quien: 'DJ Marta' });
  });
  it('celebra un cobro nuevo con importe en euros, plan y nombre', () => {
    expect(premioPendiente([cobro('2026-12-11T10:00:00Z')], subs, [null, null], AHORA)).toEqual(
      { importe: 19.99, plan: 'Plan Profesional', quien: 'DJ Marta', hasta: '2026-12-11T10:00:00Z' });
  });
  it('no repite lo ya celebrado ni lo ya mirado en Cobros', () => {
    const movs = [cobro('2026-12-11T10:00:00Z')];
    expect(premioPendiente(movs, subs, [null, '2026-12-11T10:00:00Z'], AHORA)).toBeNull();
    expect(premioPendiente(movs, subs, ['2026-12-11T12:00:00Z', null], AHORA)).toBeNull();
  });
  it('con varios pendientes suma y cuenta, y marca hasta el más reciente', () => {
    const movs = [cobro('2026-12-11T10:00:00Z'), cobro('2026-12-11T11:00:00Z', 3999, 'Sala Sol', 'u2')];
    expect(premioPendiente(movs, subs, [null, null], AHORA)).toEqual(
      { importe: 59.98, plan: '2 cobros nuevos', quien: 'Sala Sol y 1 más', hasta: '2026-12-11T11:00:00Z' });
  });
  it('devoluciones y rechazos no sacan la máquina', () => {
    expect(premioPendiente([{ ...cobro('2026-12-11T10:00:00Z'), tipo: 'fallido' }], subs, [null, null], AHORA)).toBeNull();
  });
  it('sin ficha de la persona sigue celebrando', () => {
    expect(premioPendiente([{ ...cobro('2026-12-11T10:00:00Z'), persona: null }], subs, [null, null], AHORA))
      .toMatchObject({ plan: 'Suscripción XPEAK', quien: 'Cliente nuevo' });
  });
});
