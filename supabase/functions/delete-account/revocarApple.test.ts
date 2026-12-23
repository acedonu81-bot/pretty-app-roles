// @vitest-environment node
import { generateKeyPairSync, verify } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { revocarApple, secretoCliente } from './revocarApple';

const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
const k = { equipo: 'EQUIPO', idClave: 'CLAVE', cliente: 'com.xpeak.app', clavePrivada: privateKey.export({ type: 'pkcs8', format: 'pem' }) as string };
const resp = (ok: boolean, j: unknown = {}) => ({ ok, json: async () => j }) as Response;

describe('desconectar Apple al borrar la cuenta', () => {
  it('firma el secreto como pide Apple, también con saltos escapados', async () => {
    const jwt = await secretoCliente({ ...k, clavePrivada: k.clavePrivada.replace(/\n/g, '\\n') }, 1000);
    const [h, c, f] = jwt.split('.');
    expect(JSON.parse(Buffer.from(h, 'base64url').toString())).toEqual({ alg: 'ES256', kid: 'CLAVE' });
    expect(JSON.parse(Buffer.from(c, 'base64url').toString())).toEqual({ iss: 'EQUIPO', iat: 1000, exp: 1300, aud: 'https://appleid.apple.com', sub: 'com.xpeak.app' });
    expect(verify('sha256', Buffer.from(`${h}.${c}`), { key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(f, 'base64url'))).toBe(true);
  });

  it('cambia el código por el token y lo revoca', async () => {
    const pedir = vi.fn().mockResolvedValueOnce(resp(true, { refresh_token: 'RT' })).mockResolvedValueOnce(resp(true));
    expect(await revocarApple('COD', k, pedir)).toBe(true);
    expect(pedir.mock.calls[0][0]).toBe('https://appleid.apple.com/auth/token');
    expect(new URLSearchParams(pedir.mock.calls[0][1].body).get('code')).toBe('COD');
    expect(pedir.mock.calls[1][0]).toBe('https://appleid.apple.com/auth/revoke');
    expect(new URLSearchParams(pedir.mock.calls[1][1].body).get('token')).toBe('RT');
  });

  it('dice que no si Apple rechaza el código', async () => {
    const pedir = vi.fn().mockResolvedValue(resp(false));
    expect(await revocarApple('MAL', k, pedir)).toBe(false);
    expect(pedir).toHaveBeenCalledTimes(1);
  });
});
