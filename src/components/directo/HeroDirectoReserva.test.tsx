import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeroDirectoReserva, { ALTO_HERO_DIRECTO } from './HeroDirectoReserva';

describe('HeroDirectoReserva', () => {
  it('reserva la altura del hero, sin texto y oculta a lectores', () => {
    render(<HeroDirectoReserva />);
    const el = screen.getByTestId('hero-directo-reserva');
    expect(el.style.minHeight).toBe(`${ALTO_HERO_DIRECTO}px`);
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.textContent).toBe('');
  });
});
