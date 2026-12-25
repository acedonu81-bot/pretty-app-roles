import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('área segura en iPhone', () => {
  it('solo el CSS reserva las franjas: iOS no añade las suyas', () => {
    expect(readFileSync('capacitor.config.ts', 'utf8')).toContain("contentInset: 'never'");
  });

  it('el menú lateral no queda bajo el reloj ni bajo la rayita', () => {
    const cajon = readFileSync('src/components/ui/sidebar.tsx', 'utf8');
    expect(cajon).toContain('paddingTop: "env(safe-area-inset-top)"');
    expect(cajon).toContain('paddingBottom: "env(safe-area-inset-bottom)"');
  });

  it('la app empieza debajo de la barra del reloj, con franja blanca', () => {
    const conf = readFileSync('capacitor.config.ts', 'utf8');
    expect(conf).toContain('overlaysWebView: false');
    expect(conf).toContain("backgroundColor: '#ffffff'");
  });

  it('el menú que se ve en el móvil (el de Dashboard) también reserva las franjas', () => {
    const panel = readFileSync('src/pages/Dashboard.tsx', 'utf8');
    expect(panel).toContain("paddingTop: 'env(safe-area-inset-top)'");
  });
});
