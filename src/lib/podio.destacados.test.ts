// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { fijarDestacadosDj, ALVANY_ID, LUCERAL_ID, DESTACADOS_DJ } from './podio';
import { GANADOR_CONCURSO_ID } from './concursoMadrid';
import { MARCOS_ID, PRUEBA_HASTA } from './ficha3d';

const id = (x: string) => x;
const relleno = (n: number) => Array.from({ length: n }, (_, i) => `p${i + 1}`);
// Todos los fijados al final, como el peor caso: ninguno sube por escuchas.
const lista = () => [...relleno(40), GANADOR_CONCURSO_ID, LUCERAL_ID, ...DESTACADOS_DJ, ALVANY_ID];

describe('fijarDestacadosDj', () => {
  it('en el directorio no mueve a Alvany: manda el podio de escuchas', () => {
    const podio = ['v', 's', ALVANY_ID, ...relleno(10), GANADOR_CONCURSO_ID, LUCERAL_ID];
    expect(fijarDestacadosDj(podio, id).slice(0, 5)).toEqual(['v', 's', ALVANY_ID, GANADOR_CONCURSO_ID, LUCERAL_ID]);
  });
  it('en las páginas sin medallas: Alvany primera, ganador 4º y Luceral 5º', () => {
    const r = fijarDestacadosDj(lista(), id, { alvanyPrimera: true });
    expect(r[0]).toBe(ALVANY_ID);
    expect(r[3]).toBe(GANADOR_CONCURSO_ID);
    expect(r[4]).toBe(LUCERAL_ID);
  });
  it('reparte a los destacados cada 5 puestos desde el 6º', () => {
    // Sin Marcos: durante su prueba de la ficha 3D se fija aparte (test siguiente).
    const r = fijarDestacadosDj(lista().filter(x => x !== MARCOS_ID), id);
    DESTACADOS_DJ.forEach((d, k) => { if (d !== MARCOS_ID) expect(r.indexOf(d)).toBe(5 + k * 5); });
  });
  it('prueba de la ficha 3D: Marcos sube al 6.º y no baja a nadie del top 5', () => {
    const r = fijarDestacadosDj(lista(), id, { alvanyPrimera: true });
    if (new Date() <= PRUEBA_HASTA) expect(r.indexOf(MARCOS_ID)).toBe(5);
    expect(r.slice(0, 5)).toEqual([ALVANY_ID, expect.any(String), expect.any(String), GANADOR_CONCURSO_ID, LUCERAL_ID]);
  });
  it('el resto conserva su orden relativo', () => {
    const r = fijarDestacadosDj(lista(), id).filter(x => x.startsWith('p'));
    expect(r).toEqual(relleno(40));
  });
  it('no baja a quien ya estaba por encima de su sitio', () => {
    const base = [DESTACADOS_DJ[3], ...relleno(40)];
    const r = fijarDestacadosDj(base, id);
    expect(r.indexOf(DESTACADOS_DJ[3])).toBeLessThanOrEqual(5 + 3 * 5);
  });
  it('si no están en la lista (filtrada), no inventa a nadie', () => {
    expect(fijarDestacadosDj(relleno(8), id)).toEqual(relleno(8));
  });
});
