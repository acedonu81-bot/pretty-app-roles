// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { recibirRespuesta, XPEAK_EVENTOS } from './whatsappRespuestas';

const U = 'cf816f3b-0000-4000-8000-000000000001';
const r = { id: 'wamid.R', telefono: '34600000001', nombre: 'Ana', texto: 'A las 20 h', en: '2026-12-31T10:00:00.000Z' };

/** Base de mentira: apunta lo que se escribe y contesta lo justo. */
function base(o: { quien?: string | null; conv?: string | null; avisado?: boolean; chatRoto?: boolean } = {}) {
  const escrito: { tabla: string; op: string; v: any }[] = [];
  const db = {
    rpc: async () => ({ data: o.quien === undefined ? U : o.quien, error: null }),
    from: (tabla: string) => {
      const res = (op: string) => {
        if (tabla === 'whatsapp_respuestas' && op === 'select') return { data: { avisado_at: o.avisado ? 'ya' : null, chat_message_id: null } };
        if (tabla === 'conversations' && op === 'select') return { data: o.conv === undefined ? { id: 'conv' } : o.conv && { id: o.conv } };
        if (tabla === 'conversations' && op === 'insert') return { data: { id: 'nueva' }, error: null };
        if (tabla === 'messages') return o.chatRoto ? { data: null, error: new Error('roto') } : { data: { id: 'msg' }, error: null };
        if (tabla === 'profiles') return { data: { display_name: 'Ana López' } };
        return { data: null, error: null };
      };
      const cadena = (op: string): any => new Proxy({}, {
        get: (_t, k) => k === 'then' ? (f: any) => Promise.resolve(res(op)).then(f)
          : (v: any) => { if (['insert', 'update', 'upsert'].includes(String(k))) { escrito.push({ tabla, op: String(k), v }); return cadena(String(k)); }
            return cadena(op); },
      });
      return cadena('select');
    },
  };
  return { db, escrito };
}
const de = (e: any[], tabla: string, op: string) => e.filter((x) => x.tabla === tabla && x.op === op).map((x) => x.v);

describe('recibirRespuesta', () => {
  it('la deja en su chat con XPEAK EVENTOS y la manda al buzón', async () => {
    const { db, escrito } = base();
    const correo = vi.fn(async () => true);
    expect(await recibirRespuesta(db, r, correo)).toBe(true);
    expect(de(escrito, 'messages', 'insert')).toEqual([{ conversation_id: 'conv', sender_id: U, content: 'Por WhatsApp: A las 20 h' }]);
    expect(correo).toHaveBeenCalledWith(expect.objectContaining({ email: 'info@xpeak.es', asunto: 'Ana López ha contestado por WhatsApp' }));
    expect(de(escrito, 'whatsapp_respuestas', 'update')[0]).toMatchObject({ chat_message_id: 'msg', avisado_at: expect.any(String) });
  });
  it('sin chat previo lo abre, y un texto larguísimo cabe', async () => {
    const { db, escrito } = base({ conv: null });
    await recibirRespuesta(db, { ...r, texto: 'a'.repeat(2000) }, async () => true);
    expect(de(escrito, 'conversations', 'insert')[0]).toEqual({ participant_a: XPEAK_EVENTOS, participant_b: U });
    expect(de(escrito, 'messages', 'insert')[0].content).toHaveLength(1000);
  });
  it('si Meta la repite no se duplica', async () => {
    const { db, escrito } = base({ avisado: true });
    const correo = vi.fn(async () => true);
    expect(await recibirRespuesta(db, r, correo)).toBe(true);
    expect(correo).not.toHaveBeenCalled();
    expect(de(escrito, 'messages', 'insert')).toEqual([]);
  });
  it('número desconocido: solo correo, con el nombre de WhatsApp', async () => {
    const { db, escrito } = base({ quien: null });
    const correo = vi.fn(async (_: Record<string, unknown>) => true);
    expect(await recibirRespuesta(db, r, correo)).toBe(true);
    expect(de(escrito, 'messages', 'insert')).toEqual([]);
    expect(correo.mock.calls[0][0].asunto).toBe('Ana ha contestado por WhatsApp');
  });
  it('un nombre con saltos de línea no se cuela en el asunto', async () => {
    const correo = vi.fn(async (_: Record<string, unknown>) => true);
    await recibirRespuesta(base({ quien: null }).db, { ...r, nombre: 'Ana\r\nBcc: otro@x.es' }, correo);
    expect(correo.mock.calls[0][0].asunto).toBe('Ana Bcc: otro@x.es ha contestado por WhatsApp');
  });
  it('si falla uno vale el otro; si fallan los dos, que Meta la repita', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await recibirRespuesta(base({ chatRoto: true }).db, r, async () => true)).toBe(true);
    expect(await recibirRespuesta(base().db, r, async () => false)).toBe(true);
    const roto = base({ chatRoto: true });
    expect(await recibirRespuesta(roto.db, r, async () => { throw new Error('sin red'); })).toBe(false);
    expect(de(roto.escrito, 'whatsapp_respuestas', 'update')[0].avisado_at).toBeUndefined();
  });
});
