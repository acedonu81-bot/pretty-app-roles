/**
 * 15 dic 2026: el cliente escribía su correo y teléfono en el mensaje libre y los
 * profesionales los veían antes de contestar en XPEAK (la solicitud de food trucks
 * de Tavernes Blanques). Se tapan en el texto; el contacto real va en requester_contact.
 */
const CORREO = /[A-Z0-9._%+-]+\s?@\s?[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// 9+ dígitos con espacios, puntos o guiones, y prefijo +34 / 0034 opcional.
const TELEFONO = /(?:\+|00)?\s?(?:\d[\s.\-]?){8,12}\d/g;
const MARCA = '[contacto oculto: se comparte al contestar en XPEAK]';

export function ocultarContacto(texto: string): string {
  return texto
    .replace(CORREO, MARCA)
    .replace(TELEFONO, MARCA)
    // "Contacto: X, [oculto], [oculto]" -> una sola marca
    .replace(/(\[contacto oculto[^\]]*\][\s,;.y]*){2,}/g, MARCA + ' ')
    .replace(/\s+([.,;])/g, '$1')
    .trim();
}
