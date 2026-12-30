// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { validarBorrador, mensajeError, fiestasDelFinde, TIPOS_ANUNCIO, type Anuncio , circulosDeFiestas } from './tablon';

const b = { tipo: 'trabajo', titulo: 'Busco DJ sábado', texto: 'De 23 a 3 h', ciudad: 'Madrid', fecha: '2030-01-12' } as const;

describe('validarBorrador', () => {
  it('acepta un trabajo completo', () => expect(validarBorrador(b, '2030-01-10')).toBeNull());
  it('rechaza teléfono en un trabajo', () => expect(validarBorrador({ ...b, texto: 'llama al 612 345 678' }, '2030-01-10')).toMatch(/contacto/i));
  it('rechaza @usuario en el título de un trabajo', () => expect(validarBorrador({ ...b, titulo: 'Escríbeme @djalex' }, '2030-01-10')).toMatch(/contacto/i));
  it('pide fecha en un evento', () => expect(validarBorrador({ ...b, tipo: 'evento', fecha: '' }, '2030-01-10')).toMatch(/fecha/i));
  it('no admite fecha pasada', () => expect(validarBorrador(b, '2030-01-13')).toMatch(/pasad/i));
  it('equipo no necesita fecha', () => expect(validarBorrador({ ...b, tipo: 'equipo', fecha: '' }, '2030-01-10')).toBeNull());
  it('título demasiado corto', () => expect(validarBorrador({ ...b, titulo: 'DJ' }, '2030-01-10')).toMatch(/título/i));
  it('pide ciudad', () => expect(validarBorrador({ ...b, ciudad: ' ' }, '2030-01-10')).toMatch(/ciudad/i));
});

describe('mensajeError', () => {
  it('traduce requiere_plan', () => expect(mensajeError('requiere_plan')).toMatch(/Profesional/));
  it('encuentra el código dentro del mensaje de Postgres', () => expect(mensajeError('ERROR: sin_rol')).toMatch(/perfil/i));
  it('mensaje genérico para lo desconocido', () => expect(mensajeError('xyz')).toMatch(/inténtalo/i));
});

describe('TIPOS_ANUNCIO', () => {
  it('solo Trabajo es de pago', () => expect(TIPOS_ANUNCIO.filter(t => t.dePago).map(t => t.id)).toEqual(['trabajo']));
});

const ev = (id: string, fecha: string, tipo: Anuncio['tipo'] = 'evento') => ({ id, tipo, fecha_evento: fecha } as Anuncio);

describe('fiestasDelFinde', () => {
  // 2030-01-07 es lunes
  it('el lunes devuelve los eventos del viernes al domingo siguientes', () => {
    const r = fiestasDelFinde([ev('a', '2030-01-11'), ev('b', '2030-01-14'), ev('c', '2030-01-13'), ev('d', '2030-01-09')], new Date('2030-01-07T10:00:00'));
    expect(r.map(x => x.id)).toEqual(['a', 'c']);
  });
  it('el domingo incluye los de hoy', () => {
    expect(fiestasDelFinde([ev('a', '2030-01-13')], new Date('2030-01-13T10:00:00')).map(x => x.id)).toEqual(['a']);
  });
  it('solo eventos y como mucho 3', () => {
    const l = [ev('t', '2030-01-11', 'trabajo'), ev('1', '2030-01-11'), ev('2', '2030-01-12'), ev('3', '2030-01-12'), ev('4', '2030-01-13')];
    expect(fiestasDelFinde(l, new Date('2030-01-07T10:00:00')).map(x => x.id)).toEqual(['1', '2', '3']);
  });
});

describe('circulosDeFiestas', () => {
  const f = (id: string, autor: string, fecha: string) => ({ id, tipo: 'evento', autor_id: autor, fecha_evento: fecha }) as any;
  it('una por autor, solo los próximos 7 días, por fecha', () => {
    const r = circulosDeFiestas([f('c', 'u2', '2030-01-09'), f('a', 'u1', '2030-01-08'), f('b', 'u1', '2030-01-10'), f('d', 'u3', '2030-01-20'), f('e', 'u4', '2030-01-01')], new Date(2030, 0, 7));
    expect(r.map(x => x.id)).toEqual(['a', 'c']);
  });
});
