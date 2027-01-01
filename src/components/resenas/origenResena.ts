// Lo que se dice al público de dónde sale cada reseña (art. 20.4 de la Ley de Consumidores:
// hay que explicar si se comprueba que son de clientes y cómo). Un solo sitio para los textos.
export type OrigenResena = 'xpeak' | 'fuera';
export const textoOrigen = (origen: string | null | undefined): string =>
  origen === 'fuera' ? 'Trabajo fuera de XPEAK, correo confirmado' : 'Trabajo cerrado en XPEAK';

export const COMO_COMPROBAMOS =
  'Hay dos formas de valorar. Si el trabajo se cerró en XPEAK, el trato consta en la plataforma. Si se cerró fuera, el cliente entra con el enlace que le manda el profesional, pone la fecha del evento (30 días como mucho) y confirma su correo; en ese caso no podemos comprobar el contrato. Cada reseña dice de cuál de las dos viene. El equipo de XPEAK las lee antes de publicarlas, sean buenas o malas, y no se paga por ellas.';
