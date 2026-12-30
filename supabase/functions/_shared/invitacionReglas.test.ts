// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buzon, redDe, PRECIO_INVITACION, calcular, validarDatos, validarRespuesta, correoValido, fechaBorrado, csvInvitados, calendario, cuentaInvitados, frase, sumaDias, hoyMadrid, type Servicio, type DatosInvitacion } from './invitacionReglas';

const servicios = (venta = true): Servicio[] => [
  ['invitacion', 999, null], ['canciones', 399, null], ['album', 599, null], ['dedicatorias', 399, null], ['resumen', 499, 'album'],
].map(([clave, centimos, requiere]) => ({ clave, nombre: clave, centimos, requiere, a_la_venta: venta || clave === 'invitacion' }) as Servicio);
const HOY = '2026-12-26';
const base = { tipo: 'Cumpleaños', nombre: 'Lucía', edad: '40', fecha: '2027-02-13', hora: '20:30', lugar: 'Finca El Olivar', mensaje: 'Hola', acompanantes: true };

describe('calcular', () => {
  it('cobra 9,99 por la invitación sola', () => expect(calcular(servicios(), [])).toEqual({ conceptos: ['invitacion'], total: 999, aCobrar: 999 }));
  it('suma extras', () => expect(calcular(servicios(), ['canciones']).aCobrar).toBe(1398));
  it('no pasa de 19,99 con todo', () => expect(calcular(servicios(), ['canciones', 'album', 'dedicatorias', 'resumen']).aCobrar).toBe(1999));
  it('el resumen trae el álbum', () => expect(calcular(servicios(), ['resumen']).conceptos).toEqual(['invitacion', 'album', 'resumen']));
  it('al ampliar cobra la diferencia', () => expect(calcular(servicios(), ['canciones'], ['invitacion'], 999)).toEqual({ conceptos: ['canciones'], total: 1398, aCobrar: 399 }));
  it('por debajo de 0,50 no cobra', () => {
    expect(calcular(servicios(), ['dedicatorias'], ['invitacion', 'canciones', 'album'], 1997).aCobrar).toBe(0);
  });
  it('rechaza lo que no está a la venta o no existe', () => {
    expect(() => calcular(servicios(false), ['canciones'])).toThrow('no_a_la_venta');
    expect(() => calcular(servicios(), ['yate'])).toThrow('servicio_desconocido');
  });
  it('ignora extras repetidos', () => expect(calcular(servicios(), ['canciones', 'canciones']).aCobrar).toBe(1398));
});

it('el precio que enseña la web es el de la base de datos', () => {
  const sql = readFileSync('supabase/migrations/20261226100000_invitaciones.sql', 'utf8');
  expect(sql).toContain(`('invitacion', 'Invitación', ${PRECIO_INVITACION}, null, true`);
});

describe('validarDatos', () => {
  it('acepta lo correcto', () => expect(validarDatos(base, HOY)).toEqual({ ok: true, datos: base }));
  it.each([
    ['nombre', { nombre: '   ' }], ['fecha', { fecha: '2026-12-25' }], ['fecha', { fecha: '2027-02-30' }], ['fecha', { fecha: '2029-01-10' }],
    ['hora', { hora: '25:00' }], ['lugar', { lugar: '' }], ['tipo', { tipo: 'toString' }], ['edad', { edad: 'mil' }],
  ])('rechaza %s', (campo, cambio) => expect(validarDatos({ ...base, ...cambio }, HOY)).toMatchObject({ ok: false, campo }));
  it('admite la fiesta de hoy y corta sin partir emojis', () => {
    const r = validarDatos({ ...base, fecha: HOY, nombre: '🎉'.repeat(40) }, HOY);
    expect(r.ok && [...r.datos.nombre].length).toBe(28);
  });
  it('quita la edad si no es cumpleaños y los caracteres que dan la vuelta al texto', () => {
    const r = validarDatos({ ...base, tipo: 'Graduación', nombre: 'Ro\u202Ecío\u0000' }, HOY);
    expect(r.ok && [r.datos.edad, r.datos.nombre]).toEqual(['', 'Rocío']);
  });
  it('no revienta con basura', () => { for (const v of [null, 3, 'x', []]) expect(validarDatos(v, HOY).ok).toBe(false); });
});

describe('validarRespuesta', () => {
  it('limita acompañantes y los quita si no viene o no se admiten', () => {
    const v = (r: object, a = true) => { const x = validarRespuesta({ nombre: 'Marta', viene: true, ...r }, a); return x.ok && x.datos.acompanantes; };
    expect([v({ acompanantes: 99 }), v({ acompanantes: -3 }), v({ acompanantes: 2, viene: false }), v({ acompanantes: 2 }, false), v({ acompanantes: 'x' })]).toEqual([5, 0, 0, 0, 0]);
  });
  it('pide nombre', () => expect(validarRespuesta({ nombre: ' a ', viene: true }, true)).toMatchObject({ ok: false, campo: 'nombre' }));
});

describe('utilidades', () => {
  it('correo', () => {
    expect(correoValido(' Ana@Ejemplo.ES ')).toBe('ana@ejemplo.es');
    for (const c of ['ana', 'ana@x', 'a@b.c,d@e.es', 'a b@c.es', '<a@b.es>', '']) expect(correoValido(c)).toBeNull();
  });
  it('borra a los 30 días, o a los 90 con extras que guardan cosas', () => {
    expect(fechaBorrado('2027-02-13', ['invitacion', 'canciones'])).toBe('2027-03-15');
    expect(fechaBorrado('2027-02-13', ['album'])).toBe('2027-05-14');
  });
  it('día de Madrid y suma con cambio de hora', () => {
    expect(hoyMadrid(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
    expect(sumaDias('2027-03-27', 2)).toBe('2027-03-29');
  });
  it('CSV sin fórmulas y con comillas', () => {
    const c = csvInvitados([{ nombre: '=HYPERLINK("x")', viene: true, acompanantes: 2 }]);
    expect(c).toContain(`"'=HYPERLINK(""x"")";Viene;2`);
  });
  it('calendario en hora local, cruzando medianoche', () => {
    const t = calendario({ ...base, hora: '22:00', lugar: 'Calle A, 3' } as DatosInvitacion, 'https://xpeak.es/i/abc');
    expect(t).toContain('DTSTART:20270213T220000\r\nDTEND:20270214T020000\r\n');
    expect(t).toContain('LOCATION:Calle A\\, 3');
  });
  it('cuenta personas y redacta la frase', () => {
    expect(cuentaInvitados([{ nombre: 'a', viene: true, acompanantes: 2 }, { nombre: 'b', viene: false, acompanantes: 0 }])).toEqual({ personas: 3, si: 1, no: 1 });
    expect([frase({ tipo: 'Cumpleaños', edad: '40' }), frase({ tipo: 'Cumpleaños', edad: '' })]).toEqual(['cumple 40', 'celebra su cumpleaños']);
  });
});

it('cuenta igual el mismo buzón y la misma red', () => {
  expect(new Set(['ana.p@gmail.com', 'anap+1@gmail.com', 'a.nap@googlemail.com'].map(buzon)).size).toBe(1);
  expect(buzon('a.b+x@hotmail.com')).toBe('a.b@hotmail.com');
  expect(redDe('2001:db8:0:1::5')).toBe(redDe('2001:0db8:0:1:aaaa:bbbb:cccc:dddd'));
  expect(redDe('2001:db8:0:2::5')).not.toBe(redDe('2001:db8:0:1::5'));
  expect(redDe('10.0.0.1')).toBe('10.0.0.1');
});
