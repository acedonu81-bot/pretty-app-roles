import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import BarraPodio from '@/components/BarraPodio';

const ctx = { sesion: null as unknown, sonandoReal: false, alternar: null as null | (() => void), reproducir: vi.fn(), cerrar: vi.fn() };
vi.mock('@/components/concurso/ReproductorConcurso', () => ({
  useReproductorConcurso: () => ctx,
  claveSesion: (s: { audioSrc?: string; embedSrc?: string; url: string }) => s.audioSrc ?? s.embedSrc ?? s.url,
}));

const set = { puesto: 1 as const, set_url: 'https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/a.mp3', dj_user_id: 'd', nombre: 'Ana', foto: null, escuchas: 1, titulo: 'Set', portada: null };
const sonandoEste = { url: set.set_url, audioSrc: set.set_url };
const pinta = () => render(<BarraPodio set={set} autor="Ana" />);

describe('BarraPodio', () => {
  beforeEach(() => { Object.assign(ctx, { sesion: null, sonandoReal: false, alternar: null }); ctx.reproducir.mockClear(); ctx.cerrar.mockClear(); });

  it('sin nada sonando, el play carga la sesión', () => {
    pinta();
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar la sesión de Ana' }));
    expect(ctx.reproducir).toHaveBeenCalledOnce();
  });

  it('si se puede pausar, pausa sin cerrar el reproductor', () => {
    const alternar = vi.fn();
    Object.assign(ctx, { sesion: sonandoEste, sonandoReal: true, alternar });
    pinta();
    fireEvent.click(screen.getByRole('button', { name: 'Pausar la sesión de Ana' }));
    expect(alternar).toHaveBeenCalledOnce();
    expect(ctx.cerrar).not.toHaveBeenCalled();
  });

  it('en pausa vuelve a ofrecer escuchar y reanuda donde iba', () => {
    const alternar = vi.fn();
    Object.assign(ctx, { sesion: sonandoEste, sonandoReal: false, alternar });
    pinta();
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar la sesión de Ana' }));
    expect(alternar).toHaveBeenCalledOnce();
    expect(ctx.reproducir).not.toHaveBeenCalled();
  });

  it('si la plataforma no deja pausar, para', () => {
    Object.assign(ctx, { sesion: sonandoEste });
    pinta();
    fireEvent.click(screen.getByRole('button', { name: 'Parar la sesión de Ana' }));
    expect(ctx.cerrar).toHaveBeenCalledOnce();
  });
});
