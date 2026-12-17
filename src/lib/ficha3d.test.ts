import { describe, it, expect } from 'vitest';
import { ficha3dDe, RECORTES_3D, PRUEBA_FICHA_3D, PRUEBA_HASTA } from './ficha3d';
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
  it('Montes of Music: un mes de prueba con el plan Profesional, hasta el 17 ene 2027', () => {
    const M = '3f851084-44d3-4867-9e98-008b6893e448';
    const foto = 'https://x/audio-sessions/' + M + '/photo-1797421617871-IMG_0768.jpg';
    expect(ficha3dDe(M, 'starter', foto, new Date('2026-12-30T10:00:00+01:00'))).not.toBeNull();
    expect(ficha3dDe(M, 'starter', foto, new Date('2027-01-18T10:00:00+01:00'))).toBeNull();
    expect(ficha3dDe(M, 'starter', 'https://x/otra.jpg', new Date('2026-12-30T10:00:00+01:00'))).toBeNull();
  });
});
