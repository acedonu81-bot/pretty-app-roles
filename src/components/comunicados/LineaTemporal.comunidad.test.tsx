import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LineaTemporal from './LineaTemporal';
import type { Comunicado } from '@/lib/comunicados';

const c = (id: string, tipo: string): Comunicado => ({
  id, titulo: `Titulo ${id}`, cuerpo: 'x', imagen_url: null, video_url: null, cta_texto: null, cta_url: null,
  categoria: 'todos', tipo, push: false, fijado: false, caduca_at: '2099-01-01', destinatarios: 0, created_at: '2026-12-01T10:00:00Z',
});

const pinta = (extra = {}) => render(
  <MemoryRouter>
    <LineaTemporal lista={[c('1', 'xpeak'), c('2', 'comunidad')]} hrefDe={() => '/x'} comunidad={<p>MURO DEL TABLON</p>} {...extra} />
  </MemoryRouter>,
);

describe('LineaTemporal con tablón', () => {
  it('ya no existe la pestaña Siguiendo', () => {
    pinta();
    expect(screen.queryByRole('button', { name: /Siguiendo/ })).toBeNull();
  });

  it('Comunidad pinta el muro y conserva los comunicados de comunidad', () => {
    pinta();
    fireEvent.click(screen.getByRole('button', { name: /Comunidad/ }));
    expect(screen.getByText('MURO DEL TABLON')).toBeTruthy();
    expect(screen.getByText('Titulo 2')).toBeTruthy();
    expect(screen.queryByText('Titulo 1')).toBeNull();
  });

  it('el antiguo filtro "siguiendo" abre Comunidad', () => {
    pinta({ filtroInicial: 'siguiendo' });
    expect(screen.getByText('MURO DEL TABLON')).toBeTruthy();
  });

  it('punto verde en Comunidad si hay anuncios nuevos', () => {
    pinta({ comunidadNuevo: true });
    expect(screen.getByLabelText('Hay anuncios nuevos')).toBeTruthy();
  });
});
