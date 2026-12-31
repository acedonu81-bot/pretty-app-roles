// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { decidir, generosQueEncajan, leerDescripcion, type FilaComparativa, eventoPasado } from './comparativa';

const H = 3600_000;
const AHORA = new Date('2026-12-01T12:00:00Z').getTime();
const iso = (msAtras: number) => new Date(AHORA - msAtras).toISOString();
const fila = (o: Partial<FilaComparativa>): FilaComparativa => ({
  id: Math.random().toString(36), status: 'disponible', disponible_at: iso(10 * 60_000),
  comparativa_at: null, comparativa_recordatorio_at: null, ...o,
});
const base = { ahora: AHORA, contesto: false, fecha: '2026-12-19' };

describe('decidir', () => {
  it('con un solo disponible reciente espera', () => {
    expect(decidir([fila({}), fila({ status: 'pending' })], base).tipo).toBe('nada');
  });
  it('con dos disponibles manda la primera comparativa', () => {
    const d = decidir([fila({}), fila({}), fila({ status: 'pending' })], base);
    expect(d).toMatchObject({ tipo: 'comparativa', actualizacion: false });
    if (d.tipo === 'comparativa') expect(d.ids).toHaveLength(2);
  });
  it('con uno solo, a los 90 min la manda igual', () => {
    expect(decidir([fila({ disponible_at: iso(91 * 60_000) })], base).tipo).toBe('comparativa');
  });
  it('no manda nada si ya contestó o el evento pasó', () => {
    expect(decidir([fila({}), fila({})], { ...base, contesto: true }).tipo).toBe('nada');
    expect(decidir([fila({}), fila({})], { ...base, fecha: '2026-11-20' }).tipo).toBe('nada');
  });
  it('un nuevo disponible tras la comparativa espera 24 h para la actualización', () => {
    const enviada = fila({ comparativa_at: iso(5 * H) });
    expect(decidir([enviada, fila({})], base).tipo).toBe('nada');
    const vieja = fila({ comparativa_at: iso(25 * H) });
    expect(decidir([vieja, fila({})], base)).toMatchObject({ tipo: 'comparativa', actualizacion: true });
  });
  it('recordatorio único a las 24 h, o a las 12 h si el evento es en menos de 7 días', () => {
    expect(decidir([fila({ comparativa_at: iso(13 * H) })], base).tipo).toBe('nada');
    expect(decidir([fila({ comparativa_at: iso(25 * H) })], base).tipo).toBe('recordatorio');
    expect(decidir([fila({ comparativa_at: iso(13 * H) })], { ...base, fecha: '2026-12-04' }).tipo).toBe('recordatorio');
    expect(decidir([fila({ comparativa_at: iso(30 * H), comparativa_recordatorio_at: iso(H) })], base).tipo).toBe('nada');
  });
  it('fecha "Por confirmar" no bloquea', () => {
    expect(decidir([fila({}), fila({})], { ...base, fecha: 'Por confirmar' }).tipo).toBe('comparativa');
  });
});

describe('decidir con el reparto escalonado (18 dic 2026: el primero sale solo)', () => {
  const op = { ...base, escalonado: true };
  const avisada = (extra = {}) => fila({ aviso_premium_at: new Date(AHORA - 10 * 60_000).toISOString(), ...extra });

  it('mientras el primero no ha salido solo, la comparativa no sale', () => {
    expect(decidir([fila({}), fila({})], op)).toMatchObject({ tipo: 'nada', motivo: 'el primero sale solo' });
  });

  it('con el primero ya enviado y nadie más, no sale nada', () => {
    expect(decidir([avisada(), fila({ status: 'pending', disponible_at: null })], op).tipo).toBe('nada');
  });

  it('con el primero enviado y un segundo recién contestado espera', () => {
    expect(decidir([avisada(), fila({ disponible_at: new Date(AHORA - 30 * 60_000).toISOString() })], op).tipo).toBe('nada');
  });

  it('con el primero enviado y 2 más sale ya, solo con esos 2', () => {
    const a = fila({ id: 'a' }), b = fila({ id: 'b' });
    expect(decidir([avisada({ id: 'p' }), a, b], op)).toMatchObject({ tipo: 'comparativa', actualizacion: false, ids: ['a', 'b'] });
  });

  it('con el primero enviado y un segundo que lleva 1 h, sale con ese', () => {
    const seg = fila({ id: 's', disponible_at: new Date(AHORA - 61 * 60_000).toISOString() });
    expect(decidir([avisada({ id: 'p' }), seg], op)).toMatchObject({ tipo: 'comparativa', ids: ['s'] });
  });

  it('sin ningún precio no sale nada', () => {
    expect(decidir([fila({ status: 'pending', disponible_at: null })], op).tipo).toBe('nada');
  });
});

describe('descripción y géneros', () => {
  const desc = '[Personas: 80 a 150] [Horario: 22:30 - 02:30] [Música: Reggaetón y urbano, Remember, disco y pachanga, House y tech house] Cliente particular que busca dj para un evento de tipo Cumpleaños.';
  it('lee estilos y tipo', () => {
    expect(leerDescripcion(desc)).toEqual({
      estilos: ['Reggaetón y urbano', 'Remember', 'disco y pachanga', 'House y tech house'], tipo: 'Cumpleaños',
    });
  });
  it('encaja géneros por palabras y sin tildes', () => {
    const { estilos } = leerDescripcion(desc);
    expect(generosQueEncajan(['Reggaeton', 'Comercial', 'Pachanga', 'Techno'], estilos)).toEqual(['Reggaeton', 'Pachanga']);
  });
});

describe('eventoPasado', () => {
  const dia = (s: string) => new Date(s).getTime();
  it('el día de la fiesta aún no ha pasado; al siguiente, sí', () => {
    expect(eventoPasado('2026-12-19', dia('2026-12-19T22:00:00'))).toBe(false);
    expect(eventoPasado('2026-12-19', dia('2026-12-30T20:25:00'))).toBe(true);
  });
  it('sin fecha no se da por pasada', () => {
    expect(eventoPasado(null, Date.now())).toBe(false);
    expect(eventoPasado('por decidir', Date.now())).toBe(false);
  });
});
