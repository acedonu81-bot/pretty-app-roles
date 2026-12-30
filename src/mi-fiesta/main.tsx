// Entrada aparte (mi-fiesta.html), sin Google, Meta, GTM ni aviso de cookies: la dirección es la
// llave de la fiesta y no puede acabar en un rastreador. Además abre mucho antes desde el WhatsApp.
import { createRoot } from 'react-dom/client';
import './mi-fiesta.css';
import MiFiesta from './MiFiesta';

createRoot(document.getElementById('root')!).render(<MiFiesta t={new URLSearchParams(window.location.search).get('t') ?? ''} />);
