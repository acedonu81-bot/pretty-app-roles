import { describe, it, expect, vi } from 'vitest';
// @ts-expect-error función de Vercel en JS, sin tipos
import handler from '../../api/geo.js';

function pedir(ip: string, pais = 'ES', region = 'MD') {
  const json = vi.fn();
  const res = { setHeader: vi.fn(), status: () => ({ json }) };
  handler({ headers: { 'x-real-ip': ip, 'x-vercel-ip-country': pais, 'x-vercel-ip-country-region': region } }, res);
  return json.mock.calls[0][0];
}

describe('/api/geo: visitas desde servidores', () => {
  it.each([
    ['Amazon (ExaSearchBot)', '198.105.176.119'], ['Alibaba', '47.245.82.213'], ['Alibaba', '8.211.116.231'],
    ['Tencent', '43.156.212.87'], ['BytePlus', '163.7.14.103'], ['Google', '66.249.66.1'], ['Meta', '173.252.127.2'],
  ])('%s es un servidor', (_n, ip) => expect(pedir(ip, 'US').servidor).toBe(true));

  it.each([
    ['Telefónica', '80.58.61.250'], ['Orange', '90.160.0.1'], ['iPhone con Relay (Cloudflare)', '104.28.34.179'],
    ['iPhone con Relay (Fastly)', '146.75.182.19'], ['VPN comercial', '187.13.189.42'], ['sin IP', ''], ['IPv6', '2a02:9130::1'],
    ['principio de la tabla', '0.0.0.0'], ['final de la tabla', '255.255.255.255'],
  ])('%s cuenta como persona', (_n, ip) => expect(pedir(ip).servidor).toBe(false));

  it('desde España cuenta siempre, aunque salga por una red de servidores', () => {
    expect(pedir('89.60.38.243', 'ES').servidor).toBe(false);
    expect(pedir('162.120.232.170', 'ES').servidor).toBe(false);
    expect(pedir('47.245.82.213', 'ES').servidor).toBe(false);
  });

  it('no cambia la comunidad ni devuelve la IP', () => {
    const r = pedir('80.58.61.250');
    expect(r.region).toBe('Madrid');
    expect(JSON.stringify(r)).not.toContain('80.58');
  });
});
