import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const movil = vi.hoisted(() => ({ platform: 'android', iosBrowser: 'safari', isStandalone: false }));
const pedir = vi.hoisted(() => vi.fn(async () => true));
vi.mock('@/hooks/useInstallPrompt', () => ({ useInstallPrompt: () => movil }));
vi.mock('@/lib/pushNotifications', () => ({ requestPushPermission: pedir, isPushSupported: () => false, isPushSubscribed: () => false }));
vi.mock('@/lib/track', () => ({ track: () => {} }));
vi.mock('sonner', () => ({ toast: { success: () => {}, error: () => {} } }));
vi.mock('@/components/IosInstallSheet', () => ({ default: ({ onClose }: { onClose: () => void }) => <button onClick={onClose}>pasos iPhone</button> }));

import AvisosAlta, { faltanAvisos } from '@/components/AvisosAlta';
import { PUSH_ASK_SESION } from '@/lib/pushAsk';

const montar = (rol = 'dj') => {
  const onFin = vi.fn(); const onTelefono = vi.fn(async (_t: string) => true);
  render(<AvisosAlta userId="u1" rol={rol} ciudad="Madrid" onFin={onFin} onTelefono={rol === 'dj' ? onTelefono : undefined} />);
  return { onFin, onTelefono };
};

describe('AvisosAlta', () => {
  beforeEach(() => {
    sessionStorage.clear(); pedir.mockClear(); movil.platform = 'android';
    vi.stubGlobal('Notification', { permission: 'default' });
  });

  it('activa los avisos, guarda el teléfono y la tarjeta pequeña ya no sale', async () => {
    const { onFin, onTelefono } = montar();
    expect(screen.getByText(/¿Te avisamos cuando pidan DJ en Madrid\?/)).toBeTruthy();
    expect(sessionStorage.getItem(PUSH_ASK_SESION)).toBe('1');
    fireEvent.change(screen.getByLabelText(/Tu teléfono/), { target: { value: '600 000 000' } });
    fireEvent.click(screen.getByText('Sí, avísame'));
    await waitFor(() => expect(onFin).toHaveBeenCalled());
    expect(onTelefono).toHaveBeenCalledWith('600000000');
    expect(pedir).toHaveBeenCalledWith('u1');
  });

  it('se puede salir sin teléfono ni avisos', async () => {
    const { onFin, onTelefono } = montar();
    fireEvent.click(screen.getByText(/Ahora no/));
    await waitFor(() => expect(onFin).toHaveBeenCalled());
    expect(onTelefono).not.toHaveBeenCalled();
    expect(pedir).not.toHaveBeenCalled();
  });

  it('en iPhone enseña cómo ponerla en la pantalla de inicio', async () => {
    movil.platform = 'ios';
    expect(faltanAvisos(true)).toBe(true);
    const { onFin } = montar();
    fireEvent.click(screen.getByText('Poner XPEAK en mi iPhone'));
    fireEvent.click(await screen.findByText('pasos iPhone'));
    expect(onFin).toHaveBeenCalled();
    expect(pedir).not.toHaveBeenCalled();
  });

  it('a los demás oficios no les pide teléfono ni les habla de DJs', () => {
    montar('mago');
    expect(screen.queryByLabelText(/Tu teléfono/)).toBeNull();
    expect(screen.queryByText(/Los DJs/)).toBeNull();
  });
});
