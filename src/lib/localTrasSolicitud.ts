/**
 * Banner de Komvo tras enviar una solicitud (26 dic 2026): solo si el evento es
 * en Madrid, que es donde Komvo tiene locales.
 */
export function esEnMadrid(ciudad: string | null | undefined): boolean {
  return /\bmadrid\b/i.test(ciudad ?? '');
}

/**
 * Ciudad que va en el enlace de confirmación del correo (datos.firma, en base64url).
 * Se lee sin comprobar la firma: solo decide si se enseña el banner, nunca permisos.
 */
export function ciudadDelEnlace(t: string): string | null {
  try {
    const b64 = t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)), c => c.charCodeAt(0));
    const d = JSON.parse(new TextDecoder().decode(bytes)) as { location?: unknown };
    return typeof d.location === 'string' ? d.location : null;
  } catch {
    return null;
  }
}
