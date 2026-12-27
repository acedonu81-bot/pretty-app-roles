import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// Regresión (17 nov 2026): el asistente de bienvenida dejó de abrirse para
// TODO el mundo desde el 12 nov por la noche. Dashboard leía `loading` de
// useProfile() en su propio cuerpo, que está POR ENCIMA del <ProfileProvider>
// que el propio Dashboard pinta: ahí useProfile() devuelve el valor por
// defecto del contexto (loading: true, role: 'dj') para siempre, y la
// condición `showWizard && !profileLoading` nunca se cumplía. InusualDJ se
// registró sin oficio, nadie le abrió el asistente y se quedó en 'pending'.
//
// El test de OnboardingWizard no lo podía ver porque simula useProfile. Este
// pinta el Dashboard de verdad con el ProfileProvider de verdad.

const datos = vi.hoisted(() => ({
  fila: {} as Record<string, unknown>,
  iphone: true,
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'u1', user_metadata: {} }, loading: false }),
}));

vi.mock('@/integrations/supabase/client', () => {
  // Cadena tipo query-builder: cualquier método devuelve otra cadena y al
  // esperarla resuelve con `datos`. Solo `profiles` devuelve la fila del test.
  const cadena = (filas: unknown[]): any =>
    new Proxy(() => {}, {
      get: (_t, prop) => {
        if (prop === 'then') return (ok: (v: unknown) => unknown) => ok({ data: filas, error: null, count: filas.length });
        if (prop === 'maybeSingle' || prop === 'single') {
          return () => Promise.resolve({ data: filas[0] ?? null, error: null });
        }
        return () => cadena(filas);
      },
    });
  const canal: any = { on: () => canal, subscribe: () => canal, unsubscribe: () => {} };
  return {
    supabase: {
      from: (tabla: string) => cadena(tabla === 'profiles' ? [datos.fila] : []),
      rpc: () => Promise.resolve({ data: null, error: null }),
      channel: () => canal,
      removeChannel: () => {},
      auth: {
        getSession: () => Promise.resolve({ data: { session: null } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
      storage: { from: () => ({ upload: vi.fn(), getPublicUrl: () => ({ data: { publicUrl: '' } }) }) },
    },
  };
});

// Piezas pesadas del panel que no intervienen en esta comprobación.
vi.mock('@/components/dashboard/DashboardSidebar', () => ({ default: () => null, DashboardSidebarInner: () => null }));
vi.mock('@/components/dashboard/DashboardTopbar', () => ({ default: () => null }));
vi.mock('@/components/dashboard/RecentBusinessViewLine', () => ({ default: () => null }));
vi.mock('@/components/dashboard/TodaysRequestsLine', () => ({ default: () => null }));
vi.mock('@/components/dashboard/NuevaOfertaBanner', () => ({ default: () => null }));
vi.mock('@/components/comunicados/ComunicadosCarrusel', () => ({ default: () => null }));
vi.mock('@/components/dashboard/PendingReviewsBanner', () => ({ default: () => null }));
vi.mock('@/components/dashboard/MobileBottomNav', () => ({ default: () => null }));
vi.mock('@/components/dashboard/NativeStackTransition', () => ({ NativeStackTransition: ({ children }: any) => children ?? null }));
vi.mock('@/components/AdminGuard', () => ({ default: ({ children }: any) => children ?? null }));
vi.mock('@/components/PushAskCard', () => ({ default: () => null }));
vi.mock('@/components/AppIconBadge', () => ({ default: () => null }));
vi.mock('@/components/dashboard/PerfilTabs', () => ({ default: () => null }));
vi.mock('@/components/FuegosArtificiales', () => ({ default: () => null }));
vi.mock('@/components/halloween/HalloweenPanel', () => ({ default: () => null }));
vi.mock('@/components/movember/Movember', () => ({ MovemberFranja: () => null }));
vi.mock('@/components/dia25n/Dia25N', () => ({ Franja25N: () => null }));
vi.mock('@/components/navidad/Navidad', () => ({ FranjaNavidad: () => null }));
vi.mock('@/components/dashboard/OnboardingTour', () => ({ default: () => null }));
vi.mock('@/components/dashboard/ConsejosPanel', () => ({ default: () => null }));
vi.mock('@/components/dashboard/SupportChat', () => ({ default: () => null }));
vi.mock('@/components/AmbientBackground', () => ({ default: () => null }));
vi.mock('@/components/dashboard/views/ProfileView', () => ({ default: () => <div data-testid="vista-profile" /> }));
vi.mock('@/components/dashboard/views/DJView', () => ({ default: () => <div data-testid="vista-dj" /> }));
vi.mock('@/components/dashboard/views/EmpresarioView', () => ({ default: () => <div data-testid="vista-empresario" /> }));
vi.mock('@/components/dashboard/views/ExplorarView', () => ({ default: () => <div data-testid="vista-explorar" /> }));
vi.mock('@/components/dashboard/views/StaffView', () => ({ default: () => null }));

// Las dos piezas que sí se observan.
vi.mock('@/components/OnboardingWizard', () => ({ default: () => <div data-testid="asistente-alta" /> }));
vi.mock('@/components/FeedbackWebCard', () => ({ default: ({ rol }: { rol?: string }) => <div data-testid="rol-en-dashboard">{rol}</div> }));

vi.mock('@/lib/capacitor', async (orig) => ({ ...(await orig<object>()), isNative: true, get isIOS() { return datos.iphone; } }));

import Dashboard from '@/pages/Dashboard';

const montar = () =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/dashboard']}>
        <Dashboard />
      </MemoryRouter>
    </HelmetProvider>,
  );

const perfilNuevo = (cambios: Record<string, unknown> = {}) => ({
  id: 'p1', user_id: 'u1', is_primary: true, display_name: 'InusualDJ',
  role: 'pending', roles: [], zone: 'España', photo_url: null,
  ...cambios,
});

describe('Dashboard en la app: DJ de Madrid sin plan', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_COBROS_ACTIVOS', 'true');
    localStorage.setItem('xpeak_onboarded_u1', '1');
    datos.fila = perfilNuevo({ role: 'dj', roles: ['dj'], zone: 'Madrid', photo_url: 'https://x.test/f.jpg', subscription_tier: 'free', is_public: false, oculta_por_pago: true });
  });

  it('en Android entra al panel, sabe que no se ve y no se le habla de pagar', async () => {
    datos.iphone = false;
    montar();
    const aviso = await screen.findByText('Tu ficha todavía no se ve.', {}, { timeout: 3000 });
    expect(aviso.parentElement?.textContent).not.toMatch(/plan|pag/i);
    expect(screen.queryByRole('button', { name: 'Elegir plan' })).toBeNull();
    await new Promise(r => setTimeout(r, 300));
    expect(screen.queryByTestId('asistente-alta')).toBeNull();
  });

  it('en iPhone puede ir a los planes, que se compran con Apple, y el asistente no le tapa', async () => {
    datos.iphone = true;
    montar();
    expect(await screen.findByRole('button', { name: 'Elegir plan' }, { timeout: 3000 })).toBeTruthy();
    expect(screen.queryByTestId('asistente-alta')).toBeNull();
  });
});
