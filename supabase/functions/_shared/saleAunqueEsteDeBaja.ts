// Correos que salen aunque la persona esté de baja: el aviso de un cobro, las invitaciones
// y la confirmación de una solicitud que acaba de hacer (31 dic 2026: a un cliente de baja
// no le llegaba y su solicitud se quedaba sin enviar) o de una reseña. Nada comercial aquí.
const SIEMPRE = ['premium_primer_cobro', 'prueba_no_valida', 'particular_confirmar', 'confirmar_resena'];

export const saleAunqueEsteDeBaja = (type: unknown): boolean =>
  SIEMPRE.includes(String(type)) || String(type).startsWith('invitacion_');
