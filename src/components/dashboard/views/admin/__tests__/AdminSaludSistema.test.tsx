import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

// 1-2 dic 2026: "Descartar todas" daba 500 siempre. Un usuario con varios
// perfiles sale una vez por perfil con la misma clave (perfil_invisible|user_id),
// y un upsert con la clave repetida en el mismo lote lo rechaza Postgres entero
// (21000). La pantalla las quitaba igual y volvían al recargar.

const estado: { enviado: { clave: string }[] | null; error: { message: string } | null } = { enviado: null, error: null };

const alerta = (clave: string, asunto: string) => ({ tipo: 'perfil_invisible', severidad: 'medio', asunto, detalle: 'Sin foto', cuando: null, clave });

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: async () => ({ data: [alerta('perfil_invisible|u1', 'Yamohe'), alerta('perfil_invisible|u1', 'Mohe Deluxe show'), alerta('crash|x', 'Otra')], error: null }),
    auth: { getUser: async () => ({ data: { user: { id: 'admin' } } }) },
    from: () => ({ upsert: async (filas: { clave: string }[]) => { estado.enviado = filas; return { error: estado.error }; } }),
    channel: () => { const c: any = { on: () => c, subscribe: () => c }; return c; },
    removeChannel: async () => {},
  },
}));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import AdminSaludSistema from '../AdminSaludSistema';

beforeEach(() => { estado.enviado = null; estado.error = null; });
afterEach(cleanup);

describe('AdminSaludSistema: descartar todas', () => {
  it('manda cada clave una sola vez', async () => {
    render(<AdminSaludSistema />);
    fireEvent.click(await screen.findByTitle(/Marca todo lo de ahora como visto/));
    await waitFor(() => expect(estado.enviado).not.toBeNull());
    expect(estado.enviado!.map(f => f.clave)).toEqual(['perfil_invisible|u1', 'crash|x']);
  });

  it('si el servidor falla, las alertas siguen en pantalla', async () => {
    estado.error = { message: 'boom' };
    render(<AdminSaludSistema />);
    fireEvent.click(await screen.findByTitle(/Marca todo lo de ahora como visto/));
    await waitFor(() => expect(estado.enviado).not.toBeNull());
    expect(screen.getByText('Otra')).toBeTruthy();
  });
});
