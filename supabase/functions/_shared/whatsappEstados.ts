// Estados de entrega que Meta devuelve de cada WhatsApp (12 dic 2026). Que
// Meta "acepte" un aviso no significa que llegue: el fallo, con su código,
// solo llega después por aquí. Lógica pura para poder probarla.

export type Entrega = 'sent' | 'delivered' | 'read' | 'failed';
export type EstadoMeta = { id: string; entrega: Entrega; error: string | null; en: string };

const ORDEN: Record<Entrega, Entrega[]> = {
  sent: [],
  delivered: ['sent'],
  read: ['sent', 'delivered'],
  failed: ['sent'],
};

/** Estados que sí se pueden sobrescribir con este (además de "sin estado"). Meta no garantiza el orden. */
export const anterioresValidos = (e: Entrega): Entrega[] => ORDEN[e];

export function extraerEstados(payload: unknown): EstadoMeta[] {
  const lista = (v: unknown): any[] => (Array.isArray(v) ? v : []);
  return lista((payload as any)?.entry)
    .flatMap((e) => lista(e?.changes))
    .flatMap((c) => lista(c?.value?.statuses))
    .filter((s) => typeof s?.id === 'string' && Object.prototype.hasOwnProperty.call(ORDEN, s.status))
    .map((s) => {
      const f = lista(s.errors)[0];
      const error = f ? [f.code, f.title, f.error_data?.details].filter(Boolean).join(' · ').slice(0, 500) : null;
      const seg = Number(s.timestamp);
      return { id: s.id, entrega: s.status as Entrega, error, en: new Date(seg > 0 ? seg * 1000 : Date.now()).toISOString() };
    });
}

export type RespuestaMeta = { id: string; telefono: string; nombre: string | null; texto: string; en: string };

const ADJUNTO: Record<string, string> = {
  image: 'una foto', video: 'un vídeo', audio: 'un audio', voice: 'un audio', document: 'un documento',
  sticker: 'un sticker', location: 'una ubicación', contacts: 'un contacto',
};

/** Lo que alguien contesta a nuestro WhatsApp (31 dic 2026: antes se perdía). */
export function extraerRespuestas(payload: unknown): RespuestaMeta[] {
  const lista = (v: unknown): any[] => (Array.isArray(v) ? v : []);
  return lista((payload as any)?.entry)
    .flatMap((e) => lista(e?.changes))
    .flatMap((c) => lista(c?.value?.messages).map((m) => ({ m, contactos: lista(c?.value?.contacts) })))
    .filter(({ m }) => typeof m?.id === 'string' && /^\d{6,15}$/.test(String(m.from ?? '')))
    .map(({ m, contactos }) => {
      const escrito = m.text?.body ?? m.button?.text ?? m.interactive?.button_reply?.title
        ?? m.interactive?.list_reply?.title ?? m.reaction?.emoji ?? m[m.type]?.caption;
      const adjunto = ADJUNTO[m.type];
      const partes = [
        adjunto ? `[Ha mandado ${adjunto}, que no se puede ver aquí]` : null,
        typeof escrito === 'string' ? escrito.trim() : null,
      ].filter(Boolean);
      const seg = Number(m.timestamp);
      const nombre = contactos.find((c) => c?.wa_id === m.from)?.profile?.name;
      return {
        id: m.id, telefono: String(m.from),
        nombre: typeof nombre === 'string' && nombre.trim() ? nombre.trim().slice(0, 80) : null,
        texto: (partes.join(' ') || '[Mensaje sin texto]').slice(0, 2000),
        en: new Date(seg > 0 ? seg * 1000 : Date.now()).toISOString(),
      };
    });
}

/** Cabecera X-Hub-Signature-256 de Meta: HMAC del cuerpo tal cual llegó, con la clave secreta de la app. */
export async function firmaValida(cuerpo: string, firma: string | null, secreto: string | undefined): Promise<boolean> {
  if (!secreto || !firma?.startsWith('sha256=')) return false;
  const enc = new TextEncoder();
  const clave = await crypto.subtle.importKey('raw', enc.encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', clave, enc.encode(cuerpo)));
  const esperada = 'sha256=' + [...mac].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (esperada.length !== firma.length) return false;
  let dif = 0;
  for (let i = 0; i < esperada.length; i++) dif |= esperada.charCodeAt(i) ^ firma.charCodeAt(i);
  return dif === 0;
}
