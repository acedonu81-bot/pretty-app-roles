// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { vaAPedirDj } from './timbreDj';

const e = (path: string, detalle: string) => ({ path, detalle });

describe('vaAPedirDj', () => {
  it('suena al tocar «¿Qué celebras?» o al rellenar el formulario de DJ', () => {
    expect(vaAPedirDj(e('/contratar-dj/madrid', 'anuncio celebra=Cumpleaños'))).toBe(true);
    expect(vaAPedirDj(e('/contratar-dj/madrid', 'formulario campo=date ads=si'))).toBe(true);
    expect(vaAPedirDj(e('/', 'formulario abre servicio=DJ ads=no'))).toBe(true);
    expect(vaAPedirDj(e('/cumpleanos', 'formulario servicio elegido=DJ ads=no'))).toBe(true);
  });
  it('no suena por entrar, hacer scroll o pedir otra cosa', () => {
    expect(vaAPedirDj(e('/contratar-dj/madrid', 'permanencia sigue seg=3 scroll=0'))).toBe(false);
    expect(vaAPedirDj(e('/contratar-dj/madrid', 'anuncio visto carga=1.2 de=sin-datos'))).toBe(false);
    expect(vaAPedirDj(e('/', 'formulario abre servicio=ninguno ads=no'))).toBe(false);
    expect(vaAPedirDj(e('/cumpleanos', 'formulario campo=date ads=no'))).toBe(false);
  });
});
