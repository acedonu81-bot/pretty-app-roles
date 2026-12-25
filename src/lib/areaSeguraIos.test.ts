import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../../capacitor.config';

describe('área segura en iPhone', () => {
  it('solo el CSS reserva las franjas: iOS no añade las suyas', () => {
    expect(config.ios?.contentInset).toBe('never');
  });

  it('el menú lateral no queda bajo el reloj ni bajo la rayita', () => {
    const cajon = readFileSync('src/components/ui/sidebar.tsx', 'utf8');
    expect(cajon).toContain('paddingTop: "env(safe-area-inset-top)"');
    expect(cajon).toContain('paddingBottom: "env(safe-area-inset-bottom)"');
  });
});
