// Saludo y mensajes de servicio del protocolo MCP (JSON-RPC 2.0 sobre HTTP).
// Lo que no es una herramienta se contesta aquí; ver mcp-server/index.ts.

/** De la más nueva a la más vieja. Con las tres basta contestar un JSON normal. */
const VERSIONES = ['2025-06-18', '2025-03-26', '2024-11-05'];

type Respuesta = {
  status: number;
  body?: { jsonrpc: '2.0'; id: unknown; result?: unknown; error?: { code: number; message: string } };
};

const METODOS_DE_HERRAMIENTAS = ['tools/list', 'tools/call'];

/**
 * Respuesta a los mensajes de servicio, o null si el mensaje es de herramientas
 * (tools/list, tools/call) y lo tiene que atender el servidor.
 */
export function responderProtocolo(msg: unknown): Respuesta | null {
  const m = (msg && typeof msg === 'object' && !Array.isArray(msg) ? msg : {}) as Record<string, unknown>;
  if (typeof m.method !== 'string') {
    return { status: 400, body: { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Mensaje no válido' } } };
  }
  // Sin id es un aviso ("notifications/initialized"): se acepta y no se contesta.
  if (m.id === undefined || m.id === null) return { status: 202 };
  if (METODOS_DE_HERRAMIENTAS.includes(m.method)) return null;

  const con = (extra: { result?: unknown; error?: { code: number; message: string } }): Respuesta =>
    ({ status: 200, body: { jsonrpc: '2.0', id: m.id, ...extra } });

  if (m.method === 'ping') return con({ result: {} });
  if (m.method === 'initialize') {
    const pedida = (m.params as { protocolVersion?: unknown } | undefined)?.protocolVersion;
    return con({ result: {
      protocolVersion: VERSIONES.includes(String(pedida)) ? pedida : VERSIONES[0],
      capabilities: { tools: {} },
      serverInfo: { name: 'xpeak-mcp', title: 'XPEAK', version: '1.1.0' },
    } });
  }
  // En 200: un 404 le dice al cliente que su sesión ha caducado.
  return con({ error: { code: -32601, message: `Método no soportado: ${m.method.slice(0, 80)}` } });
}
