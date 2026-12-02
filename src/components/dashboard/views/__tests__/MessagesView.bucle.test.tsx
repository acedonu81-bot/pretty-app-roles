import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// 1-2 dic 2026: al entrar al chat desde un enlace (initialUserId), abrir la
// conversación recargaba la lista, la lista creaba un Set nuevo de bloqueados,
// eso recreaba openConversationWith y el efecto de abrir volvía a dispararse.
// Bucle sin fin: 70.600 peticiones/hora de un solo navegador.

const yo = { id: '11111111-1111-1111-1111-111111111111' };
const otro = '22222222-2222-2222-2222-222222222222';
const llamadas: string[] = [];

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: yo }) }));
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => ({ display_name: 'Yo', role: 'dj' }) }));
vi.mock('@/hooks/useDashboardBadges', () => ({ marcarAvisosMensajesLeidos: async () => {} }));
vi.mock('@/hooks/usePullToRefresh', () => ({ usePullToRefresh: () => ({ isRefreshing: false, triggerRefresh: () => {} }) }));
vi.mock('@/hooks/useAltoLibreEnPanel', () => ({ useAltoLibreEnPanel: () => [{ current: null }, undefined] }));
vi.mock('@/lib/pushAsk', () => ({ askForPush: () => {} }));
vi.mock('@/components/FuegosArtificiales', () => ({ celebrar: () => {} }));
vi.mock('../messages/ConversationList', () => ({ default: () => null }));
vi.mock('../messages/ChatWindow', () => ({ default: () => null, EmptyChatPlaceholder: () => null }));

vi.mock('@/integrations/supabase/client', () => {
  const datos = (tabla: string, modo: string) => {
    if (tabla === 'conversations' && modo === 'select') {
      return { data: [{ id: 'c1', participant_a: yo.id, participant_b: otro, last_message_at: null, deleted_by_a: false, deleted_by_b: false }], error: null };
    }
    return { data: [], error: null };
  };
  const consulta = (tabla: string) => {
    let modo = 'select';
    const q: any = {
      select: () => q, eq: () => q, neq: () => q, in: () => q, or: () => q, order: () => q, limit: () => q,
      update: () => { modo = 'update'; llamadas.push(`${tabla}:update`); return q; },
      insert: () => { modo = 'insert'; return q; },
      maybeSingle: () => { llamadas.push(`${tabla}:maybeSingle`); return Promise.resolve({ data: { id: 'c1' }, error: null }); },
      single: () => Promise.resolve({ data: { id: 'c1' }, error: null }),
      then: (ok: any, ko: any) => Promise.resolve(datos(tabla, modo)).then(ok, ko),
    };
    return q;
  };
  const canal: any = { on: () => canal, subscribe: () => canal };
  return { supabase: { from: consulta, channel: () => canal, removeChannel: async () => {}, rpc: async () => ({ data: null, error: null }), functions: { invoke: async () => ({}) } } };
});

import MessagesView from '../MessagesView';

afterEach(() => { cleanup(); llamadas.length = 0; });

describe('MessagesView: abrir chat desde un enlace', () => {
  it('abre la conversación una sola vez, no en bucle', async () => {
    render(<MemoryRouter><MessagesView initialUserId={otro} initialName="Carmen" /></MemoryRouter>);
    for (let i = 0; i < 20; i++) await act(async () => { await new Promise(r => setTimeout(r, 5)); });
    const aperturas = llamadas.filter(l => l === 'conversations:maybeSingle').length;
    expect(aperturas).toBe(1);
  });
});
