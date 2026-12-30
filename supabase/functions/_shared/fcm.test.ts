import { describe, it, expect } from 'vitest';
import { leerCuenta, mensajeFcm, tokenMuerto } from './fcm';

describe('avisos a Android (FCM)', () => {
  it('sin secreto, o con un JSON roto o incompleto, no hay cuenta', () => {
    expect(leerCuenta(undefined)).toBeNull();
    expect(leerCuenta('{roto')).toBeNull();
    expect(leerCuenta('{"project_id":"x"}')).toBeNull();
    expect(leerCuenta('{"project_id":"x","client_email":"a","private_key":"k"}')?.project_id).toBe('x');
  });

  it('la dirección viaja en data para abrir la pantalla al tocar el aviso', () => {
    const { message } = mensajeFcm('tok', 'Hola', 'Texto', '/dashboard?v=1', 'oferta-1');
    expect(message.token).toBe('tok');
    expect(message.data).toEqual({ url: '/dashboard?v=1', tag: 'oferta-1' });
    expect(message.android.notification).toMatchObject({ channel_id: 'avisos', tag: 'oferta-1' });
  });

  it('sin dirección ni etiqueta no manda valores vacíos (FCM solo admite textos)', () => {
    const { message } = mensajeFcm('tok', 'Hola', 'Texto');
    expect(message.data).toEqual({});
    expect(message.android.notification).not.toHaveProperty('tag');
  });

  it('solo se borra el móvil cuando Google dice que ya no existe', () => {
    expect(tokenMuerto(404, '')).toBe(true);
    expect(tokenMuerto(400, '{"message":"The registration token is not a valid FCM registration token"}')).toBe(true);
    expect(tokenMuerto(400, '{"message":"Invalid value at message.data"}')).toBe(false);
    expect(tokenMuerto(503, 'UNAVAILABLE')).toBe(false);
    expect(tokenMuerto(401, '')).toBe(false);
  });
});
