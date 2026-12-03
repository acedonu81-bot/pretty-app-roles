import { describe, expect, it } from 'vitest';
import { decidir, generosQueEncajan, leerDescripcion, type FilaComparativa } from './comparativa';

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

describe('decidir con el reparto escalonado (4 dic 2026)', () => {
  const esc = (horas: number) => ({ ...base, escalonado: { creada: AHORA - horas * H } });

  it('con 2 precios a la hora aún espera: hacen falta 3', () => {
    expect(decidir([fila({}), fila({})], esc(1)).tipo).toBe('nada');
  });

  it('con 3 precios sale ya', () => {
    expect(decidir([fila({}), fila({}), fila({})], esc(1))).toMatchObject({ tipo: 'comparativa', actualizacion: false });
  });

  it('a las 4 h 30 min sale con los que haya, aunque sea uno', () => {
    expect(decidir([fila({}), fila({ status: 'pending', disponible_at: null })], esc(4.4)).tipo).toBe('nada');
    expect(decidir([fila({}), fila({ status: 'pending', disponible_at: null })], esc(4.5))).toMatchObject({ tipo: 'comparativa' });
  });

  it('sin ningún precio no sale nada', () => {
    expect(decidir([fila({ status: 'pending', disponible_at: null })], esc(6)).tipo).toBe('nada');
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
