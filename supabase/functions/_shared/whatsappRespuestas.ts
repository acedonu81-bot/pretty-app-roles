// Alguien contesta al WhatsApp de XPEAK (31 dic 2026): se guarda, se deja en su chat con
// XPEAK EVENTOS y se manda a info@xpeak.es. Con una de las dos cosas basta para darla por vista.
import type { RespuestaMeta } from './whatsappEstados.ts';

export const XPEAK_EVENTOS = 'b8c47c26-33bd-41d7-a869-ba6fa2d22667';
const BUZON = 'info@xpeak.es';

/** false = no la ha visto nadie todavía, que Meta la vuelva a mandar. */
export async function recibirRespuesta(
  // deno-lint-ignore no-explicit-any
  db: any, r: RespuestaMeta, correo: (data: Record<string, unknown>) => Promise<boolean>,
): Promise<boolean> {
  try {
    const { data: quien, error: eQuien } = await db.rpc('whatsapp_de_quien', { p_tel: r.telefono });
    if (eQuien) console.error('[whatsapp-respuestas] de quién:', eQuien);
    const u = (quien as string | null) ?? null;

    // Meta repite avisos: el id del mensaje evita contarlo dos veces.
    const { error } = await db.from('whatsapp_respuestas').upsert({
      wa_message_id: r.id, telefono: r.telefono, nombre: r.nombre, user_id: u, texto: r.texto, recibido_at: r.en,
    }, { onConflict: 'wa_message_id', ignoreDuplicates: true });
    if (error) console.error('[whatsapp-respuestas] guardar:', error);
    const { data: fila } = await db.from('whatsapp_respuestas')
      .select('avisado_at, chat_message_id').eq('wa_message_id', r.id).maybeSingle();
    if (fila?.avisado_at) return true;

    const enChat = (fila?.chat_message_id as string | null) ?? await dejarEnChat(db, u, r.texto).catch((e) => {
      console.error('[whatsapp-respuestas] chat:', e);
      return null;
    });
    const { data: perfil } = u
      ? await db.from('profiles').select('display_name').eq('user_id', u).order('is_primary', { ascending: false }).limit(1).maybeSingle()
      : { data: null };
    // Va en el asunto del correo: sin saltos de línea ni caracteres de control.
    const limpio = (v?: string | null) => (v ?? '').replace(/[\u0000-\u001f\u007f<>]+/g, ' ').trim().slice(0, 80);
    const nombre = limpio(perfil?.display_name) || limpio(r.nombre) || `+${r.telefono}`;
    const enviado = await correo({
      email: BUZON,
      asunto: `${nombre} ha contestado por WhatsApp`,
      titulo: `${nombre} ha contestado al WhatsApp de XPEAK`,
      parrafos: [
        `«${r.texto}»`,
        `Su teléfono: +${r.telefono}`,
        enChat
          ? 'Lo tienes también en el chat de XPEAK EVENTOS. Si le contestas ahí, le llega un aviso por WhatsApp. A este correo no contestes: no le llegaría.'
          : 'No está en el chat, porque ese número no es de una sola cuenta de XPEAK. Contéstale por teléfono o WhatsApp: si respondes a este correo, no le llega.',
      ],
      ...(enChat ? { action_url: 'https://xpeak.es/dashboard?view=messages', boton: 'Abrir el chat' } : {}),
    }).catch((e) => { console.error('[whatsapp-respuestas] correo:', e); return false; });

    const visto = !!enChat || enviado;
    await db.from('whatsapp_respuestas')
      .update({ chat_message_id: enChat, ...(visto ? { avisado_at: new Date().toISOString() } : {}) })
      .eq('wa_message_id', r.id);
    return visto;
  } catch (e) {
    console.error('[whatsapp-respuestas]', e);
    return false;
  }
}

// deno-lint-ignore no-explicit-any
async function dejarEnChat(db: any, u: string | null, texto: string): Promise<string | null> {
  if (!u || u === XPEAK_EVENTOS) return null;
  const [a, b] = [u, XPEAK_EVENTOS].sort();
  // Hay chats antiguos con los dos participantes en el otro orden.
  const buscar = () => db.from('conversations').select('id')
    .or(`and(participant_a.eq.${a},participant_b.eq.${b}),and(participant_a.eq.${b},participant_b.eq.${a})`).limit(1).maybeSingle();
  let conv = (await buscar()).data?.id as string | undefined;
  if (!conv) {
    const { data, error } = await db.from('conversations').insert({ participant_a: a, participant_b: b }).select('id').single();
    conv = data?.id ?? (await buscar()).data?.id;
    if (!conv) throw error ?? new Error('sin conversación');
  }
  // Un texto suyo que empiece por «[[» no puede pasar por un acuerdo del chat: va siempre con prefijo.
  const { data: m, error } = await db.from('messages')
    .insert({ conversation_id: conv, sender_id: u, content: `Por WhatsApp: ${texto}`.slice(0, 1000) }).select('id').single();
  if (error) throw error;
  await db.from('conversations').update({ last_message_at: new Date().toISOString() }).eq('id', conv);
  return m.id;
}
