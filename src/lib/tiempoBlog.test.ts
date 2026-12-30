import { afterEach, describe, expect, it, vi } from 'vitest';

const log = vi.hoisted(() => vi.fn());
vi.mock('@/lib/track', () => ({ logEventDirecto: log }));
import { medirTiempoBlog } from './tiempoBlog';

describe('tiempo de lectura del blog', () => {
  afterEach(() => { vi.useRealTimers(); log.mockClear(); });

  it('manda los segundos al salir del artículo, una sola vez', () => {
    vi.useFakeTimers();
    const salir = medirTiempoBlog('/blog/x');
    vi.advanceTimersByTime(42_000);
    window.dispatchEvent(new Event('pagehide'));
    salir();
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith('cta_click', '/blog/x', 'tiempo_blog 42 0');
  });

  it('fuera del blog no mide', () => {
    vi.useFakeTimers();
    const salir = medirTiempoBlog('/precios');
    vi.advanceTimersByTime(5_000);
    salir();
    expect(log).not.toHaveBeenCalled();
  });
});
