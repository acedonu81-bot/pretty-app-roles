import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, within, cleanup, fireEvent } from '@testing-library/react';
import { HeroNavidad } from '@/components/navidad/Navidad';
import { FranjaPasos } from './PasosPortada';
import { PedirTrasResenas, primeroQuienContrata } from './PedirPortada';
import { CierrePortada } from './CierrePortada';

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
    const onPedir = vi.fn();
    render(<FranjaPasos onPedir={onPedir} />);
    TITULOS.forEach(t => expect(screen.getByText(t)).toBeTruthy());
    expect(screen.getByRole('link', { name: 'Ver más' }).getAttribute('href')).toBe('/como-funciona');
    fireEvent.click(screen.getByRole('button', { name: 'Pedir presupuesto' }));
    expect(onPedir).toHaveBeenCalledOnce();
  });

  it('tras las reseñas y en el cierre se pide sin pasar por el registro', () => {
    const onPedir = vi.fn(); const ir = vi.fn();
    render(<><PedirTrasResenas onPedir={onPedir} /><CierrePortada ir={ir} onPedir={onPedir} /></>);
    fireEvent.click(screen.getByRole('button', { name: 'Pedir presupuesto' }));
    fireEvent.click(screen.getByRole('button', { name: 'Organizo un evento' }));
    expect(onPedir).toHaveBeenCalledTimes(2);
    expect(ir).not.toHaveBeenCalled();
  });

  it('las reseñas de quien contrató van primero, sin cambiar el orden de cada grupo', () => {
    const r = [['a', 'Profesional'], ['b', 'Organizador'], ['c', 'Profesional'], ['d', 'Particular']].map(([id, reviewer_role]) => ({ id, reviewer_role }));
    expect(primeroQuienContrata(r).map(x => x.id)).toEqual(['b', 'd', 'a', 'c']);
  });
});
