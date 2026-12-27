// deno test -A --no-lock supabase/functions/_shared/appleFirma.deno.ts
import * as x509 from 'npm:@peculiar/x509@1.12.3';
import { CompactSign } from 'npm:jose@5.9.6';
import { assertEquals, assertRejects } from 'jsr:@std/assert@1';
import { verificarFirma } from './appleFirma.ts';

x509.cryptoProvider.set(crypto as any);
const claves = (c: string) => crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: c }, true, ['sign', 'verify']);
const marca = (oid: string) => new x509.Extension(oid, false, new Uint8Array([5, 0]));
const b64 = (c: x509.X509Certificate) => c.toString('base64').replace(/\s/g, '');

async function cadena({ marcas = true, hasta = new Date(Date.now() + 1e9) } = {}) {
  const [r, m, h] = await Promise.all([claves('P-384'), claves('P-384'), claves('P-256')]) as CryptoKeyPair[];
  const alg = { name: 'ECDSA', hash: 'SHA-384' };
  const desde = new Date(Date.now() - 1e10);
  const ca = new x509.BasicConstraintsExtension(true, undefined, true);
  const raiz = await x509.X509CertificateGenerator.createSelfSigned({ serialNumber: '01', name: 'CN=Raiz', keys: r, signingAlgorithm: alg, notBefore: desde, notAfter: hasta, extensions: [ca] });
  const medio = await x509.X509CertificateGenerator.create({ serialNumber: '02', subject: 'CN=Medio', issuer: raiz.subject, publicKey: m.publicKey, signingKey: r.privateKey, signingAlgorithm: alg, notBefore: desde, notAfter: hasta, extensions: [ca, marca('1.2.840.113635.100.6.2.1')] });
  const hoja = await x509.X509CertificateGenerator.create({ serialNumber: '03', subject: 'CN=Hoja', issuer: medio.subject, publicKey: h.publicKey, signingKey: m.privateKey, signingAlgorithm: alg, notBefore: desde, notAfter: hasta, extensions: marcas ? [marca('1.2.840.113635.100.6.11.1')] : [] });
  const firmar = (d: unknown) => new CompactSign(new TextEncoder().encode(JSON.stringify(d))).setProtectedHeader({ alg: 'ES256', x5c: [hoja, medio, raiz].map(b64) }).sign(h.privateKey);
  return { raiz: b64(raiz), firmar };
}
const datos = { productId: 'p', signedDate: Date.now() };

Deno.test('acepta una firma con la cadena completa', async () => {
  const c = await cadena();
  assertEquals(await verificarFirma(await c.firmar(datos), c.raiz), datos);
});
Deno.test('rechaza una cadena que no acaba en Apple', async () => {
  const c = await cadena();
  await assertRejects(async () => verificarFirma(await c.firmar(datos)));
  const otra = await cadena(); // mismos nombres, otra clave
  await assertRejects(async () => verificarFirma(await c.firmar(datos), otra.raiz));
});
Deno.test('rechaza el contenido cambiado', async () => {
  const c = await cadena();
  const [a, , f] = (await c.firmar(datos)).split('.');
  const otro = btoa(JSON.stringify({ ...datos, productId: 'premium' })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  await assertRejects(() => verificarFirma([a, otro, f].join('.'), c.raiz));
});
Deno.test('rechaza certificados sin la marca de compras o caducados al firmar', async () => {
  const sin = await cadena({ marcas: false });
  await assertRejects(async () => verificarFirma(await sin.firmar(datos), sin.raiz));
  const viejo = await cadena({ hasta: new Date(Date.now() - 1e9) });
  await assertRejects(async () => verificarFirma(await viejo.firmar(datos), viejo.raiz));
});
Deno.test('rechaza basura', async () => {
  for (const x of [null, '', 'a.b.c', 5]) await assertRejects(() => verificarFirma(x));
});
