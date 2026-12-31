// Espejo de src/lib/ocultarContacto.ts: mismo filtro en correos, servidor y web.
// Tarjetas del directorio (9 dic 2026): la bio salía tal cual, con teléfono e
// Instagram dentro, y eso saltaba el nivel básico (el contacto se abre desde
// XPEAK). Aquí se quita de lo que se enseña en la tarjeta; el texto guardado
// no se toca.
const ETIQUETA = '(?:v[ií]deos?\\s+(?:en|de)\\s+)?(?:whats?\\s?app|wasap|telegram|tel[eé]fono|tel\\.?|m[oó]vil|instagram|insta|ig)';

export function ocultarContacto(texto: string): string {
  let s = texto
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, ' ')                       // correos
    .replace(/(?:https?:\/\/|www\.)\S+/gi, ' ')                          // enlaces
    .replace(/(?:instagram|ig|insta)\.com\/\S*/gi, ' ')
    .replace(/\b(?:wa\.me|(?:api\.|web\.)?whatsapp\.com|t\.me|telegram\.me|m\.me)\/\S*/gi, ' ')  // enlaces de contacto sin https
    .replace(/(?<=\/)(?:(?:\+|00)34[\s.\-()]*)?[6-9](?:[\s.\-()]*\d){8}(?!\d)/g, ' ')  // 1/698 765 432
    .replace(/(?<=(?<!\d)\/)(?:\+|00)?\d(?:[\s.\-()]*\d){8,}(?!\d)/g, ' ')  // tel/698 765 432
    .replace(/(?<=\/)(?:\+|00)?\d{9,}(?!\d)/g, ' ')                       // tel/698765432
    .replace(/(?<![\w@])@[\w.]{2,}/g, ' ')                               // @usuario
    .replace(/(?<![\d/])(?:\+|00)?\d(?:[\s.\-()]*\d){8,}(?!\d)/g, ' ');  // teléfonos (9+ cifras)
  // Etiquetas que se quedan sin dato: "WhatsApp:", "IG:", "Vídeos en IG:"
  s = s.replace(new RegExp(`\\b${ETIQUETA}\\b\\s*[:\\-–]?`, 'gi'), ' ');
  return s
    .replace(/\s*[·|]\s*(?=[·|]|\s*$)/g, ' ')                            // separadores huérfanos
    .replace(/[\s·|,;:\-–]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
}
