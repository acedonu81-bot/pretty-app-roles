// Los textos de perfil los escribe cada profesional: se limpian antes de
// dárselos a un agente de IA para que no puedan colarle instrucciones
// (saltos de línea, marcas de formato) y se recortan.
export function textoSeguro(v: unknown, max = 80): string {
  return String(v ?? '')
    .normalize('NFKC')
    // Fuera caracteres de control, de formato (incl. invisibles y etiquetas
    // Unicode), de uso privado y sustitutos.
    .replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cs}]/gu, ' ')
    // Fuera marcas de formato y los separadores que usa el listado, para que
    // un texto de perfil no pueda imitar otro campo (user_id, perfil...).
    .replace(/user[\s_-]*id|perfil|https?/gi, ' ')
    .replace(/[`#*_>\[\]{}<:·|=\\/]/g, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, max);
}
