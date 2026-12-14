import { describe, it, expect, vi, beforeEach } from 'vitest';

const esVisitaNoContable = vi.hoisted(() => vi.fn(() => false));
vi.mock('@/lib/track', () => ({ esVisitaNoContable }));

import { guardarBorrador, idBorrador } from './borradorSolicitud';

const fetchMock = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));
const cuerpo = () => JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);

describe('borrador de solicitud', () => {
  beforeEach(() => { fetchMock.mockClear(); sessionStorage.clear(); vi.stubGlobal('fetch', fetchMock); esVisitaNoContable.mockReturnValue(false); });

  it('guarda lo escrito con una petición que sobrevive al cierre de la página', () => {
    guardarBorrador({ name: 'Ana', email: '', phone: '', date: '', service: 'DJ', location: 'Madrid' }, false);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/rest/v1/rpc/guardar_solicitud_borrador');
    expect(init.keepalive).toBe(true);
    expect(cuerpo().p_datos.name).toBe('Ana');
    expect(cuerpo().p_enviado).toBe(false);
    expect(cuerpo().p_id).toBe(idBorrador());
  });

  it('no guarda nada si no ha escrito nombre, email, teléfono ni fecha', () => {
    guardarBorrador({ name: '', email: '  ', phone: '', date: '', service: 'DJ', location: 'Madrid' }, false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('no guarda las visitas internas ni de bots', () => {
    esVisitaNoContable.mockReturnValue(true);
    guardarBorrador({ name: 'Ana' }, false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
