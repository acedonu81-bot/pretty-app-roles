// Avisos de Apple (App Store Server Notifications V2): renovación, caducidad, baja y reembolso.
// Sin sesión: da paso la firma de Apple. Con 500 Apple lo vuelve a intentar.
import { verificarFirma } from '../_shared/appleFirma.ts';
import { argsDeCompra, BUNDLE_APP } from '../_shared/appleCompras.ts';
import { admin } from '../_shared/cobrosHttp.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });
  let aviso, tx, renovacion;
  try {
    const { signedPayload } = await req.json();
    aviso = await verificarFirma(signedPayload);
    if (aviso.data?.signedTransactionInfo) tx = await verificarFirma(aviso.data.signedTransactionInfo);
    if (aviso.data?.signedRenewalInfo) renovacion = await verificarFirma(aviso.data.signedRenewalInfo);
  } catch {
    return new Response('Firma no válida', { status: 400 });
  }
  if (!tx || aviso.data?.bundleId !== BUNDLE_APP) return Response.json({ resultado: 'ignorado' });

  const args = argsDeCompra(tx, null, renovacion);
  if ('error' in args) return Response.json({ resultado: 'ignorado', motivo: args.error });
  const { data, error } = await admin().rpc('guardar_compra_apple', args);
  if (error) {
    console.error('[apple-avisos]', aviso.notificationType, error.message);
    return new Response('Error guardando el aviso', { status: 500 });
  }
  console.log('[apple-avisos]', aviso.notificationType, aviso.subtype ?? '', data);
  return Response.json({ resultado: data });
});
