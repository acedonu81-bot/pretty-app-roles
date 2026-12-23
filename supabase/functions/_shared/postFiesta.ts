// "¿Qué tal fue tu fiesta?" al particular, el día después (8 dic 2026, decisión de Daniel).
// El particular suele cerrar por teléfono o WhatsApp, así que su reserva no llega a
// "confirmed" y ningún otro recordatorio le preguntaba nada. Una solicitud son varias
// filas de flash_bookings (una por profesional): se pregunta una sola vez.

export type FilaParticular = {
  created_by: string | null;
  requester_name: string | null;
  requester_contact: string | null;
  status: string | null;
  professional_user_id?: string | null;
  professional_name?: string | null;
};

export type ProfesionalValorable = { id: string; nombre: string };
export type Destinatario = { userId: string; nombre: string; email: string | null; profesionales: ProfesionalValorable[] };

// Los que le dijeron que podían (o que ya estaban reservados): a esos tiene sentido
// preguntarle qué tal fue. Los pendientes o rechazados nunca le contestaron.
const RESPONDIERON = ['disponible', 'accepted', 'confirmed', 'completed'];
const MAX_VALORABLES = 3;

/** Fecha de ayer en Madrid, YYYY-MM-DD (el formato de flash_bookings.event_date). */
export function ayerEnMadrid(ahora: Date): string {
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(ahora);
  const d = new Date(`${hoy}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Una persona por solicitud. Con reserva confirmada también se escribe (19 dic 2026): el
 * correo del día después es el único aviso para valorar, así que no hay que esperar 3 días.
 * El profesional confirmado va primero para que el tope de 3 no lo deje fuera.
 */
export function destinatariosPostFiesta(filas: FilaParticular[]): Destinatario[] {
  const porUsuario = new Map<string, FilaParticular[]>();
  for (const f of filas) {
    if (!f.created_by) continue;
    porUsuario.set(f.created_by, [...(porUsuario.get(f.created_by) ?? []), f]);
  }
  return [...porUsuario]
    .map(([userId, fs]) => {
      const contacto = fs.map((f) => (f.requester_contact ?? '').trim()).find((c) => c.includes('@'));
      const vistos = new Set<string>();
      const profesionales: ProfesionalValorable[] = [];
      const cerrado = (f: FilaParticular) => (f.status === 'confirmed' || f.status === 'completed' ? 0 : 1);
      for (const f of [...fs].sort((a, b) => cerrado(a) - cerrado(b))) {
        const id = f.professional_user_id;
        if (!id || vistos.has(id) || !RESPONDIERON.includes(f.status ?? '')) continue;
        vistos.add(id);
        profesionales.push({ id, nombre: (f.professional_name ?? '').trim() || 'el profesional' });
      }
      return { userId, nombre: (fs[0].requester_name ?? '').trim().split(/\s+/)[0] ?? '', email: contacto ?? null, profesionales: profesionales.slice(0, MAX_VALORABLES) };
    });
}

/**
 * Sin profesionales que le contestaran: la pregunta de siempre (SÍ/NO por respuesta).
 * Con ellos: además un botón por profesional para valorarlo, sin entrar en XPEAK.
 * `botones` lleva el enlace ya firmado de cada uno.
 */
export function mensajePostFiesta(nombre: string, botones: { texto: string; url: string }[] = []) {
  const saludo = `Hola${nombre ? `, ${nombre}` : ''}.`;
  if (!botones.length) {
    return {
      asunto: '¿Qué tal fue tu fiesta?',
      titulo: '¿Qué tal fue tu fiesta?',
      parrafos: [
        `${saludo} ¿Al final contaste con algún profesional de XPEAK en tu fiesta de ayer?`,
        'Responde a este correo solo con SÍ o NO. Gracias.',
      ],
    };
  }
  return {
    asunto: '¿Qué tal fue tu fiesta?',
    titulo: '¿Qué tal fue tu fiesta?',
    parrafos: [
      `${saludo} Esperamos que saliera genial. Si contaste con ${botones.length === 1 ? 'el profesional que te contestó' : 'alguno de los profesionales que te contestaron'}, ayuda a otros a elegir con una valoración: son 3 toques y un comentario corto.`,
      'Si al final no contaste con ninguno, responde a este correo con NO y listo.',
    ],
    botones,
  };
}
