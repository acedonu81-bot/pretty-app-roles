// Entrada aparte (contestar.html), sin Google, Meta ni aviso de cookies: la dirección es la llave de
// la solicitud y no puede acabar en un rastreador. Abre desde el correo y el WhatsApp, sin sesión.
import { createRoot } from 'react-dom/client';
import './contestar.css';
import Contestar from './Contestar';

createRoot(document.getElementById('root')!).render(<Contestar t={new URLSearchParams(window.location.search).get('t') ?? ''} />);
