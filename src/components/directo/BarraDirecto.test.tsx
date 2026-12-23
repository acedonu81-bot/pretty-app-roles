import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import InstallAppBar from '@/components/InstallAppBar';
import BarraDirecto from './BarraDirecto';

vi.mock('@/hooks/useDirectoAhora', () => ({
  useDirectoAhora: () => ({ directos: [{ user_id: 'u1', display_name: 'Alvany Music' }] }),
}));
vi.mock('@/lib/track', () => ({ medirDirecto: vi.fn() }));
vi.mock('@/hooks/useInstallPrompt', () => ({
  useInstallPrompt: () => ({ platform: 'android', isStandalone: false, canPromptInstall: true, promptInstall: vi.fn() }),
}));
vi.mock('@/lib/capacitor', () => ({ isNative: false }));

describe('BarraDirecto con el aviso de instalar', () => {
  it('no queda tapada por el aviso fijo de arriba', () => {
    global.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} } as unknown as typeof ResizeObserver;
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 60 });
    localStorage.setItem('xpeak_visitas', '3');
    render(<MemoryRouter><InstallAppBar /><BarraDirecto /></MemoryRouter>);
    expect(screen.getByText(/Instala XPEAK/)).toBeTruthy();
    // El aviso publica su altura y la barra de directo se baja esa medida.
    expect(document.documentElement.style.getPropertyValue('--install-bar-fixed-h')).toBe('60px');
    expect(screen.getByRole('status').className).toContain('mt-[var(--install-bar-fixed-h,0px)]');
  });
});
