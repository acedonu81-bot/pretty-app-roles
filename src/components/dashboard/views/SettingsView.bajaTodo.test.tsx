import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Registro de lo que se manda a Supabase: tabla, operación, datos y filtros.
const llamadas: { tabla: string; op: string; datos?: unknown; filtro?: [string, unknown] }[] = [];

function consulta(tabla: string) {
  const estado: { op: string; datos?: unknown } = { op: 'select' };
  const resultado = { data: null, error: null };
  const q: any = {
    select: () => q,
    insert: (d: unknown) => { estado.op = 'insert'; estado.datos = d; llamadas.push({ tabla, op: 'insert', datos: d }); return q; },
    upsert: (d: unknown) => { estado.op = 'upsert'; llamadas.push({ tabla, op: 'upsert', datos: d }); return q; },
    update: (d: unknown) => { estado.op = 'update'; estado.datos = d; return q; },
    delete: () => { estado.op = 'delete'; return q; },
    eq: (col: string, val: unknown) => {
      if (estado.op === 'update' || estado.op === 'delete') llamadas.push({ tabla, op: estado.op, datos: estado.datos, filtro: [col, val] });
      return q;
    },
    in: () => q, order: () => q, limit: () => q, neq: () => q, is: () => q, gte: () => q,
    maybeSingle: async () => resultado, single: async () => resultado,
    then: (ok: (r: unknown) => unknown, ko?: (e: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok, ko),
  };
  return q;
}

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (t: string) => consulta(t),
    rpc: async () => ({ data: null, error: null }),
    functions: { invoke: async () => ({ data: null, error: null }) },
    auth: { updateUser: async () => ({ error: null }), getSession: async () => ({ data: { session: null } }) },
    storage: { from: () => ({ upload: async () => ({ error: null }), getPublicUrl: () => ({ data: { publicUrl: '' } }) }) },
  },
}));

const revoke = vi.fn(async () => {});
vi.mock('@/lib/pushNotifications', () => ({
  requestPushPermission: vi.fn(), revokePushPermission: () => revoke(),
  isPushSubscribed: () => true, showLocalNotification: vi.fn(), isPushSupported: () => true,
}));
vi.mock('@/lib/pushNative', () => ({ esAppNativa: () => false, registrarPushNativo: vi.fn(), recordarAvisosApagados: vi.fn() }));

const usuario = { id: 'user-1', email: 'pro@ejemplo.es' };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: usuario, signOut: vi.fn() }) }));

const perfil: any = {
  id: 'perfil-1', role: 'dj', roles: ['dj'], name: 'Prueba', email_opt_out: false, marketing_consent: true,
  is_public: true, show_online: true, is_flash_active: true, hourly_rate: 0, allProfiles: [], maxProfiles: 1,
  updateField: vi.fn(async () => true), refresh: vi.fn(async () => {}), switchProfile: vi.fn(), createProfile: vi.fn(),
};
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => perfil }));

// jsdom no trae la API de notificaciones del navegador.
(globalThis as any).Notification = { permission: 'granted' };

import SettingsView from './SettingsView';

beforeEach(() => {
  llamadas.length = 0;
  revoke.mockClear();
  perfil.email_opt_out = false;
  perfil.marketing_consent = true;
  localStorage.clear();
});

describe('Ajustes: darme de baja de todo', () => {
  it('apaga push, avisos, emails y marketing en todos los perfiles', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<MemoryRouter><SettingsView /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Darme de baja de todo' }));

    await waitFor(() => expect(perfil.refresh).toHaveBeenCalled());
    expect(revoke).toHaveBeenCalled();
    expect(llamadas).toContainEqual({ tabla: 'push_subscriptions', op: 'delete', datos: undefined, filtro: ['user_id', 'user-1'] });
    expect(llamadas).toContainEqual({ tabla: 'profiles', op: 'update', datos: { email_opt_out: true, marketing_consent: false }, filtro: ['user_id', 'user-1'] });
    const prefs = llamadas.find(l => l.tabla === 'alert_preferences' && l.op === 'upsert')?.datos as Record<string, unknown>;
    expect(prefs).toMatchObject({
      user_id: 'user-1', notif_messages: false, notif_flash: false, notif_top_weekend: false, bolo_24h: false,
      email_flash: false, email_bolo_24h: false, nuevos_bolos: false,
    });
    expect(localStorage.getItem('xpeak_email_flash')).toBe('false');
  });

  it('si el usuario cancela la confirmación no toca nada', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<MemoryRouter><SettingsView /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Darme de baja de todo' }));
    await new Promise(r => setTimeout(r, 20));
    expect(revoke).not.toHaveBeenCalled();
    expect(llamadas.filter(l => ['push_subscriptions', 'profiles', 'alert_preferences'].includes(l.tabla))).toEqual([]);
  });
});
