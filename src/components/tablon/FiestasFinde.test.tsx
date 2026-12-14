import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import FiestasFinde from './FiestasFinde';
import type { Anuncio } from '@/lib/tablon';

const pasado = { id: 'e1', tipo: 'evento', titulo: 'Entrevista', fecha_evento: '2020-01-01', hora: '20:00:00', foto_path: null, autor_nombre: 'DJ', voy: 2, yo_voy: false } as Anuncio;

describe('FiestasFinde sin nada por venir', () => {
  it('enseña el último celebrado, sin botón Voy y sin decir que es este finde', () => {
    render(<FiestasFinde fiestas={[]} celebrado={pasado} onVoy={vi.fn()} onPublicar={vi.fn()} />);
    expect(screen.getByText('Entrevista')).toBeInTheDocument();
    expect(screen.getByText('Ya celebrado')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Último evento/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Voy/ })).toBeNull();
  });
});
