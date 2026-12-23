import { describe, expect, it } from 'vitest';
import { elegirDjsPortada, precioDj, type DjPortada } from './djsPortada';
import { ALVANY_ID } from './podio';

const dj = (id: string, x: Partial<DjPortada> = {}): DjPortada =>
  ({ user_id: id, display_name: `DJ ${id}`, role: 'dj', zone: 'Madrid', photo_url: 'f.jpg', bio: 'hola', ...x });

describe('elegirDjsPortada', () => {
  it('no enseña la fila si hay menos de 4 DJs con foto', () => {
    expect(elegirDjsPortada([dj('a'), dj('b'), dj('c'), dj('d', { photo_url: null })])).toEqual([]);
  });
  it('saca como mucho 10, sin repetir cuenta y con Alvany primera', () => {
    const r = elegirDjsPortada([...Array.from({ length: 20 }, (_, i) => dj(`x${i}`)), dj('x1'), dj(ALVANY_ID)]);
    expect(r).toHaveLength(10);
    expect(new Set(r.map(p => p.user_id)).size).toBe(10);
    expect(r[0].user_id).toBe(ALVANY_ID);
  });
});

it('no da por precio los 40 € que pone la app ni el 0', () => {
  expect(precioDj(75)).toBe('desde 75 €/h');
  expect([precioDj(40), precioDj(0), precioDj(null)]).toEqual(Array(3).fill('A consultar'));
});
