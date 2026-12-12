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
