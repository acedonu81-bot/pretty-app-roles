import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BotonSesion from '@/components/BotonSesion';

const ctx = { sesion: null as unknown, sonandoReal: false, alternar: null as null | (() => void), reproducir: vi.fn(), cerrar: vi.fn() };
vi.mock('@/components/concurso/ReproductorConcurso', () => ({
  useReproductorConcurso: () => ctx,
  claveSesion: (s: { audioSrc?: string; embedSrc?: string; url: string }) => s.audioSrc ?? s.embedSrc ?? s.url,
}));

const url = 'https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/a.mp3';

describe('BotonSesion', () => {
  beforeEach(() => { Object.assign(ctx, { sesion: null, sonandoReal: false, alternar: null }); ctx.reproducir.mockClear(); });

  it('el play carga la sesión y la escucha cuenta para ese DJ', () => {
    render(<BotonSesion url={url} djUserId="d" autor="Ana" />);
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar la sesión de Ana' }));
    expect(ctx.reproducir).toHaveBeenCalledWith(expect.objectContaining({ audioSrc: url, escucha: { djUserId: 'd', setUrl: url } }));
  });

  it('sonando, pausa sin cerrar el reproductor', () => {
    const alternar = vi.fn();
    Object.assign(ctx, { sesion: { url, audioSrc: url }, sonandoReal: true, alternar });
    render(<BotonSesion url={url} djUserId="d" autor="Ana" />);
    fireEvent.click(screen.getByRole('button', { name: 'Pausar la sesión de Ana' }));
    expect(alternar).toHaveBeenCalledOnce();
  });
});
