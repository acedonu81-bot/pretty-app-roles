import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { irAlFormulario, pedirALaVista } from './formularioEnPagina';
import { respondeRapido } from '@/pages/DirectorioPublico';
import { servicioDePagina } from './servicioDeRol';
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() }, from: vi.fn(), rpc: vi.fn(async () => ({ data: null })) } }));
import ParticularRequestModal from '@/components/ParticularRequestModal';

afterEach(cleanup);
const caja = (top: number, bottom: number) => {
  const el = document.querySelector<HTMLElement>('[data-formulario-pagina]')!;
  el.getBoundingClientRect = () => ({ top, bottom, height: bottom - top } as DOMRect);
  el.scrollIntoView = vi.fn();
  return el;
};

describe('formulario ya dibujado en la página', () => {
  it('los demás botones llevan a él y no abren otro vacío', () => {
    expect(irAlFormulario()).toBe(false);
    render(<ParticularRequestModal enLinea onClose={() => {}} inicial={{ eventType: 'Cumpleaños' }} />);
    fireEvent.change(screen.getByLabelText(/Tu nombre/), { target: { value: 'Lucía' } });
    const el = caja(100, 900);
    expect(irAlFormulario()).toBe(true);
    expect(el.scrollIntoView).toHaveBeenCalled();
    expect((screen.getByLabelText(/Tu nombre/) as HTMLInputElement).value).toBe('Lucía');
  });
  it('sabe si se está viendo', () => {
    render(<ParticularRequestModal enLinea onClose={() => {}} />);
    caja(100, 900); expect(pedirALaVista()).toBe(true);
    caja(-900, 10); expect(pedirALaVista()).toBe(false);
  });
  it('cada etiqueta lleva a su campo, también con dos formularios en la página', () => {
    render(<><ParticularRequestModal enLinea onClose={() => {}} /><ParticularRequestModal enLinea onClose={() => {}} /></>);
    for (const t of [/Ciudad del evento/, /Qué día es/, /Qué celebras/, /Tu nombre/, /Tu email/, /Tu WhatsApp/, /Personas/, /^Horario/, /Presupuesto aproximado/, /Algo más/]) {
      const campos = screen.getAllByLabelText(t);
      expect(campos).toHaveLength(2);
      expect(campos[0].id).not.toBe(campos[1].id);
    }
  });
});

describe('«Responde rápido» no contradice a la ficha', () => {
  it('solo si ahora mismo no tarda', () => {
    expect(respondeRapido({ fast_responder_count: 1, response_bucket: 'mas_1_dia' })).toBe(false);
    expect(respondeRapido({ fast_responder_count: 1, response_bucket: 'menos_1h' })).toBe(true);
    expect(respondeRapido({ fast_responder_count: 1, response_bucket: null })).toBe(true);
    expect(respondeRapido({ fast_responder_count: 0, response_bucket: 'minutos' })).toBe(false);
  });
});

it('oficio de la página → servicio que el formulario sabe repartir', () => {
  expect(servicioDePagina('payaso')).toBe('Animación');
  expect(servicioDePagina('speaker')).toBeUndefined();
});
