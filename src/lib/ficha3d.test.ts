import { describe, it, expect } from 'vitest';
import { ficha3dDe, paletaDe, RECORTES_3D, PRUEBA_FICHA_3D, PRUEBA_HASTA } from './ficha3d';
import { GANADOR_CONCURSO_ID } from './concursoMadrid';

const ALVANY = 'f131e147-b001-47d6-b2ca-7ad28badac20';
const FOTO_ALVANY = 'https://x/photo-1796055091481-FCF81BC1-858A-4DC8-86DA-D72F00B0F30B.jpg';
const FOTO_ZULO = 'https://x/photo-1794727025700-3B464923-C1B1-41AE-87DA-1535B1AF92F3.jpg';
const antes = new Date('2026-12-20T10:00:00+01:00');

describe('ficha3dDe', () => {
  it('Premium con recorte y su foto: la lleva', () => {
    expect(ficha3dDe(ALVANY, 'business', FOTO_ALVANY, antes)).toBe(RECORTES_3D[ALVANY]);
  });
  it('no Premium y fuera de la prueba: no', () => {
    expect(ficha3dDe(ALVANY, 'starter', FOTO_ALVANY, antes)).toBeNull();
    expect(ficha3dDe(ALVANY, null, FOTO_ALVANY, antes)).toBeNull();
  });
  it('los de prueba la llevan sin ser Premium hasta la fecha', () => {
    expect(PRUEBA_FICHA_3D).toContain(GANADOR_CONCURSO_ID);
    expect(ficha3dDe(GANADOR_CONCURSO_ID, 'free', FOTO_ZULO, antes)).not.toBeNull();
    expect(ficha3dDe(GANADOR_CONCURSO_ID, 'free', FOTO_ZULO, new Date(PRUEBA_HASTA.getTime() + 1000))).toBeNull();
  });
  it('si cambia de foto, el recorte ya no vale', () => {
    expect(ficha3dDe(ALVANY, 'business', 'https://x/otra-foto.jpg', antes)).toBeNull();
    expect(ficha3dDe(ALVANY, 'business', null, antes)).toBeNull();
  });
  it('sin recorte o sin id: no', () => {
    expect(ficha3dDe('otro-id', 'business', FOTO_ALVANY, antes)).toBeNull();
    expect(ficha3dDe(null, 'business', FOTO_ALVANY, antes)).toBeNull();
  });
  it('recorte propio: solo Premium, con su foto actual y sin recorte a mano', () => {
    const foto = 'https://x/audio-sessions/u1/photo-1.jpg';
    const propio = { url: 'https://x/u1/ficha3d.webp', foto };
    expect(ficha3dDe('u1', 'business', foto, antes, propio)?.src).toBe(propio.url);
    expect(ficha3dDe('u1', 'starter', foto, antes, propio)).toBeNull();
    expect(ficha3dDe('u1', 'business', 'https://x/otra.jpg', antes, propio)).toBeNull();
    expect(ficha3dDe('u1', 'business', foto, antes, { url: null, foto })).toBeNull();
  });
  it('paletaDe: la misma para el mismo DJ', () => {
    expect(paletaDe('abc')).toEqual(paletaDe('abc'));
  });
  it('si el DJ la desactiva (off), no sale aunque tenga recorte', () => {
    expect(ficha3dDe(ALVANY, 'business', FOTO_ALVANY, antes, { off: true })).toBeNull();
    expect(ficha3dDe(ALVANY, 'business', FOTO_ALVANY, antes, { off: false })).not.toBeNull();
    const foto = 'https://x/audio-sessions/u1/photo-1.jpg';
    expect(ficha3dDe('u1', 'business', foto, antes, { url: 'https://x/r.webp', foto, off: true })).toBeNull();
  });
});
