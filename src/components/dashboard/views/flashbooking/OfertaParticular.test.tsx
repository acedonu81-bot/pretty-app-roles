import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import OfertaParticular, { horasValidas, precioValido, resumenOferta } from './OfertaParticular';

const DESC = '[Personas: 30 a 80] [Horario: De 20:00 a 00:00] Cliente particular que busca dj para un evento de tipo Cumpleaños.';
const montar = (p: Partial<Parameters<typeof OfertaParticular>[0]> = {}) => {
  const onEnviar = vi.fn();
  render(<OfertaParticular descripcion={DESC} rol="dj" precioFicha="" ocupado={false} boton="Sí, puedo" onEnviar={onEnviar} {...p} />);
  return onEnviar;
};
const boton = () => screen.getByRole('button', { name: 'Sí, puedo' }) as HTMLButtonElement;

describe('precio total del profesional', () => {
  it('trae las horas que pide el cliente y manda precio, horas y lo que lleva', () => {
    const envia = montar();
    expect((screen.getByLabelText('Horas que cubre el precio') as HTMLInputElement).value).toBe('4');
    expect(boton().disabled).toBe(true);
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '300' } });
    fireEvent.click(screen.getByRole('button', { name: 'Llevo luces' }));
    fireEvent.click(screen.getByRole('button', { name: 'Llevo el sonido' }));
    fireEvent.click(boton());
    expect(envia).toHaveBeenCalledWith({ precio: 300, horas: 4, incluye: ['sonido', 'luces'], nota: '' });
  });
  it('sin horas se manda sin horas; con horas imposibles no deja', () => {
    const envia = montar({ precioFicha: '250' });
    const h = screen.getByLabelText('Horas que cubre el precio');
    fireEvent.change(h, { target: { value: '90' } }); expect(boton().disabled).toBe(true);
    fireEvent.change(h, { target: { value: '' } }); fireEvent.click(boton());
    expect(envia).toHaveBeenCalledWith({ precio: 250, horas: null, incluye: [], nota: '' });
  });
  it('a un fotógrafo no se le pregunta por el sonido', () => {
    montar({ rol: 'fotografo' });
    expect(screen.queryByText('Llevo el sonido')).toBeNull();
  });
  it('al cambiarlo sale lo que ya puso', () => {
    montar({ guardada: { precio_orientativo: 300, precio_horas: 3.5, incluye: ['sonido'], professional_note: 'Llevo micro' } });
    expect((screen.getByRole('spinbutton') as HTMLInputElement).value).toBe('300');
    expect((screen.getByLabelText('Horas que cubre el precio') as HTMLInputElement).value).toBe('3,5');
    expect(screen.getByRole('button', { name: 'Llevo el sonido' }).getAttribute('aria-pressed')).toBe('true');
  });
  it('validaciones y resumen', () => {
    expect([precioValido('0'), precioValido('300,4'), precioValido('x'), precioValido('')]).toEqual([undefined, 300, undefined, undefined]);
    expect([horasValidas('3,5'), horasValidas(' '), horasValidas('0'), horasValidas('abc')]).toEqual([3.5, null, undefined, undefined]);
    expect(resumenOferta({ precio_orientativo: 1200, precio_total: true, precio_horas: 1, incluye: ['luces'] })).toBe('1.200 € por 1 hora, con luces');
    expect(resumenOferta({ precio_orientativo: 90, precio_total: false })).toBe('Desde 90 €');
  });
});
