import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock('@/lib/metaPixel', () => ({ metaLead: vi.fn() }));
vi.mock('@/lib/track', () => ({ logEvent: vi.fn(), logEventDirecto: vi.fn() }));
vi.mock('@/components/ParticularRequestModalLazy', async () => ({ default: (await import('@/components/ParticularRequestModal')).default }));

import InvitacionesPedir from '@/pages/InvitacionesPedir';
import PideMusica from './privada/PideMusica';
import { guardarParaPedir, leerParaPedir } from './pideMusica';
import { vacio } from './borrador';
import type { DatosInvitacion } from './reglas';

const fiesta = (d: Partial<DatosInvitacion> = {}): DatosInvitacion => ({ ...vacio().datos, tipo: 'Cumpleaños', nombre: 'Irene', edad: '30', fecha: '2099-02-14', hora: '20:30', lugar: 'Calle Mayor 3', ...d });
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.stubEnv('VITE_INVITACIONES', '1'); vi.stubEnv('VITE_INVITACIONES_ANUNCIADAS', '1'); });
afterEach(() => vi.unstubAllEnvs());

describe('Pedir DJ desde el panel de la invitación', () => {
  it('ofrece DJ, y mago o animador si cumple 11 o menos', () => {
    const a = render(<PideMusica codigo="c1" datos={fiesta()} />);
    expect(screen.getByRole('link', { name: 'Pedir DJ' }).getAttribute('href')).toBe('/invitaciones/pedir');
    a.unmount();
    render(<PideMusica codigo="c2" datos={fiesta({ edad: '4' })} />);
    expect(screen.getByRole('link', { name: 'Pedir animación' })).toBeTruthy();
  });
  it('lleva oficio, fiesta y fecha, y nunca el lugar ni el nombre', () => {
    guardarParaPedir('c1', fiesta());
    expect(leerParaPedir()).toEqual({ codigo: 'c1', service: 'DJ', eventType: 'Cumpleaños', date: '2099-02-14' });
  });
  it('«Ya lo tengo» la quita solo en esa fiesta', () => {
    const a = render(<PideMusica codigo="c1" datos={fiesta()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ya lo tengo' }));
    expect(screen.queryByText(/Ya tienes DJ/)).toBeNull();
    a.unmount();
    const b = render(<PideMusica codigo="c1" datos={fiesta()} />); expect(b.container.innerHTML).toBe(''); b.unmount();
    render(<PideMusica codigo="c2" datos={fiesta()} />);
    expect(screen.getByText(/Ya tienes DJ/)).toBeTruthy();
  });
  it('el formulario sale relleno y sin ofrecer otra invitación', () => {
    guardarParaPedir('c1', fiesta());
    render(<HelmetProvider><InvitacionesPedir /></HelmetProvider>);
    expect(screen.getByText('Pides: DJ · Cumpleaños')).toBeTruthy();
    expect((document.querySelector('input[type="date"]') as HTMLInputElement).value).toBe('2099-02-14');
    expect(screen.queryByText(/Y la invitación, también gratis/)).toBeNull();
  });
  it('con datos rotos el formulario sale vacío', () => {
    sessionStorage.setItem('xpeak_inv_pide', '{mal');
    render(<HelmetProvider><InvitacionesPedir /></HelmetProvider>);
    expect(screen.queryByText(/^Pides:/)).toBeNull();
  });
});
