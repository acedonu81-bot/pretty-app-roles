// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { MAX_SIN_CONFIRMAR, decidirRelevo, planReparto, todosHanDichoQueNo, VENTAJA_PREMIUM_MS, PLAZO_RELEVO_MS, FIN_RELEVOS_MS, type EstadoSolicitud, type FilaSolicitud } from './repartoEscalonado';

const e = (id: string, premium = false) => ({ user_id: id, premium });

describe('planReparto', () => {
  it('con Premium: él ahora, el resto de los 5 después y los demás de suplentes', () => {
    const p = planReparto([e('P', true), e('a'), e('b'), e('c'), e('d'), e('s1'), e('s2')], true);
    expect(p).toEqual({ ahora: ['P'], diferidos: ['a', 'b', 'c', 'd'], suplentes: ['s1', 's2'] });
  });

  it('sin Premium: los 5 a la vez, con suplentes', () => {
    const p = planReparto([e('a'), e('b'), e('c'), e('d'), e('f'), e('s1')], true);
    expect(p).toEqual({ ahora: ['a', 'b', 'c', 'd', 'f'], diferidos: [], suplentes: ['s1'] });
  });

  it('con el interruptor apagado: como antes, los 5 a la vez y sin suplentes', () => {
    const p = planReparto([e('P', true), e('a'), e('b'), e('c'), e('d'), e('s1')], false);
    expect(p).toEqual({ ahora: ['P', 'a', 'b', 'c', 'd'], diferidos: [], suplentes: [] });
  });

  it('un Premium que no entra en los 5 no tiene ventaja', () => {
    const p = planReparto([e('a'), e('b'), e('c'), e('d'), e('f'), e('P', true)], true);
    expect(p.ahora).toEqual(['a', 'b', 'c', 'd', 'f']);
    expect(p.suplentes).toEqual(['P']);
  });
});

// 14 dic 2026: sin confirmar el correo, la solicitud va como mucho a 3.
// 25 dic 2026: con suplentes, para que un "no" o el silencio no dejen al cliente con menos.
describe('planReparto sin confirmar el correo', () => {
  it('como mucho 3 a la vez y los demás de suplentes', () => {
    const todos = [e('P', true), e('a'), e('b'), e('c'), e('d'), e('s1')];
    expect(planReparto(todos, true, MAX_SIN_CONFIRMAR)).toEqual({ ahora: ['P'], diferidos: ['a', 'b'], suplentes: ['c', 'd', 's1'] });
    expect(planReparto([...todos, e('s2')], true, MAX_SIN_CONFIRMAR).suplentes).toEqual(['c', 'd', 's1']);
    expect(planReparto(todos, false, MAX_SIN_CONFIRMAR)).toEqual({ ahora: ['P', 'a', 'b'], diferidos: [], suplentes: [] });
  });

  it('el Premium sigue yendo primero y solo él al momento', () => {
    const p = planReparto([e('P1', true), e('P2', true), e('a'), e('b')], true, MAX_SIN_CONFIRMAR);
    expect(p).toEqual({ ahora: ['P1', 'P2'], diferidos: ['a'], suplentes: ['b'] });
  });

  it('como mucho 3 suplentes: nunca más de 6 profesionales por un correo sin confirmar', () => {
    const muchos = Array.from({ length: 20 }, (_, i) => e(`x${i}`));
    expect(planReparto(muchos, true, MAX_SIN_CONFIRMAR).suplentes).toHaveLength(3);
    expect(planReparto(muchos, true).suplentes).toHaveLength(10);
  });
});

const T0 = Date.UTC(2026, 11, 3, 10);
const fila = (id: string, status: string, minutos = 0): FilaSolicitud =>
  ({ id, professional_user_id: `u-${id}`, status, created_at: new Date(T0 + minutos * 60_000).toISOString() });
const estado = (filas: FilaSolicitud[], extra: Partial<EstadoSolicitud> = {}): EstadoSolicitud => ({
  filas, creada: T0, ahora: T0 + PLAZO_RELEVO_MS + 60_000, contesto: false, cerrada: false,
  diferidosPendientes: 0, quedanSuplentes: 3, ...extra,
});

describe('decidirRelevo', () => {
  it('a las 2 h, el que no ha contestado deja el hueco a un suplente', () => {
    const r = decidirRelevo(estado([fila('1', 'disponible'), fila('2', 'pending'), fila('3', 'rejected', 5),
      fila('4', 'disponible'), fila('5', 'disponible')]));
    // 2 sin contestar → relevo; 3 dijo que no → su hueco también se llena.
    expect(r).toEqual({ relevar: ['2'], entran: 2 });
  });

  it('si alguien dice que no, su hueco se llena sin esperar a las 2 h', () => {
    const r = decidirRelevo(estado([fila('1', 'pending'), fila('2', 'rejected'), fila('3', 'pending'), fila('4', 'pending'), fila('5', 'pending')],
      { ahora: T0 + 20 * 60_000 }));
    expect(r).toEqual({ relevar: [], entran: 1 });
  });

  it('antes de las 2 h no se toca a nadie', () => {
    const r = decidirRelevo(estado([fila('1', 'pending', 0)], { ahora: T0 + PLAZO_RELEVO_MS - 60_000 }));
    expect(r.relevar).toEqual([]);
  });

  it('el que entró de relevo tiene sus propias 2 h', () => {
    const r = decidirRelevo(estado([fila('1', 'cancelled'), fila('2', 'pending', 100)], { quedanSuplentes: 2 }));
    expect(r.relevar).toEqual([]);
  });

  it('sin suplentes no se le quita el hueco a nadie', () => {
    const r = decidirRelevo(estado([fila('1', 'pending')], { quedanSuplentes: 0 }));
    expect(r).toMatchObject({ relevar: [], entran: 0 });
  });

  it('con 5 vivos y suplentes de sobra, solo se relevan los que no contestan', () => {
    const r = decidirRelevo(estado([fila('1', 'disponible'), fila('2', 'disponible'), fila('3', 'pending'), fila('4', 'pending'), fila('5', 'disponible')], { quedanSuplentes: 5 }));
    expect(r).toEqual({ relevar: ['3', '4'], entran: 2 });
  });

  it('los que van detrás del Premium cuentan como hueco ocupado', () => {
    const r = decidirRelevo(estado([fila('P', 'disponible')], { diferidosPendientes: 4, ahora: T0 + 10 * 60_000 }));
    expect(r).toMatchObject({ relevar: [], entran: 0 });
  });

  it('nada si el cliente ya contestó, si la cerró o si han pasado 48 h', () => {
    const f = [fila('1', 'pending')];
    expect(decidirRelevo(estado(f, { contesto: true })).entran).toBe(0);
    expect(decidirRelevo(estado(f, { cerrada: true })).entran).toBe(0);
    expect(decidirRelevo(estado(f, { ahora: T0 + FIN_RELEVOS_MS + 1 })).entran).toBe(0);
  });
});

describe('decidirRelevo con tope de 3 (sin confirmar el correo)', () => {
  it('el hueco de un "no" lo llena uno, no hasta 5', () => {
    const r = decidirRelevo(estado([fila('1', 'disponible'), fila('2', 'rejected'), fila('3', 'pending')],
      { tope: MAX_SIN_CONFIRMAR, ahora: T0 + 20 * 60_000 }));
    expect(r).toEqual({ relevar: [], entran: 1 });
  });

  it('a las 2 h de silencio entra otro en su lugar', () => {
    const r = decidirRelevo(estado([fila('1', 'disponible'), fila('2', 'disponible'), fila('3', 'pending')], { tope: MAX_SIN_CONFIRMAR }));
    expect(r).toEqual({ relevar: ['3'], entran: 1 });
  });

  it('con 3 que han dicho que sí no entra nadie más', () => {
    const r = decidirRelevo(estado([fila('1', 'disponible'), fila('2', 'disponible'), fila('3', 'disponible')], { tope: MAX_SIN_CONFIRMAR }));
    expect(r).toMatchObject({ relevar: [], entran: 0 });
  });
});

describe('ventaja Premium', () => {
  it('dura 2 horas', () => {
    expect(VENTAJA_PREMIUM_MS).toBe(2 * 3_600_000);
  });

  it('si el Premium dice que no puede, los demás no esperan', () => {
    expect(todosHanDichoQueNo([fila('P', 'rejected')])).toBe(true);
    expect(todosHanDichoQueNo([fila('P', 'pending')])).toBe(false);
    expect(todosHanDichoQueNo([fila('P', 'rejected'), fila('Q', 'disponible')])).toBe(false);
    expect(todosHanDichoQueNo([])).toBe(false);
  });
});
