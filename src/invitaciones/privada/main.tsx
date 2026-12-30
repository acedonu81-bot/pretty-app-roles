// Entrada aparte (invitacion.html), sin Google, Meta, GTM ni aviso de cookies: aquí la
// dirección es la llave de una fiesta y no puede acabar en un rastreador.
import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { tomarLlave } from './llaves';
import '../letra.css';
import '../comun.css';

const Invitado = lazy(() => import('./InvitadoPage'));
const Listo = lazy(() => import('./ListoPage'));
const Dj = lazy(() => import('./DjPage'));
const Panel = lazy(() => import('./PanelPage'));

const ruta = window.location.pathname.replace(/\/+$/, '');
const codigo = /^\/i\/([A-Za-z0-9_-]+)$/.exec(ruta)?.[1];
const dj = /^\/canciones\/([A-Za-z0-9_-]+)$/.exec(ruta)?.[1];
// Lo delicado sale de la barra antes de pintar nada.
let sesion = '';
if (ruta === '/invitaciones/listo') {
  sesion = new URLSearchParams(window.location.search).get('s') ?? '';
  try { if (sesion) sessionStorage.setItem('xpeak_inv_sesion', sesion); else sesion = sessionStorage.getItem('xpeak_inv_sesion') ?? ''; } catch { /* sin almacenamiento */ }
  window.history.replaceState(null, '', ruta);
} else if (!codigo && !dj) tomarLlave();
// Abrir otro enlace del correo con el panel ya abierto solo cambia el fragmento.
window.addEventListener('hashchange', () => { if (!codigo && !dj && tomarLlave()) window.location.reload(); });

createRoot(document.getElementById('root')!).render(
  <div className="iv">
    {!codigo && <header className="top"><a className="logo" href="/">XPEAK</a></header>}
    <Suspense fallback={null}>{codigo ? <Invitado codigo={codigo} /> : dj ? <Dj codigo={dj} /> : ruta === '/invitaciones/listo' ? <Listo sesion={sesion} /> : <Panel />}</Suspense>
  </div>,
);
