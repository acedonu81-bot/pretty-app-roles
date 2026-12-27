// Comprueba que un dato firmado (JWS) viene de Apple: cadena de certificados hasta su raíz y firma.
import * as x509 from 'npm:@peculiar/x509@1.12.3';
import { compactVerify, decodeProtectedHeader } from 'npm:jose@5.9.6';

x509.cryptoProvider.set(crypto as any);

// Apple Root CA - G3 (apple.com/certificateauthority). SHA-256: 63343ABFB89A6A03EBB57E9B3F5FA7BE7C4F5C756F3017B3A8C488C3653E9179
const RAIZ_APPLE = 'MIICQzCCAcmgAwIBAgIILcX8iNLFS5UwCgYIKoZIzj0EAwMwZzEbMBkGA1UEAwwSQXBwbGUgUm9vdCBDQSAtIEczMSYwJAYDVQQLDB1BcHBsZSBDZXJ0aWZpY2F0aW9uIEF1dGhvcml0eTETMBEGA1UECgwKQXBwbGUgSW5jLjELMAkGA1UEBhMCVVMwHhcNMTQwNDMwMTgxOTA2WhcNMzkwNDMwMTgxOTA2WjBnMRswGQYDVQQDDBJBcHBsZSBSb290IENBIC0gRzMxJjAkBgNVBAsMHUFwcGxlIENlcnRpZmljYXRpb24gQXV0aG9yaXR5MRMwEQYDVQQKDApBcHBsZSBJbmMuMQswCQYDVQQGEwJVUzB2MBAGByqGSM49AgEGBSuBBAAiA2IABJjpLz1AcqTtkyJygRMc3RCV8cWjTnHcFBbZDuWmBSp3ZHtfTjjTuxxEtX/1H7YyYl3J6YRbTzBPEVoA/VhYDKX1DyxNB0cTddqXl5dvMVztK517IDvYuVTZXpmkOlEKMaNCMEAwHQYDVR0OBBYEFLuw3qFYM4iapIqZ3r6966/ayySrMA8GA1UdEwEB/wQFMAMBAf8wDgYDVR0PAQH/BAQDAgEGMAoGCCqGSM49BAMDA2gAMGUCMQCD6cHEFl4aXTQY2e3v9GwOAEZLuN+yRhHFD/3meoyhpmvOwgPUnPWTxnS4at+qIxUCMG1mihDK1A3UT82NQz60imOlM27jbdoXt2QfyFMm+YhidDkLF1vLUagM6BgD56KyKA==';

// Marcas que Apple pone en los certificados de compras: sin ellas, otro certificado suyo no vale.
const MARCA_HOJA = '1.2.840.113635.100.6.11.1';
const MARCA_INTERMEDIO = '1.2.840.113635.100.6.2.1';

export async function verificarFirma(jws: unknown, raiz = RAIZ_APPLE): Promise<any> {
  if (typeof jws !== 'string' || jws.length > 100_000) throw new Error('firma_no_valida');
  const cab = decodeProtectedHeader(jws);
  if (cab.alg !== 'ES256' || !Array.isArray(cab.x5c) || cab.x5c.length !== 3) throw new Error('firma_no_valida');
  const [hoja, medio] = cab.x5c.map(c => new x509.X509Certificate(c));
  const ca = new x509.X509Certificate(raiz);
  if (!hoja.getExtension(MARCA_HOJA) || !medio.getExtension(MARCA_INTERMEDIO)) throw new Error('firma_no_valida');
  if (!medio.getExtension(x509.BasicConstraintsExtension)?.ca) throw new Error('firma_no_valida');
  if (hoja.issuer !== medio.subject || medio.issuer !== ca.subject) throw new Error('firma_no_valida');

  const clave = await hoja.publicKey.export({ name: 'ECDSA', namedCurve: 'P-256' }, ['verify'], crypto as any);
  const { payload } = await compactVerify(jws, clave as any, { algorithms: ['ES256'] });
  const datos = JSON.parse(new TextDecoder().decode(payload));

  // Los certificados tenían que valer cuando se firmó (Apple los renueva cada cierto tiempo).
  const cuando = new Date(typeof datos.signedDate === 'number' ? datos.signedDate : Date.now());
  const bien = await Promise.all([
    hoja.verify({ publicKey: medio, date: cuando }, crypto as any),
    medio.verify({ publicKey: ca, date: cuando }, crypto as any),
  ]);
  if (bien.includes(false)) throw new Error('firma_no_valida');
  return datos;
}
