// @vitest-environment node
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
      .toEqual([{ userId: 'u1', nombre: 'Ana', email: 'ana@example.com', profesionales: [] }]);
  });
  it('con reserva confirmada también escribe y pone primero al confirmado', () => {
    const pro = (id: string, status: string) => fila({ professional_user_id: id, professional_name: `Pro ${id}`, status });
    const [d] = destinatariosPostFiesta([pro('a', 'disponible'), pro('b', 'disponible'), pro('c', 'disponible'), pro('z', 'confirmed')]);
    expect(d.profesionales.map((p) => p.id)).toEqual(['z', 'a', 'b']);
    expect(destinatariosPostFiesta([fila({ status: 'completed' })])).toHaveLength(1);
  });
  it('con teléfono como contacto deja el correo para buscarlo en la cuenta', () => {
    expect(destinatariosPostFiesta([fila({ requester_contact: '600000000' })])[0].email).toBeNull();
  });
  it('sin cuenta no hay a quién preguntar', () => {
    expect(destinatariosPostFiesta([fila({ created_by: null })])).toEqual([]);
  });
  it('ofrece valorar solo a quien le contestó, sin repetir y con tope de 3', () => {
    const pro = (id: string, status: string) => fila({ professional_user_id: id, professional_name: `Pro ${id}`, status });
    const [d] = destinatariosPostFiesta([
      pro('a', 'disponible'), pro('a', 'disponible'), pro('b', 'pending'), pro('c', 'rejected'),
      pro('d', 'accepted'), pro('e', 'disponible'), pro('f', 'disponible'),
    ]);
    expect(d.profesionales.map((p) => p.id)).toEqual(['a', 'd', 'e']);
  });
  it('con profesionales que contestaron el correo lleva un botón por cada uno', () => {
    const m = mensajePostFiesta('Ana', [{ texto: 'Valorar a Pro a →', url: 'https://xpeak.es/valorar?t=x' }]);
    expect(m.botones).toHaveLength(1);
    expect(m.parrafos.join(' ')).toMatch(/valoración/);
    expect(mensajePostFiesta('Ana').botones).toBeUndefined();
  });
  it('saluda sin nombre si no lo hay', () => {
    expect(mensajePostFiesta('').parrafos[0]).toMatch(/^Hola\. /);
  });
});
