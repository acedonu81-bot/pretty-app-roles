import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TarjetaAnuncio from './TarjetaAnuncio';
import type { Anuncio } from '@/lib/tablon';

const evento = (fecha: string): Anuncio => ({
  id: 'e1', tipo: 'evento', titulo: 'Entrevista', texto: 'Texto', ciudad: 'Madrid', precio: null,
  fecha_evento: fecha, hora: '20:00:00', foto_path: null, created_at: new Date().toISOString(),
  autor_id: 'u1', autor_nombre: 'DJ', autor_foto: null, bloqueado: false, pronto: false,
  megusta: 1, yo_megusta: false, voy: 2, yo_voy: false, mio: false, estado: 'publicado',
});
const pinta = (a: Anuncio) => render(<TarjetaAnuncio anuncio={a} conSesion onContactar={vi.fn()} onVerPlan={vi.fn()} onRegistro={vi.fn()} onAlternar={vi.fn()} />);

describe('TarjetaAnuncio: evento pasado', () => {
  it('se marca como ya celebrado y no deja apuntarse', () => {
    pinta(evento('2020-01-01'));
    expect(screen.getByText(/Ya celebrado/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Voy/ })).toBeNull();
  });

  it('uno que está por venir sigue con su botón', () => {
    pinta(evento('2099-01-01'));
    expect(screen.getByRole('button', { name: /Voy/ })).toBeInTheDocument();
    expect(screen.queryByText(/Ya celebrado/)).toBeNull();
  });
});
