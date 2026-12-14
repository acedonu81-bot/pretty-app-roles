import { describe, it, expect, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ReproductorConcursoProvider } from '@/components/concurso/ReproductorConcurso';

const cargado = vi.hoisted(() => vi.fn());
vi.mock('@/components/concurso/ContadorBarra', () => { cargado(); return { default: () => null }; });

describe('reproductor', () => {
  // Si se pide al pulsar play y entretanto se ha publicado otra versión, el
  // archivo ya no existe y la app se recarga (14 dic 2026).
  it('pide el contador al abrir la app, sin esperar al play', async () => {
    render(<MemoryRouter><ReproductorConcursoProvider><p>hola</p></ReproductorConcursoProvider></MemoryRouter>);
    await waitFor(() => expect(cargado).toHaveBeenCalled());
  });
});
