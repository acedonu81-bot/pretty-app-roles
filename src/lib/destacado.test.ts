// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { compararDirectorio, esDestacado, COMPLETENESS_MAX } from './dailyRotation';

const completo = { photo_url: 'https://x/f.jpg', bio: 'Bio', audio_session_urls: ['a'] };
const perfil = (id: string, extra: Record<string, unknown> = {}) => ({ user_id: id, ...completo, ...extra });
const orden = (lista: ReturnType<typeof perfil>[], d = new Date('2026-12-01T10:00:00Z')) => [...lista].sort((a, b) => compararDirectorio(a, b, d)).map(p => p.user_id);

describe('esDestacado', () => {
  it('solo Premium con foto', () => {
    expect(esDestacado({ subscription_tier: 'business', photo_url: 'https://x/f.jpg' })).toBe(true);
    expect(esDestacado({ subscription_tier: 'business', photo_url: null })).toBe(false);
    expect(esDestacado({ subscription_tier: 'starter', photo_url: 'https://x/f.jpg' })).toBe(false);
    expect(esDestacado({ subscription_tier: 'free', photo_url: 'https://x/f.jpg' })).toBe(false);
    expect(esDestacado({ subscription_tier: null, photo_url: 'https://x/f.jpg' })).toBe(false);
  });
  it('los tiers antiguos cuentan como Premium', () => {
    for (const t of ['premium', 'agency', 'elite']) expect(esDestacado({ subscription_tier: t, photo_url: 'https://x/f.jpg' })).toBe(true);
  });
});

describe('compararDirectorio con posición destacada', () => {
  it('Premium con foto sale por delante de un perfil completo sin plan', () => {
    const l = [perfil('libre'), perfil('premium', { subscription_tier: 'business' }), perfil('libre2')];
    expect(orden(l)[0]).toBe('premium');
  });

  it('Profesional de pago va detrás de Premium y por delante de quien no paga (18 dic 2026)', () => {
    const l = [perfil('a'), perfil('pro', { subscription_tier: 'starter' }), perfil('b'), perfil('premium', { subscription_tier: 'business' })];
    expect(orden(l).slice(0, 2)).toEqual(['premium', 'pro']);
    // sin foto, el plan no basta: sigue al final
    expect(orden([perfil('a'), perfil('pro-sin-foto', { subscription_tier: 'starter', photo_url: null })])).toEqual(['a', 'pro-sin-foto']);
  });

  it('un Premium sin foto sigue al final: la foto manda sobre el plan', () => {
    const l = [perfil('premium-sin-foto', { subscription_tier: 'business', photo_url: null }), perfil('libre')];
    expect(orden(l)).toEqual(['libre', 'premium-sin-foto']);
  });

  it('entre varios Premium se rota cada día, no queda uno fijo arriba', () => {
    const l = ['p1', 'p2', 'p3', 'p4', 'p5'].map(id => perfil(id, { subscription_tier: 'business' }));
    const primeros = new Set<string>();
    for (let dia = 1; dia <= 20; dia++) primeros.add(orden(l, new Date(`2026-12-${String(dia).padStart(2, '0')}T10:00:00Z`))[0]);
    expect(primeros.size).toBeGreaterThan(1);
  });

  it('los Premium van todos por delante de los demás', () => {
    const l = [perfil('x1'), perfil('p1', { subscription_tier: 'business' }), perfil('x2'), perfil('p2', { subscription_tier: 'premium' }), perfil('x3')];
    const o = orden(l);
    expect(new Set(o.slice(0, 2))).toEqual(new Set(['p1', 'p2']));
  });

  it('sin tier en los datos (home, Top Weekend) el orden no cambia', () => {
    const a = perfil('a'); const b = perfil('b');
    expect(orden([a, b])).toEqual(orden([b, a]));
    expect(COMPLETENESS_MAX).toBe(7);
  });
});

describe('DJ sin bio', () => {
  const dj = (id: string, extra: Record<string, unknown> = {}) => perfil(id, { role: 'dj', ...extra });
  it('va debajo de los DJ con bio, aunque sea Premium o verificado', () => {
    const l = [dj('premium-sin', { bio: '  ', subscription_tier: 'business' }), dj('verif-sin', { bio: null, is_verified: true }), dj('con-bio', { audio_session_urls: [] })];
    expect(orden(l)[0]).toBe('con-bio');
  });
  it('cuenta también quien tiene DJ como segundo oficio', () => {
    const l = [perfil('sin', { role: 'bailarin', roles: ['dj'], bio: '' }), dj('con')];
    expect(orden(l)).toEqual(['con', 'sin']);
  });
  it('en otros oficios no cambia nada: Premium sin bio sigue delante', () => {
    const l = [perfil('mago', { role: 'mago' }), perfil('premium', { role: 'mago', bio: '', subscription_tier: 'business' })];
    expect(orden(l)[0]).toBe('premium');
  });
});
