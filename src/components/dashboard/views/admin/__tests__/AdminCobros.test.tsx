import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import AdminCobros, { type DatosCobros } from '../AdminCobros';

// Lee la base de datos por su cuenta y su respuesta llegaba con las pruebas ya cerradas:
// "window is not defined" paraba la publicación aunque todo pasara (12 dic 2026).
vi.mock('../AdminEntregasPremium', () => ({ default: () => null }));

const dani = { user_id: 'u1', nombre: 'Daniel Torrez', email: 'd@x.es' };
const datos: DatosCobros = {
  resumen: {
    mes: '2026-11', cobrado: 1499, devuelto: 1499, neto: 0, cobros: 1, fallidos: 0, disputas: 0,
    ingresoMensual: 699, activas: { starter_mensual: 1, starter_anual: 0, business_mensual: 0, business_anual: 0 },
    conBaja: 0, impagadas: 0, fundadores: 110, lanzamiento: null,
  },
  suscripciones: [
    { user_id: 'u2', plan: 'starter', ciclo: 'mensual', estado: 'active', periodo_fin: '2026-12-23T10:00:00Z', cancela_al_final: false, updated_at: '2026-11-23', persona: { user_id: 'u2', nombre: 'Ana DJ', email: 'a@x.es' } },
    { user_id: 'u1', plan: 'business', ciclo: 'mensual', estado: 'canceled', periodo_fin: null, cancela_al_final: false, updated_at: '2026-11-22', persona: dani },
  ],
  movimientos: [
    { id: 're_1', fecha: '2026-11-23T11:00:00Z', tipo: 'devolucion', importe: -1499, concepto: 'Devolución', persona: dani, enlace: 'https://dashboard.stripe.com/payments/pi_1' },
    { id: 'ch_1', fecha: '2026-11-23T10:52:00Z', tipo: 'cobro', importe: 1499, concepto: 'Subscription creation', persona: dani, enlace: 'https://dashboard.stripe.com/payments/pi_1' },
  ],
};

describe('AdminCobros', () => {
  it('enseña el resumen, las suscripciones vivas y los movimientos con su perfil', async () => {
    render(<AdminCobros cargar={async () => datos} />);
    expect(await screen.findByText('Ingreso mensual recurrente')).toBeTruthy();
    expect(screen.getByText(/110 fundadores/)).toBeTruthy();
    expect(screen.getByText('Ana DJ')).toBeTruthy();
    expect(screen.queryByText('Cancelada')).toBeNull(); // las canceladas, ocultas por defecto
    expect(screen.getAllByText('Daniel Torrez').length).toBe(2);
    expect(screen.getAllByLabelText('Ver en Stripe')[0].getAttribute('href')).toContain('dashboard.stripe.com');
  });

  it('filtra por devoluciones y deja ver las canceladas', async () => {
    render(<AdminCobros cargar={async () => datos} />);
    await screen.findByText('Movimientos');
    fireEvent.click(screen.getByRole('button', { name: 'Devoluciones' }));
    expect(screen.getAllByText('Daniel Torrez').length).toBe(1);
    fireEvent.click(screen.getByLabelText(/Ver también canceladas/));
    expect(screen.getByText('Cancelada')).toBeTruthy();
  });

  it('quien abrió el pago y no lo terminó no sale como suscripción', async () => {
    const aMedias = { user_id: 'u3', plan: null, ciclo: null, estado: null, periodo_fin: null, cancela_al_final: false, updated_at: '2026-12-02', persona: { user_id: 'u3', nombre: 'Gonzalo', email: 'g@x.es' } };
    render(<AdminCobros cargar={async () => ({ ...datos, suscripciones: [...datos.suscripciones, aMedias] })} />);
    const prueba = await screen.findByRole('region', { name: 'Mes de prueba' });
    expect(within(prueba).getByText('Abrieron el pago y no lo terminaron (1)')).toBeTruthy();
    expect(within(prueba).getByText('Gonzalo')).toBeTruthy();
    expect(screen.getAllByText('Gonzalo').length).toBe(1);
    expect(within(prueba).getByText(/Nadie está en el mes de prueba/)).toBeTruthy();
  });

  it('enseña quién está en el mes de prueba y cuándo se le cobra (31 dic 2026)', async () => {
    const en = (dias: number) => new Date(Date.now() + dias * 86_400_000 - 60_000).toISOString();
    const trial = (id: string, nombre: string, dias: number, baja = false) => ({ user_id: id, plan: 'starter', ciclo: 'mensual', estado: 'trialing', periodo_fin: en(dias), cancela_al_final: baja, updated_at: en(0), persona: { user_id: id, nombre, email: `${id}@x.es` } });
    render(<AdminCobros cargar={async () => ({ ...datos, suscripciones: [...datos.suscripciones, trial('u5', 'Baja DJ', 20, true), trial('u4', 'Nueva DJ', 12)] })} />);
    const prueba = await screen.findByRole('region', { name: 'Mes de prueba' });
    expect(within(prueba).getByText('Mes de prueba (2)')).toBeTruthy();
    expect(within(prueba).getByText('Primer cobro en 12 días')).toBeTruthy();
    expect(within(prueba).getByText('Baja pedida')).toBeTruthy();
    expect(within(prueba).queryByText('Ana DJ')).toBeNull();
    expect(screen.getAllByText('Nueva DJ').length).toBe(1);
  });

  it('si Stripe falla lo dice y deja reintentar', async () => {
    render(<AdminCobros cargar={async () => { throw new Error('x'); }} />);
    expect(await screen.findByText(/No se han podido leer los cobros/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeTruthy();
  });
});
