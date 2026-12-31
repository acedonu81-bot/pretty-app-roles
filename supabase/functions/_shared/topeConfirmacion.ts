// Topes del correo «confirma tu solicitud» por dirección (31 dic 2026). El formulario es
// público: cualquiera puede escribir el correo de otro, y ese correo sale aunque esa
// persona esté de baja. Máximo real visto hasta hoy: 2 en un día.
const POR_HORA = 5;
const POR_DIA = 10;
const POR_DIA_DE_BAJA = 2;

export const pasaTopeConfirmacion = (c: { deBaja: boolean; enUnaHora: number; enUnDia: number }): boolean =>
  c.enUnaHora >= POR_HORA || c.enUnDia >= (c.deBaja ? POR_DIA_DE_BAJA : POR_DIA);
