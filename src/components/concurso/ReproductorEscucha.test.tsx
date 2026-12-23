import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// La barra de abajo también cuenta escuchas de 5 minutos (10 nov 2026: antes
// solo contaban en la ficha del set y el usuario escuchó uno anclado sin que sumara).
const rpc = vi.fn(() => Promise.resolve({ data: true, error: null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...(a as [])) } }));
vi.mock('@/lib/escuchas', async (orig) => ({ ...(await orig<typeof import('@/lib/escuchas')>()), navegadorNoCuenta: () => false }));

import { ReproductorConcursoProvider, useReproductorConcurso } from './ReproductorConcurso';

const Anclar = ({ escucha }: { escucha?: { djUserId: string; setUrl: string } }) => {
  const { reproducir } = useReproductorConcurso();
  return <button onClick={() => reproducir({ url: 'https://x/set.mp3', audioSrc: 'https://x/set.mp3', titulo: 'Set', escucha })}>anclar</button>;
};

const esperar = (ms = 50) => act(async () => { await new Promise(r => setTimeout(r, ms)); });

const sonar = (segundos: number) => {
  const audio = document.querySelector('audio')!;
  fireEvent.play(audio);
  for (let t = 0; t <= segundos; t++) {
    Object.defineProperty(audio, 'currentTime', { value: t, configurable: true });
    act(() => { fireEvent.timeUpdate(audio); });
  }
};

describe('escuchas desde la barra de abajo', () => {
  beforeEach(() => rpc.mockClear());

  it('registra la escucha a los 5 minutos de un set de DJ anclado', async () => {
    render(<MemoryRouter><ReproductorConcursoProvider><Anclar escucha={{ djUserId: 'dj-1', setUrl: 'https://x/set.mp3' }} /></ReproductorConcursoProvider></MemoryRouter>);
    fireEvent.click(screen.getByText('anclar'));
    // El contador va en un chunk lazy: con la máquina cargada (suite completa) 50 ms no
    // bastan y los timeUpdate se pierden; esta espera inicial es la que hace intermitente el test.
    await waitFor(() => expect(document.querySelector('audio')).toBeTruthy(), { timeout: 5000 });
    await esperar(500);
    sonar(299);
    await esperar();
    expect(rpc).not.toHaveBeenCalled();
    sonar(301);
    await esperar();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('registrar_escucha', expect.objectContaining({ p_dj: 'dj-1', p_set_url: 'https://x/set.mp3' }));
  });

  it('sin DJ (sesiones del concurso) no registra nada', async () => {
    render(<MemoryRouter><ReproductorConcursoProvider><Anclar /></ReproductorConcursoProvider></MemoryRouter>);
    fireEvent.click(screen.getByText('anclar'));
    await waitFor(() => expect(document.querySelector('audio')).toBeTruthy(), { timeout: 5000 });
    await esperar(500);
    sonar(400);
    await esperar();
    expect(rpc).not.toHaveBeenCalled();
  });
});
