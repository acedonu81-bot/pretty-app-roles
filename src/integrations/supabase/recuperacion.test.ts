import { describe, it, expect } from 'vitest';
import { leerRecuperacion } from './recuperacion';

const en = (ruta: string, verificador: string | null = null) => leerRecuperacion(new URL(ruta, 'https://xpeak.es'), verificador);

describe('leerRecuperacion', () => {
  it('enlace nuevo: la sesión llega en el fragmento con type=recovery', () => {
    expect(en('/auth?mode=login&clave=1#access_token=a&refresh_token=r&type=recovery'))
      .toEqual({ tipo: 'sesion', access_token: 'a', refresh_token: 'r' });
  });
  it('enlace antiguo pedido en este navegador: código con la marca de la librería', () => {
    expect(en('/auth?code=abc', '"verif/PASSWORD_RECOVERY"')).toEqual({ tipo: 'codigo', code: 'abc' });
  });
  it('enlace antiguo abierto en otro navegador: no se puede abrir', () => {
    expect(en('/auth?code=abc')).toEqual({ tipo: 'gastado' });
  });
  it('enlace gastado o caducado, venga el error en la consulta o en el fragmento', () => {
    expect(en('/auth?error=access_denied&error_code=otp_expired')).toEqual({ tipo: 'gastado' });
    expect(en('/auth?mode=login&clave=1#error=access_denied&error_code=otp_expired')).toEqual({ tipo: 'gastado' });
  });
  it('no toca Google, ni la confirmación del alta, ni otras páginas', () => {
    expect(en('/auth?code=abc', '"verif"')).toBeNull();
    expect(en('/auth?confirmado=1#access_token=a&refresh_token=r&type=signup')).toBeNull();
    expect(en('/auth?confirmado=1#error=access_denied&error_code=otp_expired')).toBeNull();
    expect(en('/dashboard#access_token=a&refresh_token=r&type=recovery')).toBeNull();
    expect(en('/auth?mode=register')).toBeNull();
    expect(en('/auth?mode=login&acceso=1&redirect=%2Fmis-invitaciones%3Fdj%3D1&code=abc')).toBeNull();
  });
});
