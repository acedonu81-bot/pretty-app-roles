// Sustituye a denomailer en local: guarda el correo en salida/ en vez de mandarlo.
export class SMTPClient {
  constructor(_: unknown) {}
  async send(m: { to: string; subject: string; html: string; content: string }) {
    await Deno.writeTextFile(`${Deno.env.get('SALIDA')}/correo-${Date.now()}-${crypto.randomUUID().slice(0, 4)}.json`, JSON.stringify(m, null, 1));
  }
  async close() {}
}
