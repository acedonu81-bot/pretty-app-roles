import { describe, it, expect } from 'vitest';
import { ayerEnMadrid, destinatariosPostFiesta, mensajePostFiesta, type FilaParticular } from './postFiesta';

const fila = (o: Partial<FilaParticular> = {}): FilaParticular => ({ created_by: 'u1', requester_name: 'Ana López', requester_contact: 'ana@example.com', status: 'pending', ...o });

describe('postFiesta', () => {
  it('ayer según Madrid, también pasada la medianoche', () => {
    expect(ayerEnMadrid(new Date('2026-12-08T10:00:00Z'))).toBe('2026-12-07');
    expect(ayerEnMadrid(new Date('2026-12-31T23:30:00Z'))).toBe('2026-12-31');
  });
  it('una sola vez aunque haya varios profesionales', () => {
    expect(destinatariosPostFiesta([fila(), fila({ status: 'disponible' }), fila({ status: 'rejected' })]))
      .toEqual([{ userId: 'u1', nombre: 'Ana', email: 'ana@example.com' }]);
  });
  it('no pregunta si hay una reserva confirmada o completada', () => {
    expect(destinatariosPostFiesta([fila(), fila({ status: 'confirmed' })])).toEqual([]);
    expect(destinatariosPostFiesta([fila({ status: 'completed' })])).toEqual([]);
  });
  it('con teléfono como contacto deja el correo para buscarlo en la cuenta', () => {
    expect(destinatariosPostFiesta([fila({ requester_contact: '600000000' })])[0].email).toBeNull();
  });
  it('sin cuenta no hay a quién preguntar', () => {
    expect(destinatariosPostFiesta([fila({ created_by: null })])).toEqual([]);
  });
  it('saluda sin nombre si no lo hay', () => {
    expect(mensajePostFiesta('').parrafos[0]).toMatch(/^Hola\. /);
  });
});
