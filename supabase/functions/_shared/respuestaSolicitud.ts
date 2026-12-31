// Qué correos responden a una solicitud del cliente y con qué dato se reconoce cuál
// (31 dic 2026). Si está de baja, solo le llegan estos y solo de una solicitud hecha
// después: lo decide correo_de_solicitud_permitida. Los recordatorios no cuentan.
// Por fecha, solo si lo pide el servidor: flash_booking_confirm también se puede llamar
// desde fuera, y la fecha la pondría quien llama.
const POR_FECHA = ['particular_comparativa', 'flash_booking_confirm'];
const POR_PROFESIONAL = ['new_message', 'acuerdo_propuesto', 'booking_status_update'];

export function queSolicitud(type: unknown, d: { fecha: string | null; profesional: string | null; modo?: unknown; servidor?: boolean }): { p_fecha: string | null; p_profesional: string | null } | null {
  const t = String(type);
  if (POR_FECHA.includes(t) && d.servidor && d.fecha && d.modo !== 'recordatorio') return { p_fecha: d.fecha, p_profesional: null };
  if (POR_PROFESIONAL.includes(t) && d.profesional) return { p_fecha: null, p_profesional: d.profesional };
  return null;
}
