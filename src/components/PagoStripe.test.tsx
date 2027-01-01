import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const nativo = vi.hoisted(() => ({ si: false }));
vi.mock('@/lib/capacitor', async orig => ({ ...(await orig<object>()), get isNative() { return nativo.si; } }));
vi.mock('@/components/FooterPublic', () => ({ default: () => null }));

import Precios from '@/pages/Precios';
import ParaDjs from '@/pages/ParaDjs';
import { PlanesPortada } from '@/components/portada/CierrePortada';

// 1 ene 2027: Stripe solo salía en «Mi plan», ya con la cuenta creada. Quien mira los precios
// en la web también tiene que ver quién cobra antes de decidirse.
const ver = (ui: React.ReactElement) => {
  vi.stubEnv('VITE_COBROS_ACTIVOS', 'true');
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <HelmetProvider><MemoryRouter>{ui}</MemoryRouter></HelmetProvider>
    </QueryClientProvider>,
  );
};
afterEach(() => { vi.unstubAllEnvs(); nativo.si = false; });

describe('Stripe a la vista donde se enseñan los planes', () => {
  it.each([['/precios', <Precios />], ['/para-djs', <ParaDjs />], ['la portada', <PlanesPortada ir={() => {}} />]])('%s: bajo el botón y bajo los planes', (_n, ui) => {
    const { container, getByRole } = ver(ui);
    expect(container.textContent).toContain('Pago seguro con');
    expect(getByRole('region', { name: 'Pago seguro con Stripe' })).toBeTruthy();
  });

  it('en las apps no sale: ahí cobra Apple', () => {
    nativo.si = true;
    const { container } = ver(<Precios />);
    expect(container.textContent).not.toContain('Pago seguro con');
    expect(container.textContent).not.toContain('Tu pago lo gestiona Stripe');
  });
});
