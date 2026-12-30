// Arranca una función real con la red de Meta cortada: el WhatsApp se guarda en salida/.
const red = globalThis.fetch;
globalThis.fetch = async (u: RequestInfo | URL, i?: RequestInit) => {
  const d = String(u instanceof Request ? u.url : u);
  if (d.startsWith('https://graph.facebook.com/')) {
    await Deno.writeTextFile(`${Deno.env.get('SALIDA')}/whatsapp-${Date.now()}-${crypto.randomUUID().slice(0, 4)}.json`, String(i?.body));
    return new Response(JSON.stringify({ messages: [{ id: 'wamid.local' }] }), { headers: { 'content-type': 'application/json' } });
  }
  if (!d.startsWith('http://127.0.0.1')) throw new Error(`red cortada en local: ${d}`);
  return await red(u, i);
};
// Estas funciones usan el serve antiguo, que siempre pide el 8000.
const escuchar = Deno.listen;
// deno-lint-ignore no-explicit-any
(Deno as any).listen = (o: any) => escuchar({ ...o, hostname: '127.0.0.1', port: Number(Deno.env.get('PUERTO')) });
await import(Deno.args[0]);
