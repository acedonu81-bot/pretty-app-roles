// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createHmac } from 'node:crypto';
import { extraerEstados, extraerRespuestas, anterioresValidos, firmaValida } from './whatsappEstados';

const aviso = (statuses: unknown[]) => ({ entry: [{ changes: [{ field: 'messages', value: { statuses } }] }] });

describe('extraerEstados', () => {
  it('saca id, estado y hora de cada aviso de Meta', () => {
    expect(extraerEstados(aviso([{ id: 'wamid.A', status: 'delivered', timestamp: '1765550000' }]))).toEqual([
      { id: 'wamid.A', entrega: 'delivered', error: null, en: new Date(1765550000 * 1000).toISOString() },
    ]);
  });
  it('en un fallo guarda el código y el motivo', () => {
    const [e] = extraerEstados(aviso([{ id: 'wamid.B', status: 'failed', timestamp: '1765550000',
      errors: [{ code: 131049, title: 'No entregado', error_data: { details: 'Límite de Meta' } }] }]));
    expect(e.error).toBe('131049 · No entregado · Límite de Meta');
  });
  it('ignora mensajes entrantes, estados desconocidos y basura', () => {
    expect(extraerEstados(aviso([{ id: 'x', status: 'deleted' }, { status: 'sent' }]))).toEqual([]);
    expect(extraerEstados({ entry: [{ changes: [{ value: { messages: [{}] } }] }] })).toEqual([]);
    expect(extraerEstados(null)).toEqual([]);
    expect(extraerEstados('hola')).toEqual([]);
  });
});

describe('extraerRespuestas', () => {
  const llega = (m: unknown, contacts: unknown = [{ wa_id: '34600000001', profile: { name: ' Ana ' } }]) =>
    extraerRespuestas({ entry: [{ changes: [{ field: 'messages', value: { contacts, messages: [m] } }] }] });
  const base = { id: 'wamid.R', from: '34600000001', timestamp: '1765550000' };
  it('saca quién, qué y cuándo de un texto', () => {
    expect(llega({ ...base, type: 'text', text: { body: ' A las 20 h en Usera ' } })).toEqual([{
      id: 'wamid.R', telefono: '34600000001', nombre: 'Ana', texto: 'A las 20 h en Usera', en: new Date(1765550000 * 1000).toISOString(),
    }]);
  });
  it('botones, reacciones y adjuntos también cuentan', () => {
    expect(llega({ ...base, type: 'button', button: { text: 'Sí' } })[0].texto).toBe('Sí');
    expect(llega({ ...base, type: 'reaction', reaction: { emoji: '👍' } })[0].texto).toBe('👍');
    expect(llega({ ...base, type: 'image', image: { caption: 'el salón' } })[0].texto).toBe('[Ha mandado una foto, que no se puede ver aquí] el salón');
    expect(llega({ ...base, type: 'unsupported' })[0].texto).toBe('[Mensaje sin texto]');
  });
  it('los avisos de entrega y la basura no son respuestas', () => {
    expect(extraerRespuestas(aviso([{ id: 'wamid.A', status: 'read' }]))).toEqual([]);
    expect(llega({ id: 'x', from: 'pepe' })).toEqual([]);
    expect(llega({ ...base, type: 'text', text: { body: 'hola' } }, null)[0].nombre).toBeNull();
    expect(extraerRespuestas(null)).toEqual([]);
  });
});

describe('anterioresValidos', () => {
  it('un estado que llega tarde no pisa uno más avanzado', () => {
    expect(anterioresValidos('sent')).toEqual([]);
    expect(anterioresValidos('delivered')).toEqual(['sent']);
    expect(anterioresValidos('read')).toEqual(['sent', 'delivered']);
    expect(anterioresValidos('failed')).toEqual(['sent']);
  });
});

describe('firmaValida', () => {
  const cuerpo = '{"entry":[],"nota":"señal"}';
  const firma = 'sha256=' + createHmac('sha256', 'secreto').update(cuerpo).digest('hex');
  it('acepta la firma de Meta sobre el cuerpo exacto', async () => {
    expect(await firmaValida(cuerpo, firma, 'secreto')).toBe(true);
  });
  it('rechaza firma ajena, cuerpo cambiado, sin firma o sin secreto', async () => {
    expect(await firmaValida(cuerpo, firma, 'otro')).toBe(false);
    expect(await firmaValida(cuerpo + ' ', firma, 'secreto')).toBe(false);
    expect(await firmaValida(cuerpo, null, 'secreto')).toBe(false);
    expect(await firmaValida(cuerpo, firma, undefined)).toBe(false);
  });
});
