// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { claveLugar, distanciaKm, elegirDestinatarios, esPremium, filtroOficios, oficioPedido, premiumSinPrioridad, visibleEnDirectorio, type Candidato } from './repartoCercania';
import { nivelEstilo } from './musicaSolicitud';

const BENICASSIM = { lat: 40.055, lng: 0.064 };
const CASTELLON = { lat: 39.986, lng: -0.051 };
const VALENCIA = { lat: 39.47, lng: -0.376 };
const MADRID = { lat: 40.417, lng: -3.704 };
const ALICANTE = { lat: 38.345, lng: -0.481 };

const c = (user_id: string, coords: Candidato['coords'], extra: Partial<Candidato> = {}): Candidato =>
  ({ user_id, coincideTexto: false, coords, nivelEstilo: 1, ritmo: 0.5, azar: 0, ...extra });

const BODA = ['Comercial y éxitos actuales', 'Reggaetón y urbano', 'Remember, disco y pachanga'];

describe('visibleEnDirectorio', () => {
  it('fuera del reparto quien tiene la ficha oculta; sin marca cuenta como visible, igual que en el directorio', () => {
    expect(visibleEnDirectorio({ is_public: false })).toBe(false);
    expect(visibleEnDirectorio({ is_public: true })).toBe(true);
    expect(visibleEnDirectorio({ is_public: null })).toBe(true);
  });
});

describe('claveLugar', () => {
  it('quita tildes, provincia entre paréntesis y mayúsculas', () => {
    expect(claveLugar('Benicàssim')).toBe('benicassim');
    expect(claveLugar('Elda (Alicante)')).toBe('elda');
    expect(claveLugar('  MADRID ')).toBe('madrid');
  });
});

describe('distanciaKm', () => {
  it('Benicàssim a Castellón ~13 km, a Valencia ~75 km', () => {
    expect(distanciaKm(BENICASSIM, CASTELLON)).toBeLessThan(20);
    expect(distanciaKm(BENICASSIM, VALENCIA)).toBeGreaterThan(60);
    expect(distanciaKm(BENICASSIM, VALENCIA)).toBeLessThan(90);
  });
});

describe('nivelEstilo', () => {
  it('sin estilos puestos no excluye; estilos distintos sí', () => {
    expect(nivelEstilo(null, BODA)).toBe(1);
    expect(nivelEstilo(['Remember'], BODA)).toBe(2);
    expect(nivelEstilo(['Melodic Techno'], BODA)).toBe(0);
    expect(nivelEstilo(['Melodic Techno'], [])).toBe(2);
  });
});

describe('elegirDestinatarios', () => {
  it('caso Benicàssim: llega a Castellón y Valencia, no a Madrid ni Alicante', () => {
    const r = elegirDestinatarios([
      c('ptc', CASTELLON, { nivelEstilo: nivelEstilo(null, BODA) }),
      c('niehbo', VALENCIA, { nivelEstilo: nivelEstilo(null, BODA) }),
      c('vsnt', VALENCIA, { nivelEstilo: nivelEstilo(['Remember'], BODA) }),
      c('madrid', MADRID, { nivelEstilo: 2 }),
      c('garvil', ALICANTE, { nivelEstilo: 2 }),
    ], BENICASSIM, 5).map(x => x.user_id);
    expect(r.sort()).toEqual(['niehbo', 'ptc', 'vsnt']);
  });

  it('primero el que encaja con el estilo, luego cercanía', () => {
    const r = elegirDestinatarios([
      c('cerca_sin_estilos', CASTELLON, { nivelEstilo: 1 }),
      c('lejos_encaja', VALENCIA, { nivelEstilo: 2 }),
    ], BENICASSIM, 5).map(x => x.user_id);
    expect(r).toEqual(['lejos_encaja', 'cerca_sin_estilos']);
  });

  it('Premium va primero, pero solo dentro del radio', () => {
    const r = elegirDestinatarios([
      c('normal_cerca', CASTELLON, { nivelEstilo: 2 }),
      c('premium_valencia', VALENCIA, { nivelEstilo: 1, premium: true }),
      c('premium_madrid', MADRID, { nivelEstilo: 2, premium: true }),
    ], BENICASSIM, 5).map(x => x.user_id);
    expect(r).toEqual(['premium_valencia', 'normal_cerca']);
  });

  it('nunca al que pincha otra cosa, aunque esté al lado', () => {
    expect(elegirDestinatarios([c('techno', CASTELLON, { nivelEstilo: 0 })], BENICASSIM, 5)).toEqual([]);
  });

  it('misma ciudad cuenta aunque no haya coordenadas del lugar', () => {
    const r = elegirDestinatarios([c('m1', null, { coincideTexto: true }), c('m2', MADRID)], null, 5);
    expect(r.map(x => x.user_id)).toEqual(['m1']);
  });

  it('como mucho 5, y dentro del mismo tramo primero el que contesta', () => {
    const muchos = Array.from({ length: 8 }, (_, i) => c(`d${i}`, MADRID, { ritmo: i / 10 }));
    const r = elegirDestinatarios(muchos, MADRID, 5).map(x => x.user_id);
    expect(r).toEqual(['d7', 'd6', 'd5', 'd4', 'd3']);
  });
});

describe('esPremium', () => {
  it('business es Premium; free y starter no', () => {
    expect(esPremium('business')).toBe(true);
    expect(esPremium('free')).toBe(false);
    expect(esPremium('starter')).toBe(false);
  });

  it('quien dejó sin contestar sus 2 últimas va al final, aunque sea Premium', () => {
    const r = elegirDestinatarios([
      c('premium_calla', MADRID, { premium: true, ignora: true, nivelEstilo: 2 }),
      c('contesta', MADRID, { nivelEstilo: 2 }),
      c('calla', MADRID, { ignora: true, nivelEstilo: 2 }),
      c('sin_estilos', MADRID),
    ], MADRID, 3).map(x => x.user_id);
    expect(r).toEqual(['contesta', 'sin_estilos', 'premium_calla']);
  });
});

// 3 dic 2026: el reparto solo miraba el oficio principal. Djjaf (DJ con
// disco móvil en su lista de oficios, Madrid) no recibió una solicitud de disco
// móvil en Madrid que solo llegó a 2. 22 perfiles tenían oficios extra sin uso.
describe('oficios extra del perfil', () => {
  it('el filtro busca el oficio principal y la lista de oficios', () => {
    expect(filtroOficios(['disco-movil'])).toBe('role.eq.disco-movil,roles.cs.{disco-movil}');
    expect(filtroOficios(['staff', 'camarero'])).toBe('role.eq.staff,roles.cs.{staff},role.eq.camarero,roles.cs.{camarero}');
  });
  it('la solicitud le llega con el oficio pedido, no con su principal', () => {
    expect(oficioPedido({ role: 'dj', roles: ['dj', 'disco-movil'] }, ['disco-movil'])).toBe('disco-movil');
    expect(oficioPedido({ role: 'disco-movil', roles: [] }, ['disco-movil'])).toBe('disco-movil');
    expect(oficioPedido({ role: 'camarero', roles: null }, ['staff', 'camarero'])).toBe('camarero');
    expect(oficioPedido({ role: 'dj', roles: ['dj'] }, ['disco-movil'])).toBeNull();
  });
});

// 3 dic 2026 (Daniel): Premium primero "sí o sí". El estilo ya no le deja fuera;
// no contestar sí le quita la prioridad, pero se le avisa.
describe('Premium en el reparto', () => {
  it('un Premium con otros estilos entra igual (y va antes que el resto)', () => {
    const r = elegirDestinatarios([
      c('normal', MADRID, { coincideTexto: true, nivelEstilo: 2 }),
      c('premium', MADRID, { coincideTexto: true, nivelEstilo: 0, premium: true }),
      c('otro-estilo', MADRID, { coincideTexto: true, nivelEstilo: 0 }),
    ], MADRID, 5).map(x => x.user_id);
    expect(r).toEqual(['premium', 'normal']);
  });
  it('detecta al Premium de la zona que ha perdido la prioridad por no contestar', () => {
    const cands = [
      c('premium-ignora', MADRID, { coincideTexto: true, premium: true, ignora: true }),
      c('premium-contesta', MADRID, { coincideTexto: true, premium: true }),
      c('normal-ignora', MADRID, { coincideTexto: true, ignora: true }),
      c('premium-lejos', ALICANTE, { premium: true, ignora: true }),
    ];
    expect(premiumSinPrioridad(cands, MADRID)).toEqual(['premium-ignora']);
  });
});

describe('profesionales que se desplazan fuera de su comunidad', () => {
  it('entra aunque esté lejos si lo ha marcado; si no, no', () => {
    const r = elegirDestinatarios([c('madrid-viaja', MADRID, { viajaFuera: true }), c('madrid', MADRID)], BENICASSIM, 5);
    expect(r.map(x => x.user_id)).toEqual(['madrid-viaja']);
  });
  it('los de la zona van siempre delante, aunque el de fuera sea Premium', () => {
    const r = elegirDestinatarios([c('fuera', MADRID, { viajaFuera: true, premium: true, nivelEstilo: 2 }), c('local', CASTELLON)], BENICASSIM, 5);
    expect(r.map(x => x.user_id)).toEqual(['local', 'fuera']);
  });
  it('no le quita el sitio a los locales', () => {
    const r = elegirDestinatarios([c('fuera', MADRID, { viajaFuera: true }), c('a', CASTELLON), c('b', VALENCIA)], BENICASSIM, 2);
    expect(r.map(x => x.user_id).sort()).toEqual(['a', 'b']);
  });
  it('con otro estilo tampoco entra', () => {
    expect(elegirDestinatarios([c('fuera', MADRID, { viajaFuera: true, nivelEstilo: 0 })], BENICASSIM, 5)).toEqual([]);
  });
  it('un Premium lejano no cuenta como Premium de la zona sin prioridad', () => {
    expect(premiumSinPrioridad([c('fuera', MADRID, { viajaFuera: true, premium: true, ignora: true })], BENICASSIM)).toEqual([]);
  });
});

// 31 dic 2026: 13 solicitudes sin contestar en manos de gente que llevaba dos meses sin entrar.
describe('quien lleva 60 días sin entrar', () => {
  it('va el último, detrás del que no contesta y del que viene de fuera', () => {
    const r = elegirDestinatarios([
      c('dormido', CASTELLON, { inactivo: true, nivelEstilo: 2, ritmo: 1 }),
      c('calla', CASTELLON, { ignora: true }),
      c('fuera', MADRID, { viajaFuera: true }),
      c('activo', VALENCIA),
    ], BENICASSIM, 5).map(x => x.user_id);
    expect(r).toEqual(['activo', 'calla', 'fuera', 'dormido']);
  });
  it('no le quita el sitio a uno activo, pero la recibe si no hay nadie más', () => {
    const dormido = c('dormido', MADRID, { inactivo: true, nivelEstilo: 2 });
    expect(elegirDestinatarios([dormido, c('activo', MADRID)], MADRID, 1).map(x => x.user_id)).toEqual(['activo']);
    expect(elegirDestinatarios([dormido], MADRID, 5).map(x => x.user_id)).toEqual(['dormido']);
  });
  it('un Premium conserva su sitio', () => {
    const r = elegirDestinatarios([c('activo', MADRID, { nivelEstilo: 2 }), c('premium', MADRID, { premium: true, inactivo: true })], MADRID, 5);
    expect(r.map(x => x.user_id)).toEqual(['premium', 'activo']);
  });
});
