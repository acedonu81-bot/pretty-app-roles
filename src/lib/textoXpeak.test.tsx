import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextoUsuario, TextoXpeak } from '@/components/dashboard/views/messages/TextoXpeak';

describe('enlaces en los mensajes de XPEAK', () => {
  it('el enlace se puede pulsar y el resto del texto sigue igual', () => {
    const { container } = render(<TextoXpeak texto={'Instálala aquí:\nhttps://play.google.com/apps/testing/com.xpeak.app\nGracias.'} />);
    expect(screen.getByRole('link').getAttribute('href')).toBe('https://play.google.com/apps/testing/com.xpeak.app');
    expect(container.textContent).toBe('Instálala aquí:\nhttps://play.google.com/apps/testing/com.xpeak.app\nGracias.');
  });
});

describe('mensajes de usuarios', () => {
  it('la lista de canciones de XPEAK sale como botón', () => {
    const { container } = render(<TextoUsuario texto={'Te mando las canciones.\nhttps://xpeak.es/canciones/Pxi1UE8_Fn80EMqAtXalCw'} />);
    expect(container.querySelector('a')?.getAttribute('href')).toBe('https://xpeak.es/canciones/Pxi1UE8_Fn80EMqAtXalCw');
    expect(container.textContent).toBe('Te mando las canciones. Ver las canciones');
  });
  it('cualquier otro enlace sigue siendo texto', () => {
    for (const t of ['Mira https://malo.com/canciones/Pxi1UE8_Fn80EMqAtXalCw', 'https://xpeak.es/pedir', '<a href="x">hola</a>']) {
      const { container } = render(<TextoUsuario texto={t} />);
      expect(container.querySelector('a')).toBeNull();
      expect(container.textContent).toBe(t);
    }
  });
});
