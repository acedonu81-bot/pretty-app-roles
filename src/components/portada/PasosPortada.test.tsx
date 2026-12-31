import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, within, cleanup } from '@testing-library/react';
import { HeroNavidad } from '@/components/navidad/Navidad';
import { FranjaPasos } from './PasosPortada';

afterEach(cleanup);
const TITULOS = ['1. Cuentas tu fiesta', '2. Te escriben', '3. Tú eliges'];

describe('Cómo funciona en la portada', () => {
  it('va dentro del recuadro de Navidad, después del botón de pedir', () => {
    render(<HeroNavidad fase="reyes" onPedir={() => {}} />);
    const recuadro = within(screen.getByRole('region', { name: 'Nochevieja y Reyes' }));
    const lista = recuadro.getByRole('list', { name: 'Cómo funciona' });
    TITULOS.forEach(t => expect(within(lista).getByText(t)).toBeTruthy());
    const boton = recuadro.getByRole('button', { name: 'Pedir presupuesto' });
    expect(boton.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('en la franja lleva los mismos pasos y el enlace a la página completa', () => {
    render(<FranjaPasos />);
    TITULOS.forEach(t => expect(screen.getByText(t)).toBeTruthy());
    expect(screen.getByRole('link', { name: 'Ver más' }).getAttribute('href')).toBe('/como-funciona');
  });
});
