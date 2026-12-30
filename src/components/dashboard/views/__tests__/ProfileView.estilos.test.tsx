import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';

// Los estilos de un DJ, a la vista (30 dic 2026): estaban dentro de «Añadir más detalles
// (opcional)» y 6 de los 10 DJs de Barcelona no los habían puesto.
const perfil: Record<string, unknown> = {};
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'yo' } }) }));
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => perfil }));
vi.mock('@/integrations/supabase/client', () => {
  const q: Record<string, unknown> = {};
  const cadena = new Proxy(q, { get: (_, k) => k === 'then' ? (r: (v: unknown) => unknown) => r({ data: null, error: null }) : () => cadena });
  return { supabase: { from: () => cadena, rpc: () => cadena, functions: { invoke: async () => ({ data: null }) } } };
});
vi.mock('@/components/dashboard/TarjetaReferidos', () => ({ default: () => null }));
vi.mock('@/components/dashboard/AudioUpload', () => ({ default: () => null }));
vi.mock('@/components/dashboard/TrayectoriaEditor', () => ({ default: () => null }));
vi.mock('@/components/dashboard/ProductionsUpload', () => ({ default: () => null }));
vi.mock('@/components/dashboard/PortfolioUpload', () => ({ default: () => null }));
vi.mock('@/components/directo/TarjetaHazDirecto', () => ({ default: () => null }));
vi.mock('@/components/dashboard/Ficha3dPropia', () => ({ default: () => null }));

import ProfileView from '../ProfileView';

const montar = (datos: Record<string, unknown>) => {
  Object.keys(perfil).forEach(k => delete perfil[k]);
  Object.assign(perfil, { display_name: 'Prueba', zone: 'Barcelona', genres: [], roles: [datos.role], languages: [], refresh: vi.fn(), updateField: vi.fn(), loading: false, ...datos });
  render(<ProfileView />);
};
const plegable = () => document.getElementById('ps-mas') as HTMLElement;

describe('ProfileView: estilos', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('un DJ los tiene fuera del plegable, y el plegable vacío no sale', () => {
    montar({ role: 'dj' });
    const campo = screen.getByText('Géneros musicales');
    expect(plegable().contains(campo)).toBe(false);
    expect(screen.queryByText('Añadir más detalles (opcional)')).toBeNull();
  });
  it('puede marcar «Todo tipo de música»', () => {
    montar({ role: 'dj' });
    const campo = within(document.getElementById('ps-estilos') as HTMLElement);
    fireEvent.click(campo.getByText('Seleccionar...'));
    fireEvent.click(campo.getByRole('button', { name: 'Todo tipo de música' }));
    expect(campo.getByText('1 seleccionado')).toBeTruthy();
  });
  it('un DJ que alquila equipo conserva el plegable', () => {
    montar({ role: 'dj', roles: ['dj', 'alquiler'] });
    expect(screen.getByText('Añadir más detalles (opcional)')).toBeTruthy();
  });
  it('en los demás oficios sigue dentro', () => {
    montar({ role: 'mago' });
    expect(plegable().contains(screen.getByText('Especialidades'))).toBe(true);
    expect(screen.getByText('Añadir más detalles (opcional)')).toBeTruthy();
  });
});
