import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import InsigniaReyDirecto from '../InsigniaReyDirecto';

describe('InsigniaReyDirecto', () => {
  it('pinta «Rey del directo» cuando rey_directo es true', () => {
    render(<InsigniaReyDirecto rey />);
    expect(screen.getByText('Rey del directo')).toBeTruthy();
  });
  it.each([false, null, undefined])('no pinta nada con %s', (v) => {
    expect(render(<InsigniaReyDirecto rey={v} />).container.innerHTML).toBe('');
  });
});
