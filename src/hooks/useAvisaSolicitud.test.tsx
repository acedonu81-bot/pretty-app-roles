import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import type { ReactElement } from 'react';
import { empiezaSolicitud } from '@/lib/timbreDj';

const { logEvent } = vi.hoisted(() => ({ logEvent: vi.fn() }));
vi.mock('@/lib/track', async original => ({ ...(await original<object>()), logEvent }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/hooks/useEsOrganizador', () => ({ useEsOrganizador: () => ({ data: true, isLoading: false }) }));
vi.mock('@/lib/eventCart', async original => ({
  ...(await original<object>()),
  useEventCart: () => ({ items: [{ userId: 'p1', displayName: 'Ana', role: 'dj', hourlyRate: 40 }], remove: vi.fn(), clear: vi.fn() }),
}));

import MultiRequestModal from '@/components/MultiRequestModal';
import PublicContactModal from '@/components/PublicContactModal';
import EventCartCheckoutModal from '@/components/EventCartCheckoutModal';
import FlashBookingRequestModal from '@/components/dashboard/FlashBookingRequestModal';
import ChecklistEventoEmpresa from '@/pages/ChecklistEventoEmpresa';

const nada = () => {};
const casos: [string, ReactElement][] = [
  ['varios', <MultiRequestModal categoryLabel="DJs" city="Madrid" pros={[{ user_id: 'p1', display_name: 'Ana', role: 'dj' }]} onClose={nada} />],
  ['ficha', <PublicContactModal professionalName="Ana" professionalUserId="p1" professionalRole="dj" professionalZone="Madrid" onClose={nada} />],
  ['cesta', <EventCartCheckoutModal onClose={nada} />],
  ['flash', <FlashBookingRequestModal professionalName="Ana" professionalRole="dj" professionalUserId="p1" onClose={nada} />],
  ['checklist-empresa', <ChecklistEventoEmpresa />],
];

describe('los demás formularios de solicitud avisan al panel admin', () => {
  beforeEach(() => logEvent.mockClear());
  it.each(casos)('%s: una sola vez, al tocar el primer campo', async (nombre, ui) => {
    render(
      <HelmetProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider></HelmetProvider>,
    );
    const horario = await screen.findByPlaceholderText('De 22:00 a 03:00');
    const avisos = () => logEvent.mock.calls.map(c => c[2]).filter(d => empiezaSolicitud(d));
    const trampa = document.querySelector('input[name="website"]');
    if (trampa) fireEvent.change(trampa, { target: { value: 'bot' } });
    expect(avisos()).toHaveLength(0);
    fireEvent.change(horario, { target: { value: 'De 21 a 2' } });
    fireEvent.change(horario, { target: { value: 'De 21 a 3' } });
    expect(avisos()).toHaveLength(1);
    expect(avisos()[0]).toContain(`form=${nombre} `);
  });
});
