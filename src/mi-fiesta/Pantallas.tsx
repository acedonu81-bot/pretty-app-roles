import type { Fallo, Fiesta } from './api';
import { faltan, fechaCorta, porCanal, tuEvento } from './textos';

type Que = Fallo | 'cargando' | 'esperando' | 'cancelada' | 'sin_nadie' | 'buscando';

/** Todo lo que no es elegir: cargando, enlace viejo, sin conexión, nadie todavía. Siempre con una salida. */
export function Pantalla({ que, f, reintenta }: { que: Que; f?: Fiesta; reintenta?: () => void }) {
  if (que === 'cargando') return <main className="crema"><p className="logo">XPEAK</p><p className="late" role="status">Abriendo tu fiesta…</p></main>;
  const cual = f ? `${tuEvento(f.evento)} del ${fechaCorta(f.fecha)}` : 'tu fiesta';
  const quedan = f?.pendientes ?? 0;
  const [titulo, texto, accion]: [string, string, React.ReactNode] = que === 'esperando' ? [
    'Todavía no ha contestado nadie', `Ya les ha llegado lo que pides para ${cual}. ${faltan(quedan)} Te avisamos ${f ? porCanal(f) : ''} en cuanto uno pueda.`, null,
  ] : que === 'buscando' ? [
    'Te buscamos más', `${quedan ? `Se lo hemos pasado a otros profesionales para ${cual}. ${faltan(quedan)}` : `Lo está mirando el equipo de XPEAK para ${cual}.`} Te avisamos ${f ? porCanal(f) : ''}.`,
    <button className="oro" onClick={reintenta}>Volver a ver los de antes</button>,
  ] : que === 'cancelada' ? [
    'Has cancelado esta solicitud', 'Si al final la haces, pídela otra vez y te contestan en el día.', <a className="oro" href="/pedir">Pedir otra vez</a>,
  ] : que === 'sin_nadie' ? [
    'Ninguno puede ese día', `A los que hemos avisado para ${cual} no les va bien la fecha. Escríbenos y te buscamos a alguien.`, <a className="oro" href="mailto:info@xpeak.es">Escribir a XPEAK</a>,
  ] : que === 'caducado' ? [
    'Esta fiesta ya ha pasado', 'Esperamos que saliera genial. Si preparas otra, aquí estamos.', <a className="oro" href="/pedir">Preparar otra</a>,
  ] : que === 'invalido' ? [
    'Este enlace ya no sirve', 'Abre el último WhatsApp o correo que te hemos mandado: el botón de ahí sí te lleva a tu fiesta.', <a className="oro" href="mailto:info@xpeak.es">Escribir a XPEAK</a>,
  ] : que === 'apagado' ? [
    'Tus propuestas están en el chat', 'Entra y contesta a los profesionales desde tus mensajes.', <a className="oro" href="/dashboard?view=messages">Ir a mis mensajes</a>,
  ] : [
    'No se ha podido abrir', 'Puede ser la conexión. Tu solicitud está bien, no se ha perdido nada.', <button className="oro" onClick={reintenta}>Probar otra vez</button>,
  ];
  return <main className="crema"><p className="logo">XPEAK</p>{f?.muestra && <p className="muestra">Muestra: no se avisa a nadie</p>}<h1>{titulo}</h1><p>{texto.replace(/\s+/g, ' ')}</p>{accion}</main>;
}
