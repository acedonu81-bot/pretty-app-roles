import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/track', () => ({ track: vi.fn() }));
import TurnstileWidget from './TurnstileWidget';

let opciones: Record<string, (...a: unknown[]) => void>;

describe('TurnstileWidget: aviso de atasco', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.turnstile = {
      render: (_c, o) => { opciones = o as typeof opciones; return 'w1'; },
      reset: vi.fn(),
      remove: vi.fn(),
    };
  });
  afterEach(() => { vi.useRealTimers(); delete window.turnstile; });

  it('no dice que falla mientras la casilla espera a la persona', async () => {
    const onStall = vi.fn();
    render(<TurnstileWidget onVerify={vi.fn()} onStall={onStall} />);
    await act(async () => { await Promise.resolve(); });
    act(() => opciones['before-interactive-callback']());
    act(() => { vi.advanceTimersByTime(20000); });
    expect(onStall).not.toHaveBeenCalled();
    expect(screen.queryByText(/no responde/)).toBeNull();
  });

  it('sigue avisando si no llega ninguna señal', async () => {
    const onStall = vi.fn();
    render(<TurnstileWidget onVerify={vi.fn()} onStall={onStall} />);
    await act(async () => { await Promise.resolve(); });
    act(() => { vi.advanceTimersByTime(8000); });
    expect(onStall).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/no responde/)).toBeTruthy();
  });
});
