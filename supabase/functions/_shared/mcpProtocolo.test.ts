// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { responderProtocolo } from './mcpProtocolo';

const pedir = (method: string, params?: unknown) => ({ jsonrpc: '2.0', id: 1, method, params });

describe('responderProtocolo', () => {
  it('acepta el aviso de "ya estoy listo" sin contestar con un error', () => {
    // Antes devolvía 404 con error: ChatGPT manda este aviso nada más conectar.
    expect(responderProtocolo({ jsonrpc: '2.0', method: 'notifications/initialized' })).toEqual({ status: 202 });
  });

  it('no ejecuta una herramienta que llega sin id (es un aviso, nadie espera respuesta)', () => {
    expect(responderProtocolo({ jsonrpc: '2.0', method: 'tools/call', params: { name: 'solicitar_presupuesto' } })).toEqual({ status: 202 });
  });

  it('saluda con la versión que pide el cliente si la conoce', () => {
    const r = responderProtocolo(pedir('initialize', { protocolVersion: '2025-03-26' }));
    expect(r?.body?.result).toMatchObject({ protocolVersion: '2025-03-26', capabilities: { tools: {} } });
  });

  it('con una versión que no conoce ofrece la suya más nueva', () => {
    const r = responderProtocolo(pedir('initialize', { protocolVersion: '2099-01-01' }));
    expect(r?.body?.result).toMatchObject({ protocolVersion: '2025-06-18' });
  });

  it('contesta al ping con un resultado vacío', () => {
    expect(responderProtocolo(pedir('ping'))).toEqual({ status: 200, body: { jsonrpc: '2.0', id: 1, result: {} } });
  });

  it('un método desconocido es un error dentro de una respuesta 200, no un 404', () => {
    // Un 404 significa "tu sesión ha caducado" y el cliente vuelve a conectar.
    const r = responderProtocolo(pedir('prompts/list'));
    expect(r?.status).toBe(200);
    expect(r?.body?.error?.code).toBe(-32601);
  });

  it('rechaza lo que no es un mensaje JSON-RPC', () => {
    for (const malo of [null, [], 'hola', {}]) {
      const r = responderProtocolo(malo);
      expect(r?.status).toBe(400);
      expect(r?.body?.error?.code).toBe(-32600);
    }
  });

  it('deja pasar la lista de herramientas y las llamadas', () => {
    expect(responderProtocolo(pedir('tools/list'))).toBeNull();
    expect(responderProtocolo(pedir('tools/call', { name: 'buscar_profesionales' }))).toBeNull();
  });
});
