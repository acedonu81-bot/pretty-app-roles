import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextoXpeak } from '@/components/dashboard/views/messages/TextoXpeak';

describe('enlaces en los mensajes de XPEAK', () => {
  it('el enlace se puede pulsar y el resto del texto sigue igual', () => {
    const { container } = render(<TextoXpeak texto={'Instálala aquí:\nhttps://play.google.com/apps/testing/com.xpeak.app\nGracias.'} />);
    expect(screen.getByRole('link').getAttribute('href')).toBe('https://play.google.com/apps/testing/com.xpeak.app');
    expect(container.textContent).toBe('Instálala aquí:\nhttps://play.google.com/apps/testing/com.xpeak.app\nGracias.');
  });
});
