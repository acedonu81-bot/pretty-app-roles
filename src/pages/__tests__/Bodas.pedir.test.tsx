import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import type { ComponentType } from 'react';

vi.mock('@/components/ParticularRequestModalLazy', () => ({
  default: ({ inicial }: { inicial?: Record<string, string> }) => <div data-testid="form">{JSON.stringify(inicial)}</div>,
}));
vi.mock('@/components/FooterPublic', () => ({ default: () => null }));

import BodasLanding from '../BodasLanding';
import PresupuestoBoda from '../PresupuestoBoda';

const pinta = (P: ComponentType) => render(<HelmetProvider><MemoryRouter><P /></MemoryRouter></HelmetProvider>);
const enviado = () => JSON.parse(screen.getByTestId('form').textContent!);

describe('las parejas piden presupuesto, no se registran como empresa', () => {
  beforeEach(() => { localStorage.clear(); window.history.replaceState({}, '', '/'); });

  it.each([['/bodas', BodasLanding], ['/presupuesto-boda', PresupuestoBoda]])('%s no lleva al registro de empresa', (_, P) => {
    const { container } = pinta(P as ComponentType);
    expect(container.querySelector('a[href*="role=empresario"]')).toBeNull();
    expect(screen.queryByText(/Publicar oferta/)).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: /Pedir presupuesto/ })[0]);
    expect(enviado().eventType).toBe('Boda');
  });

  it('la calculadora abre el formulario real con el servicio, la ciudad y los invitados', () => {
    window.history.replaceState({}, '', '/?g=80&c=madrid&d=2027-06&s=dj,fotografo,videografo,flores');
    const { container } = pinta(PresupuestoBoda);
    const zona = within(container.querySelector<HTMLElement>('#pedir')!);
    expect(zona.getAllByRole('button')).toHaveLength(2);
    fireEvent.click(zona.getByRole('button', { name: 'Pedir DJ' }));
    expect(enviado()).toEqual({ service: 'DJ', eventType: 'Boda', location: 'Madrid', mensaje: 'Boda de unos 80 invitados, en junio de 2027.' });
  });
});
