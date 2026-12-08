// "¿Qué tal fue tu fiesta?" al particular, el día después (8 dic 2026, decisión de Daniel).
// El particular suele cerrar por teléfono o WhatsApp, así que su reserva no llega a
// "confirmed" y ningún otro recordatorio le preguntaba nada. Una solicitud son varias
// filas de flash_bookings (una por profesional): se pregunta una sola vez.

export type FilaParticular = {
  created_by: string | null;
  requester_name: string | null;
  requester_contact: string | null;
  status: string | null;
};

export type Destinatario = { userId: string; nombre: string; email: string | null };

/** Fecha de ayer en Madrid, YYYY-MM-DD (el formato de flash_bookings.event_date). */
export function ayerEnMadrid(ahora: Date): string {
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(ahora);
  const d = new Date(`${hoy}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Una persona por solicitud. Con alguna reserva confirmada no se pregunta: ya le llega la reseña. */
export function destinatariosPostFiesta(filas: FilaParticular[]): Destinatario[] {
  const porUsuario = new Map<string, FilaParticular[]>();
  for (const f of filas) {
    if (!f.created_by) continue;
    porUsuario.set(f.created_by, [...(porUsuario.get(f.created_by) ?? []), f]);
  }
  return [...porUsuario]
    .filter(([, fs]) => !fs.some((f) => f.status === 'confirmed' || f.status === 'completed'))
    .map(([userId, fs]) => {
      const contacto = fs.map((f) => (f.requester_contact ?? '').trim()).find((c) => c.includes('@'));
      return { userId, nombre: (fs[0].requester_name ?? '').trim().split(/\s+/)[0] ?? '', email: contacto ?? null };
    });
}

export function mensajePostFiesta(nombre: string) {
  return {
    asunto: '¿Qué tal fue tu fiesta?',
    titulo: '¿Qué tal fue tu fiesta?',
    parrafos: [
      `Hola${nombre ? `, ${nombre}` : ''}. ¿Al final contaste con algún profesional de XPEAK en tu fiesta de ayer?`,
      'Responde a este correo solo con SÍ o NO. Gracias.',
    ],
  };
}
