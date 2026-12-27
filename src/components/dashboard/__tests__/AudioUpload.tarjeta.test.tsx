import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const A = 'https://soundcloud.com/a/uno';
const B = 'https://hearthis.at/a/dos/';
const h = vi.hoisted(() => ({ update: vi.fn(), error: null as null | { message: string }, role: 'dj' }));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    storage: { from: () => ({ list: async () => ({ data: [] }) }) },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { audio_session_urls: [A, B], sesion_tarjeta_url: null } }) }) }),
      update: (v: unknown) => { h.update(v); return { eq: async () => ({ error: h.error }) }; },
    }),
  },
}));
const user = { id: 'dj-1' };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user }) }));
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => ({ id: 'p1', role: h.role, roles: [], genres: [], subscription_tier: 'business' }) }));
vi.mock('@/hooks/useLimitesPlan', () => ({ useLimitesPlan: () => null }));
vi.mock('@/hooks/useSetFichas', () => ({ useSetFichas: () => ({ fichas: {}, recargar: vi.fn() }) }));
vi.mock('@/components/concurso/PresentarAlConcurso', () => ({ default: () => null }));
vi.mock('@/components/dashboard/BannerArtistaEditor', () => ({ default: () => null }));
vi.mock('@/components/dashboard/SetFichaEditor', () => ({ default: () => null }));

import AudioUpload from '../AudioUpload';

const SUENA = 'Suena en tu tarjeta del directorio';
const ELEGIR = 'Que suene esta en mi tarjeta';
// true si la marca está en la primera sesión (antes del botón de la otra).
const marcaPrimero = () =>
  !!(screen.getByText(SUENA).compareDocumentPosition(screen.getByText(ELEGIR)) & Node.DOCUMENT_POSITION_FOLLOWING);

describe('AudioUpload: qué sesión suena en la tarjeta', () => {
  beforeEach(() => {
    h.update.mockClear(); h.error = null; h.role = 'dj';
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
  });

  it('sin elegir suena la última, y al elegir otra se guarda y cambia la marca', async () => {
    render(<AudioUpload />);
    await screen.findByText(SUENA);
    expect(marcaPrimero()).toBe(false);
    fireEvent.click(screen.getByText(ELEGIR));
    await waitFor(() => expect(marcaPrimero()).toBe(true));
    expect(h.update).toHaveBeenCalledWith({ sesion_tarjeta_url: A });
  });

  it('si falla al guardar, la marca no se mueve', async () => {
    h.error = { message: 'x' };
    render(<AudioUpload />);
    fireEvent.click(await screen.findByText(ELEGIR));
    await waitFor(() => expect(screen.getByText(ELEGIR)).not.toBeDisabled());
    expect(marcaPrimero()).toBe(false);
  });

  it('a quien no es DJ no le sale', async () => {
    h.role = 'grupo';
    render(<AudioUpload />);
    await screen.findByText('2');
    expect(screen.queryByText(ELEGIR)).toBeNull();
  });
});
