import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const logEvent = vi.fn();
vi.mock('@/lib/track', () => ({ logEvent: (...a: unknown[]) => logEvent(...a) }));

import WarmUpAcademyBanner from './WarmUpAcademyBanner';

describe('Banner de Warm Up Academy', () => {
  beforeEach(() => logEvent.mockClear());

  it.each([
    [/reservar la cabina/i, 'alquiler-cabina-dj-madrid', 'cabina'],
    [/desde cero/i, 'dj-masterplan-desde-0-madrid', 'cero'],
    [/avanzado/i, 'dj-masterplan-avanzado-madrid', 'avanzado'],
    [/warm up academy, escuela/i, 'warmup-academy.com/?', 'escuela'],
  ])('%s lleva a su página y cuenta el clic aparte', (nombre, destino, clave) => {
    render(<WarmUpAcademyBanner origen="app" />);
    const a = screen.getByRole('link', { name: nombre });
    expect(a.getAttribute('href')).toContain(destino);
    expect(a.getAttribute('href')).toContain('utm_source=xpeak');
    fireEvent.click(a);
    expect(logEvent).toHaveBeenCalledWith('partner_click', expect.any(String), `warmup:app ${clave}`);
  });

  it('en la página pública los enlaces cuentan para Google; en el blog van como sponsored', () => {
    const { unmount } = render(<WarmUpAcademyBanner origen="publica" />);
    screen.getAllByRole('link').forEach((a) => expect(a.getAttribute('rel')).toBe('noopener'));
    unmount();
    render(<WarmUpAcademyBanner origen="blog:x" variante="tira" />);
    expect(screen.getByRole('link').getAttribute('rel')).toContain('sponsored');
  });
});
