import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const entorno = vi.hoisted(() => ({ nativo: false, cobros: true }));
vi.mock('@/lib/capacitor', () => ({ get isNative() { return entorno.nativo; } }));
vi.mock('@/lib/pagos', () => ({ cobrosActivos: () => entorno.cobros }));

import { LineaAlta, AvisoPlanCiudad, DesayunoLateral } from './AvisoPlanAlta';

describe('Registro: el plan se cuenta antes de crear la cuenta', () => {
  beforeEach(() => { entorno.nativo = false; entorno.cobros = true; });

  it('al profesional se le dice que entra sin tarjeta y que contestar pide plan', () => {
    const { container } = render(<LineaAlta rol="profesional" />);
    expect(container.textContent).toMatch(/sin tarjeta/i);
    expect(container.textContent).toMatch(/para contestar a los clientes necesitas un plan/);
    expect(container.textContent).toMatch(/Madrid, Barcelona y Andalucía/);
    expect(container.textContent).toMatch(/6,99\s€ al mes/);
  });

  it('a quien viene como camarero no le habla de planes; al empresario, como estaba', () => {
    expect(render(<LineaAlta rol="staff" />).container.textContent).toBe('Solo 30 segundos');
    expect(render(<LineaAlta rol="empresario" />).container.textContent).toBe('Solo 30 segundos · Sin tarjeta de crédito');
  });

  it.each(['Madrid', 'Barcelona', 'Granada'])('en %s sale el aviso con precio, prueba y tarjeta', ciudad => {
    render(<AvisoPlanCiudad rol="profesional" ciudad={ciudad} />);
    const t = screen.getByRole('status').textContent ?? '';
    expect(t).toMatch(/6,99\s€ al mes/);
    expect(t).toMatch(/primer mes es de prueba/);
    expect(t).toMatch(/tarjeta/);
  });

  it('fuera de las zonas de pago, sin ciudad o con otro oficio no sale', () => {
    render(<><AvisoPlanCiudad rol="profesional" ciudad="Valencia" /><AvisoPlanCiudad rol="profesional" ciudad="" /><AvisoPlanCiudad rol="staff" ciudad="Madrid" /></>);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('en las apps avisa del plan sin precio ni mes de prueba (allí no existe)', () => {
    entorno.nativo = true;
    const { container } = render(<><LineaAlta rol="dj" /><AvisoPlanCiudad rol="dj" ciudad="Madrid" /></>);
    expect(container.textContent).toMatch(/plan/);
    expect(container.textContent).not.toMatch(/€|prueba/);
  });

  it('el dibujo del desayuno sale con el precio del plan en las zonas de pago', async () => {
    render(<AvisoPlanCiudad rol="profesional" ciudad="Madrid" />);
    expect(await screen.findByRole('button', { name: /desayuno cuesta 6,99\s€.*XPEAK cuesta 6,99\s€/ })).toBeInTheDocument();
  });

  it('el dibujo no sale en las apps, ni a otros oficios, ni sin cobros', () => {
    const vacio = (rol: string) => expect(render(<DesayunoLateral rol={rol} />).container.innerHTML).toBe('');
    vacio('staff'); vacio('empresario');
    entorno.cobros = false; vacio('dj');
    entorno.cobros = true; entorno.nativo = true; vacio('dj');
  });
});
