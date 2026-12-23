import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: async () => ({ data: [], error: null }),
    storage: { from: () => ({ getPublicUrl: (p: string) => ({ data: { publicUrl: p } }) }) },
  },
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => ({ role: null, zone: null }) }));
vi.mock('@/hooks/useDirectoAhora', () => ({ useDirectoAhora: () => ({ directos: [] }) }));
vi.mock('@/hooks/usePodioSets', () => ({ usePodioSets: () => [] }));
vi.mock('@/hooks/useIsAdmin', () => ({ useIsAdmin: () => ({ isAdmin: false }) }));
vi.mock('@/components/FooterPublic', () => ({ default: () => null }));

import Comunidad from './Comunidad';

describe('/comunidad sin sesión', () => {
  it('se ve el muro y publicar lleva al registro', async () => {
    render(
      <HelmetProvider><MemoryRouter initialEntries={['/comunidad']}>
        <Routes><Route path="/comunidad" element={<Comunidad />} /><Route path="/auth" element={<p>PANTALLA DE REGISTRO</p>} /></Routes>
      </MemoryRouter></HelmetProvider>,
    );
    expect(await screen.findByText(/Todavía no hay anuncios/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Publicar Trabajo/ }));
    expect(await screen.findByText('PANTALLA DE REGISTRO')).toBeTruthy();
  });
});
