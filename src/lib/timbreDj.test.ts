// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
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

describe('sonarTimbre', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  async function montar(respuestas: boolean[]) {
    const fuentes: { start: ReturnType<typeof vi.fn>; onended?: () => void }[] = [];
    vi.stubGlobal('AudioContext', class {
      state = 'running'; destination = {};
      createBufferSource() { const f = { connect: vi.fn(), start: vi.fn() }; fuentes.push(f); return f; }
      decodeAudioData() { return Promise.resolve({}); }
    });
    const baja = vi.fn(async () => ({ ok: respuestas.shift() ?? true, status: 200, arrayBuffer: async () => new ArrayBuffer(1) }));
    vi.stubGlobal('fetch', baja);
    vi.resetModules();
    const { sonarTimbre } = await import('./timbreDj');
    return { sonarTimbre, baja, empezadas: () => fuentes.filter(f => f.start.mock.calls.length), fuentes };
  }

  it('dice la frase, no se pisa mientras suena y no la baja dos veces', async () => {
    const { sonarTimbre, baja, empezadas, fuentes } = await montar([]);
    await Promise.all([sonarTimbre(), sonarTimbre()]);
    expect(empezadas()).toHaveLength(1);
    fuentes[0].onended?.();
    await sonarTimbre();
    expect(empezadas()).toHaveLength(2);
    expect(baja).toHaveBeenCalledTimes(1);
  });

  it('si falla la descarga, el siguiente aviso lo intenta otra vez', async () => {
    const { sonarTimbre, empezadas } = await montar([false, true]);
    await sonarTimbre();
    expect(empezadas()).toHaveLength(0);
    await sonarTimbre();
    expect(empezadas()).toHaveLength(1);
  });
});
