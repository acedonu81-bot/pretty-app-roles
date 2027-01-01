// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
vi.mock('./whatsapp.ts', () => ({ enviarWhatsApp: vi.fn() }));
import { cuandoCierra, decidirCierre, diaCierre, horaDeAvisar, textoRecordatorio, type FilaCierre } from './cierreSolicitud';
import { decidir } from './comparativa';

const H = 3_600_000, D = 24 * H;
const AHORA = Date.parse('2027-02-10T12:00:00Z');
const iso = (atras: number) => new Date(AHORA - atras).toISOString();
const fila = (o: Partial<FilaCierre> = {}): FilaCierre => ({
  id: Math.random().toString(36), status: 'disponible', comparativa_at: null, comparativa_recordatorio_at: null,
  aviso_premium_at: null, recordatorio2_at: null, cerrada_at: null, ...o,
});
const base = { ahora: AHORA, contesto: false, fecha: '2027-05-01' };

describe('decidirCierre', () => {
  const recordada = (horas: number, o = {}) => fila({ comparativa_at: iso(horas * H), comparativa_recordatorio_at: iso((horas - 24) * H), ...o });
  it('a las 72 h del último precio, segundo recordatorio; antes, no', () => {
    expect(decidirCierre([recordada(71)], base).tipo).toBe('nada');
    const d = decidirCierre([recordada(72)], base);
    expect(d).toMatchObject({ tipo: 'recordar', cierra: AHORA + 4 * D });
  });
  it('uno solo, y nunca sin el primero', () => {
    expect(decidirCierre([recordada(90, { recordatorio2_at: iso(H) })], base).tipo).toBe('nada');
    expect(decidirCierre([fila({ comparativa_at: iso(90 * H) })], base).tipo).toBe('nada');
  });
  it('vale también cuando solo hay un precio, el que salió solo', () => {
    expect(decidirCierre([fila({ aviso_premium_at: iso(73 * H), comparativa_recordatorio_at: iso(49 * H) })], base).tipo).toBe('recordar');
  });
  it('a los 7 días se cierra; un precio nuevo vuelve a contar desde cero', () => {
    expect(decidirCierre([recordada(7 * 24 - 1, { recordatorio2_at: iso(4 * D) })], base).tipo).toBe('nada');
    expect(decidirCierre([recordada(7 * 24, { recordatorio2_at: iso(4 * D) })], base).tipo).toBe('cerrar');
    expect(decidirCierre([recordada(7 * 24, { recordatorio2_at: iso(4 * D) }), fila({ comparativa_at: iso(2 * D) })], base).tipo).toBe('nada');
  });
  it('si contestó, no hay precios enviados o ya está cerrada, nada', () => {
    expect(decidirCierre([recordada(200)], { ...base, contesto: true }).tipo).toBe('nada');
    expect(decidirCierre([fila()], base).tipo).toBe('nada');
    expect(decidirCierre([fila({ status: 'pending' })], base).tipo).toBe('nada');
    expect(decidirCierre([recordada(200, { cerrada_at: iso(D) })], base).tipo).toBe('nada');
  });
  it('de noche espera a la mañana', () => {
    expect(horaDeAvisar(Date.parse('2027-02-10T07:59:00Z'))).toBe(false);
    expect(horaDeAvisar(Date.parse('2027-02-10T08:00:00Z'))).toBe(true);
    expect(horaDeAvisar(Date.parse('2027-02-10T21:00:00Z'))).toBe(false);
    const noche = Date.parse('2027-02-10T02:00:00Z');
    expect(decidirCierre([fila({ comparativa_at: new Date(noche - 8 * D).toISOString() })], { ...base, ahora: noche }).tipo).toBe('nada');
  });
  it('con la fiesta cerca se adelanta: se cierra la víspera y recuerda un día antes', () => {
    const fecha = '2027-02-13';
    const cierra = cuandoCierra(AHORA - 2 * D, fecha)!;
    expect(new Date(cierra).toISOString().slice(0, 10)).toBe('2027-02-12');
    const f = fila({ comparativa_at: iso(2 * D), comparativa_recordatorio_at: iso(36 * H) });
    expect(decidirCierre([f], { ...base, fecha, ahora: cierra - D + H }).tipo).toBe('recordar');
    expect(decidirCierre([f], { ...base, fecha, ahora: cierra + H }).tipo).toBe('cerrar');
  });
  it('siempre deja un día para contestar; si la fiesta llega antes, no se cierra', () => {
    expect(cuandoCierra(AHORA, '2027-02-12')).toBe(AHORA + D);
    expect(cuandoCierra(AHORA, '2027-02-11')).toBeNull();
    expect(cuandoCierra(AHORA, '2027-02-10')).toBeNull();
    expect(cuandoCierra(AHORA, 'Por confirmar')).toBe(AHORA + 7 * D);
  });
});

describe('primer recordatorio con un solo precio', () => {
  const f = { ...fila({ aviso_premium_at: iso(25 * H) }), disponible_at: iso(25 * H) };
  it('ahora sale a las 24 h, pero solo en solicitudes nuevas', () => {
    const o = { ahora: AHORA, contesto: false, fecha: base.fecha, escalonado: true };
    expect(decidir([f], { ...o, recordarPrimero: true }).tipo).toBe('recordatorio');
    expect(decidir([f], o).tipo).toBe('nada');
    expect(decidir([{ ...f, aviso_premium_at: iso(23 * H) }], { ...o, recordarPrimero: true }).tipo).toBe('nada');
    expect(decidir([{ ...f, comparativa_recordatorio_at: iso(H) }], { ...o, recordarPrimero: true }).tipo).toBe('nada');
  });
});

describe('el primero sale solo y los demás, comparados', () => {
  it('a las 24 h toca recordatorio, no un «ya son 3» sin nadie nuevo', () => {
    const f = (o: Partial<FilaCierre>) => ({ ...fila(o), disponible_at: iso(26 * H) });
    const filas = [f({ aviso_premium_at: iso(26 * H) }), f({ comparativa_at: iso(25 * H) }), f({ comparativa_at: iso(25 * H) })];
    const o = { ahora: AHORA, contesto: false, fecha: base.fecha, escalonado: true };
    expect(decidir(filas, o).tipo).toBe('recordatorio');
    expect(decidir([...filas, f({})], o)).toMatchObject({ tipo: 'comparativa', actualizacion: true });
  });
});

describe('textos', () => {
  const dia = Date.parse('2027-09-22T12:00:00Z');
  it('dice quién espera y qué día se cierra, y cabe en la plantilla', () => {
    expect(textoRecordatorio(['Jonny'], dia)).toBe('Jonny espera tu respuesta. Si no contestas antes del 22 de septiembre, cerramos la solicitud');
    expect(textoRecordatorio(['Jonny', 'Alvany', 'Djjaf'], dia)).toMatch(/^Jonny y 2 más esperan/);
    expect(textoRecordatorio(['Un nombre artístico larguísimo de verdad', 'b', 'c'], dia).length).toBeLessThanOrEqual(120);
    expect(diaCierre(dia)).toBe('miércoles 22 de septiembre');
  });
});
