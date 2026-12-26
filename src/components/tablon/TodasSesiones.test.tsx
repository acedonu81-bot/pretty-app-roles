import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const s = (n: number) => ({ set_url: `https://set/${n}`, dj_user_id: `dj${n}`, nombre: `DJ ${n}`, foto: null, titulo: `Sesión ${n}`, portada: null, escuchas: 10 - n });
vi.mock('@/hooks/usePodioSets', () => ({ usePodioSets: () => [1, 2, 3].map(s) }));
vi.mock('@/hooks/useSesionesRanking', () => ({ useSesionesRanking: () => [1, 2, 3, 4, 5].map(s) }));
vi.mock('@/components/SetFilaArtista', () => ({ default: ({ url }: { url: string }) => <div data-testid="reproductor">{url}</div> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));

import TodasSesiones from './TodasSesiones';

describe('TodasSesiones', () => {
  it('empieza en la 4 y no repite las del podio', () => {
    render(<TodasSesiones onRegistro={() => {}} />);
    expect(screen.getAllByRole('listitem').map(li => li.textContent)).toEqual(['4Sesión 4DJ 4 · 6 escuchas', '5Sesión 5DJ 5 · 5 escuchas']);
  });
  it('al tocar una sale su reproductor', async () => {
    render(<TodasSesiones onRegistro={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar Sesión 5 de DJ 5' }));
    expect((await screen.findByTestId('reproductor')).textContent).toBe('https://set/5');
  });
});
