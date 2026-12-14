import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/hooks/useProfile', () => ({ useProfile: () => ({ user_id: 'yo', role: 'empresario', subscription_tier: 'free' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: async () => ({ data: null }) } }));
vi.mock('@/components/FollowButton', () => ({ default: () => null }));
vi.mock('../VoteButton', () => ({ default: () => null }));
vi.mock('../ContractModal', () => ({ default: () => null }));
vi.mock('@/components/LegalModal', () => ({ default: () => null }));
vi.mock('@/components/BarraPodio', () => ({ default: () => <button>play podio</button> }));
vi.mock('@/components/BotonSesion', () => ({ default: () => <button>play sesión</button> }));
vi.mock('@/components/VisorVideo', () => ({ default: () => <button>play vídeo</button> }));

import ProfileCard from '../ProfileCard';

const dj: any = {
  id: 1, userId: 'u1', name: 'Ana Beat', role: 'dj', specialty: 'House', rating: 0, reviews: 0, location: 'Madrid', zone: 'Madrid',
  experience: '', price: 80, priceUnit: '/hora', badges: [], description: 'Bio', topWeekend: false, photo: 'https://x/f.jpg',
  isFlashActive: false, category: 'professional', sesionUrl: 'https://soundcloud.com/a/b', video: { url: 'https://x/v.mp4' },
};

const plays = () => screen.queryAllByRole('button', { name: /^play / }).map(b => b.textContent);

describe('ProfileCard: un solo play sobre la foto', () => {
  it('en el podio solo el de la barra, aunque el DJ tenga vídeo', () => {
    render(<ProfileCard profile={dj} podio={{ puesto: 1 } as any} />);
    expect(plays()).toEqual(['play podio']);
  });
  it('fuera del podio, el de la sesión', () => {
    render(<ProfileCard profile={dj} />);
    expect(plays()).toEqual(['play sesión']);
  });
  it('con vídeo y sin sesión, el del vídeo', () => {
    render(<ProfileCard profile={{ ...dj, sesionUrl: null }} />);
    expect(plays()).toEqual(['play vídeo']);
  });
});
