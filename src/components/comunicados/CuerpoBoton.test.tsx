import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CuerpoConMenciones } from './ComunicadoPartes';

describe('enlace con #boton en el cuerpo de una novedad', () => {
  it('se pinta como botón y abre en la misma pestaña, sin la marca', () => {
    render(<CuerpoConMenciones cuerpo="Texto [Hazte Premium](https://xpeak.es/dashboard?view=subscription#boton)" />);
    const a = screen.getByRole('link', { name: 'Hazte Premium' });
    expect(a.getAttribute('href')).toBe('https://xpeak.es/dashboard?view=subscription');
    expect(a.getAttribute('target')).toBeNull();
    expect(a.className).toContain('rounded-xl');
  });
  it('un enlace normal sigue igual', () => {
    render(<CuerpoConMenciones cuerpo="[Fuente](https://example.com/a)" />);
    expect(screen.getByRole('link', { name: 'Fuente' }).getAttribute('target')).toBe('_blank');
  });
});
