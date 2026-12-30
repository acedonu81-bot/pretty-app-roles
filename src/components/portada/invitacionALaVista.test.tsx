import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { existsSync } from 'node:fs';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock('@/lib/metaPixel', () => ({ metaLead: vi.fn() }));
const logEvent = vi.hoisted(() => vi.fn());
vi.mock('@/lib/track', () => ({ logEvent, logEventDirecto: vi.fn() }));

import ParticularRequestModal from '@/components/ParticularRequestModal';
import { EN_LISTA } from '@/invitaciones/plantillas';
import { esconderOferta } from '@/invitaciones/oferta';
import FilaInvitaciones from './FilaInvitaciones';

const AVISO = /Y la invitación, también gratis/;
beforeEach(() => { localStorage.clear(); vi.stubEnv('VITE_INVITACIONES', '1'); vi.stubEnv('VITE_INVITACIONES_ANUNCIADAS', '1'); });
afterEach(() => vi.unstubAllEnvs());
const formulario = (props = {}) => render(<ParticularRequestModal onClose={() => {}} {...props} />);

describe('Fila de invitaciones en la portada', () => {
  it('cada diseño tiene su miniatura (si falta: scripts/invitaciones-miniaturas.mjs)', () => {
    for (const p of EN_LISTA) expect(existsSync(`public/images/invitaciones/mini/${p.id}.webp`), p.id).toBe(true);
  });
  it('enseña todos los diseños y al tocar uno se empieza con ese', () => {
    render(<MemoryRouter><FilaInvitaciones /></MemoryRouter>);
    expect(screen.getAllByRole('link', { name: /^Hacer la invitación/ })).toHaveLength(EN_LISTA.length);
    const p = EN_LISTA[2];
    fireEvent.click(screen.getByRole('link', { name: `Hacer la invitación con el diseño ${p.nombre}` }));
    expect(JSON.parse(localStorage.getItem('xpeak_invitacion')!).plantilla).toBe(p.id);
    expect(logEvent).toHaveBeenCalledWith('cta_click', '/', `portada_inv diseno=${p.id}`);
  });
});

describe('Aviso de la invitación en el formulario', () => {
  it('sale en el primer paso, sin enlace que saque de la solicitud', () => {
    formulario();
    const caja = screen.getByText(AVISO).closest('div')!;
    expect(caja.textContent).toContain('Al enviar tu solicitud');
    expect(caja.querySelector('a, button')).toBeNull();
  });
  it('no promete la oferta tras enviar a quien pide que lo organicemos', () => {
    formulario();
    fireEvent.click(screen.getByRole('button', { name: /organizadlo vosotros/ }));
    expect(screen.queryByText(/Al enviar tu solicitud podrás/)).toBeNull();
  });
  it('no sale en el paso 2, ni apagada, ni a quien dijo «Ahora no»', () => {
    const a = formulario({ inicial: { service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' } });
    expect(screen.queryByText(AVISO)).toBeNull(); a.unmount();
    vi.stubEnv('VITE_INVITACIONES_ANUNCIADAS', '');
    const b = formulario(); expect(screen.queryByText(AVISO)).toBeNull(); b.unmount();
    vi.stubEnv('VITE_INVITACIONES_ANUNCIADAS', '1'); esconderOferta();
    formulario(); expect(screen.queryByText(AVISO)).toBeNull();
  });
});
