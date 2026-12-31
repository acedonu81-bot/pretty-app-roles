// Guarda una baja de correos (31 dic 2026). Con cuenta, en sus perfiles, que es lo que
// se ve y se cambia en Ajustes. Sin cuenta (o con cuenta y sin ningún perfil) no había
// dónde guardarla: la web decía "Suscripción anulada" y los correos seguían llegando.
// Ahora va a email_bajas, que también consulta email_opted_out antes de cada envío.
// Si algo falla, lanza: nunca se dice que sí sin haberlo guardado.
// deno-lint-ignore no-explicit-any
export async function registrarBaja(admin: any, correo: string): Promise<void> {
  const email = correo.trim().toLowerCase();

  // Recorre todas las páginas (listUsers devuelve como mucho perPage por llamada).
  let userId: string | null = null;
  for (let page = 1; page <= 50 && !userId; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const u = data.users.find((x: { id: string; email?: string }) => x.email?.toLowerCase() === email);
    if (u) userId = u.id;
    if (data.users.length < 1000) break;
  }

  if (userId) {
    const { data, error } = await admin.from('profiles').update({ email_opt_out: true }).eq('user_id', userId).select('id');
    if (error) throw error;
    if (data?.length) return;
  }

  const { error } = await admin.from('email_bajas').upsert({ email }, { onConflict: 'email', ignoreDuplicates: true });
  if (error) throw error;
}
