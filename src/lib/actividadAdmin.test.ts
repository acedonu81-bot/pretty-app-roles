// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { esDeParticular, juntarPeticiones, resumenEstado, textoAlta, type FilaActividad } from './actividadAdmin';

const fila = (x: Partial<FilaActividad>): FilaActividad => ({
  tipo: 'solicitud', cuando: '2027-01-01T15:27:29Z', quien: 'Tomas', detalle: 'cancelled', contacto: 'cliente@xpeak.es', ref: '1',
  pendiente: false, que_pide: 'Cliente particular que busca dj para un evento de tipo Fiesta privada.', cuando_evento: '2027-01-24', user_id: 'dj1', ...x,
});

describe('juntarPeticiones', () => {
  it('una petición enviada a 2 DJs sale una vez, con los dos dentro', () => {
    const r = juntarPeticiones([fila({ ref: '1' }), fila({ ref: '2', user_id: 'dj2' }), fila({ tipo: 'alta', detalle: 'particular', ref: '3', que_pide: null })]);
    expect(r).toHaveLength(2);
    expect(r[0].filas.map(f => f.ref)).toEqual(['1', '2']);
    expect(r[0].detalle).toBe('cancelada');
  });
  it('si queda alguien por contestar, sigue pendiente aunque otro haya dicho que no', () => {
    const [g] = juntarPeticiones([fila({ detalle: 'rechazada' }), fila({ ref: '2', tipo: 'solicitud_pendiente', detalle: 'sin responder', pendiente: true })]);
    expect(g).toMatchObject({ pendiente: true, tipo: 'solicitud_pendiente', detalle: '1 sin responder · 1 no puede' });
  });
  it('no junta a clientes, fechas ni altas distintas', () => {
    expect(juntarPeticiones([fila({}), fila({ cuando_evento: '2027-02-01' }), fila({ quien: 'Ana' }),
      fila({ tipo: 'alta', que_pide: null }), fila({ tipo: 'alta', que_pide: null, ref: '9' })])).toHaveLength(5);
  });
});

describe('estados', () => {
  it('cancelada solo si lo están todas; si no, a ese se le pasó el turno', () => {
    expect(resumenEstado([{ detalle: 'cancelled' }])).toBe('cancelada');
    expect(resumenEstado([{ detalle: 'cancelled|probando' }, { detalle: 'cancelled|probando' }])).toBe('cancelada: estaba probando');
    expect(resumenEstado([{ detalle: 'cancelled|raro' }])).toBe('cancelada');
    expect(resumenEstado([{ detalle: 'cancelled' }, { detalle: 'disponible' }])).toBe('1 disponible · 1 se pasó el turno');
  });
  it('reconoce al particular en la solicitud y en el alta', () => {
    expect(esDeParticular(fila({}))).toBe(true);
    expect(esDeParticular(fila({ que_pide: 'Busco DJ para mi sala' }))).toBe(false);
    expect(esDeParticular(fila({ tipo: 'alta', detalle: 'particular', que_pide: null }))).toBe(true);
    expect(esDeParticular(fila({ tipo: 'alta', detalle: 'pending', que_pide: null }))).toBe(false);
    expect(textoAlta('pending')).toBe('registro sin terminar');
    expect(textoAlta('dj')).toBe('dj');
  });
});
