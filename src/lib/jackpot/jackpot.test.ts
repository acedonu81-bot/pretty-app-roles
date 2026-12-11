import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { abrirJackpot } from './jackpot';

const premio = { importe: 19.99, plan: 'Plan Profesional', quien: '<img src=x onerror=alert(1)>', hasta: '2026-12-11T10:00:00Z' };

// jsdom no anima: basta con que animate() exista y "termine".
beforeEach(() => {
  Element.prototype.animate = vi.fn(() => ({ finished: Promise.resolve(), cancel: () => {} })) as unknown as typeof Element.prototype.animate;
});
afterEach(() => { document.body.innerHTML = ''; });

describe('abrirJackpot', () => {
  it('sale esperando a que tiren de la palanca, sin dar nada por visto', () => {
    const alTirar = vi.fn();
    abrirJackpot(premio, { alTirar });
    expect(document.querySelector('.xpk-jackpot')?.textContent).toContain('TIRA, JEFE');
    expect(alTirar).not.toHaveBeenCalled();
  });
  it('tirar de la palanca lo da por celebrado una sola vez', () => {
    const alTirar = vi.fn();
    abrirJackpot(premio, { alTirar });
    const maquina = document.querySelector<HTMLElement>('.xpk-jackpot .maquina')!;
    maquina.click(); maquina.click();
    expect(alTirar).toHaveBeenCalledTimes(1);
  });
  it('la X la cierra y también cuenta como vista', () => {
    const alTirar = vi.fn();
    abrirJackpot(premio, { alTirar });
    document.querySelector<HTMLElement>('.xpk-jackpot [aria-label="Cerrar"]')!.click();
    expect(document.querySelector('.xpk-jackpot')).toBeNull();
    expect(alTirar).toHaveBeenCalledTimes(1);
  });
  it('el nombre del cliente se escribe como texto, nunca como HTML', async () => {
    vi.useFakeTimers();
    abrirJackpot(premio, {});
    document.querySelector<HTMLElement>('.xpk-jackpot .maquina')!.click();
    await vi.advanceTimersByTimeAsync(20000);
    const placa = document.querySelector('.xpk-jackpot .placa')!;
    expect(placa.querySelector('img')).toBeNull();
    expect(placa.textContent).toContain('<IMG SRC=X');
    vi.useRealTimers();
  });
});
