// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { empiezaSolicitud, oficioPedido } from './timbreDj';

describe('empiezaSolicitud', () => {
  it.each([
    'anuncio celebra=Cumpleaños',
    'formulario abre servicio=ninguno ads=no',
    'formulario abre servicio=DJ ads=si',
    'formulario abre directa servicio=Camareros ads=no',
    'formulario servicio elegido=Fotógrafo / vídeo ads=no',
    'formulario campo=date ads=no',
    'solicitud empieza form=cesta servicio=ninguno',
  ])('suena con cualquier oficio: %s', d => expect(empiezaSolicitud(d)).toBe(true));
  it.each([
    'permanencia sigue seg=3 scroll=0',
    'anuncio visto carga=1.2 de=sin-datos',
    'formulario abre incrustado servicio=ninguno ads=no',
    'formulario cierra paso=1 ads=no',
    null,
  ])('no suena por entrar, hacer scroll o cerrar: %s', d => expect(empiezaSolicitud(d)).toBe(false));
});

describe('oficioPedido', () => {
  it('saca el oficio cuando se sabe', () => {
    expect(oficioPedido('formulario servicio elegido=Fotógrafo / vídeo ads=no')).toBe('Fotógrafo / vídeo');
    expect(oficioPedido('formulario abre directa servicio=Camareros ads=no')).toBe('Camareros');
    expect(oficioPedido('solicitud empieza form=ficha servicio=Fotógrafo / vídeo')).toBe('Fotógrafo / vídeo');
    expect(oficioPedido('solicitud empieza form=cesta servicio=ninguno')).toBeNull();
    expect(oficioPedido('formulario abre servicio=ninguno ads=no')).toBeNull();
    expect(oficioPedido('formulario campo=date ads=no')).toBeNull();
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
    const { sonarTimbre, sonarAlta } = await import('./timbreDj');
    return { sonarTimbre, sonarAlta, baja, empezadas: () => fuentes.filter(f => f.start.mock.calls.length), fuentes };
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

  it('solicitud y alta a la vez: la segunda espera a que acabe la primera', async () => {
    const { sonarTimbre, sonarAlta, empezadas, fuentes } = await montar([]);
    await sonarTimbre();
    const alta = sonarAlta();
    await new Promise(r => setTimeout(r, 5));
    expect(empezadas()).toHaveLength(1);
    fuentes[0].onended?.();
    expect(await alta).toBe(true);
    expect(empezadas()).toHaveLength(2);
  });
});
