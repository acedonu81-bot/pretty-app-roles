// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { PHOTO_GATE_OR } from './constants';

describe('filtro de los listados de la app', () => {
  it('una ficha oculta (is_public = false) no sale', () => {
    expect(PHOTO_GATE_OR).toContain('or(is_public.is.null,is_public.eq.true)');
  });
});
