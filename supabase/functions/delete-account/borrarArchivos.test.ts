// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { borrarArchivos } from './borrarArchivos';

const uid = '11111111-1111-4111-8111-111111111111';

describe('borrar los archivos de la cuenta', () => {
  it('borra lo de su carpeta y subcarpetas, y nada más', async () => {
    const arbol: Record<string, { name: string; id: string | null }[]> = {
      [uid]: [{ name: 'foto.jpg', id: 'a' }, { name: 'portfolio', id: null }],
      [`${uid}/portfolio`]: [{ name: '1.jpg', id: 'b' }],
    };
    const remove = vi.fn().mockResolvedValue({ error: null });
    const from = (c: string) => ({ list: async (r: string) => ({ data: c === 'audio-sessions' ? arbol[r] ?? [] : [], error: null }), remove });
    expect(await borrarArchivos({ from }, uid)).toEqual([]);
    expect(remove.mock.calls).toEqual([[[`${uid}/foto.jpg`, `${uid}/portfolio/1.jpg`]]]);
  });

  it('pasa de página cuando hay más de 100', async () => {
    const todos = Array.from({ length: 150 }, (_, i) => ({ name: `${i}`, id: `${i}` }));
    const remove = vi.fn().mockResolvedValue({ error: null });
    const from = (c: string) => ({ list: async (_: string, o: { limit: number; offset: number }) => ({ data: c === 'tablon' ? todos.slice(o.offset, o.offset + o.limit) : [], error: null }), remove });
    await borrarArchivos({ from }, uid);
    expect(remove.mock.calls.flatMap(c => c[0])).toHaveLength(150);
  });

  it('se niega con un id vacío y avisa del cubo que falla', async () => {
    const from = (c: string) => ({ list: async () => ({ data: [], error: c === 'tablon' ? 'boom' : null }), remove: vi.fn() });
    await expect(borrarArchivos({ from }, '')).rejects.toThrow();
    expect(await borrarArchivos({ from }, uid)).toEqual(['tablon']);
  });
});
