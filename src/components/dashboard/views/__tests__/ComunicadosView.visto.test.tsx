import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ComunicadosView from '../ComunicadosView';

const marcarVisto = vi.fn(async () => {});

vi.mock('@/hooks/useFeedAlert', () => ({ useFeedAlert: () => ({ hayNuevo: true, marcarVisto }) }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/hooks/useTablonNuevos', () => ({ useTablonNuevos: () => ({ nuevos: 0 }) }));
vi.mock('@/hooks/useComunicados', () => ({
  useComunicados: () => ({ lista: [], leidos: new Set(), inter: {}, setInter: vi.fn(), marcarLeido: vi.fn(), cargado: true }),
}));
vi.mock('@/components/comunicados/LineaTemporal', () => ({ default: () => null }));

describe('Novedades', () => {
  it('al entrar marca como visto lo de la gente que sigues, para que el icono no se quede en verde', async () => {
    render(<MemoryRouter><ComunicadosView /></MemoryRouter>);
    await waitFor(() => expect(marcarVisto).toHaveBeenCalled());
  });
});
