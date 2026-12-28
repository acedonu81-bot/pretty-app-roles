// Cuenta del particular que pide presupuesto, confirmada y sin contraseña conocida.
// Salió de particular-solicitud el 28 dic 2026 para poder probarla sola.

export interface CuentaParticular {
  userId: string | null;
  // Ya tenía cuenta con contraseña y se ha anulado (ver demostrar_correo): hay que decírselo.
  claveAnulada: boolean;
}

/**
 * confirmada: viene del enlace "Confirmar y enviar", que solo llega a su correo. Si no, el
 * formulario acaba de crear esta cuenta y nadie ha demostrado todavía que el correo sea suyo.
 * null = no se pudo crear o comprobar (error 500 para quien llama): no se guarda nada.
 */
export async function cuentaParticular(
  // deno-lint-ignore no-explicit-any
  admin: any,
  d: { email: string; name: string; canal?: string },
  telefono: string | null,
  confirmada: boolean,
): Promise<CuentaParticular | null> {
  let userId: string | null = null;
  const creado = await admin.auth.admin.createUser(datosCuenta(d));
  if (creado.data?.user) userId = creado.data.user.id;
  else if (/already|registered|exists/i.test(creado.error?.message ?? '')) {
    const { data: link } = await admin.auth.admin.generateLink({ type: 'magiclink', email: d.email });
    userId = link?.user?.id ?? null;
  } else {
    console.error('[particular-solicitud] createUser:', creado.error);
    return null;
  }

  // 28 dic 2026: la cuenta pudo abrirla otro con el correo de esta persona y su propia
  // contraseña. Al demostrar que el correo es suyo se cierra lo que hubiera de antes, y se
  // hace ANTES de guardar nada: si falla, la solicitud y el teléfono no van a esa cuenta.
  let claveAnulada = false;
  let telefonoLibre = false;
  let desde = 0;
  if (confirmada && userId) {
    const { data: r, error } = await admin.rpc('demostrar_correo', { p_user: userId, p_via: 'formulario' });
    if (error || r?.ok !== true) {
      console.error('[particular-solicitud] demostrar_correo:', error ?? r);
      return null;
    }
    claveAnulada = r.clave_anulada === true;
    telefonoLibre = r.telefono_libre === true;
    desde = Date.parse(r.desde) || 0;
  }

  // Teléfono opcional: se guarda en la tabla privada (solo lo lee el dueño y el admin) y
  // solo si esa cuenta no tenía ya uno puesto por su dueño. Un fallo aquí nunca debe tumbar
  // la solicitud.
  // Pidió que se le conteste por WhatsApp (16 dic 2026): lo que diga el profesional le llega
  // por ahí (send-push → enviarWhatsApp). Elegirlo en el formulario es su consentimiento.
  if (userId && telefono && d.canal === 'whatsapp') {
    try {
      // Nunca se pisa un WhatsApp ya guardado ni se toca una cuenta de profesional: el formulario
      // lo puede mandar cualquiera con el correo de otro. Solo cuentas de particular sin número.
      const [{ data: perfil }, { data: previo }] = await Promise.all([
        admin.from('profiles').select('role').eq('user_id', userId).maybeSingle(),
        admin.from('alert_preferences').select('whatsapp_phone').eq('user_id', userId).maybeSingle(),
      ]);
      if ((perfil?.role === 'pending' || perfil?.role === 'particular') && (telefonoLibre || !previo?.whatsapp_phone)) {
        // Nunca anterior a la comprobación de arriba (reloj de la base): los enlaces de WhatsApp
        // solo valen si el número es posterior (acceso_sin_correo_vale).
        const alta = new Date(Math.max(Date.now(), desde)).toISOString();
        await admin.from('alert_preferences').upsert(
          { user_id: userId, whatsapp_phone: telefono, whatsapp_activo: true, whatsapp_optin_at: alta },
          { onConflict: 'user_id' });
      }
    } catch (e) { console.warn('[particular-solicitud] opt-in WhatsApp no guardado', e); }
  }
  if (userId && telefono) {
    try {
      const { data: previo } = await admin.from('profile_private_data').select('phone').eq('user_id', userId).maybeSingle();
      if (telefonoLibre || !previo?.phone) await admin.from('profile_private_data').upsert({ user_id: userId, phone: telefono }, { onConflict: 'user_id' });
    } catch (e) { console.warn('[particular-solicitud] teléfono no guardado', e); }
  }
  return { userId, claveAnulada };
}

/** alta va en app_metadata, que solo escribe el servidor; user_metadata la puede inventar quien se registra. */
export const datosCuenta = (d: { email: string; name: string }) => ({
  email: d.email, email_confirm: true,
  user_metadata: { display_name: d.name, particular: 'true', role: 'pending' },
  app_metadata: { alta: 'formulario' },
});
