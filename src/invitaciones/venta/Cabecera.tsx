import { Link } from 'react-router-dom';
export default function Cabecera({ panel }: { panel?: boolean }) {
  return (
    <header className="top">
      <Link className="logo" to="/">XPEAK</Link>
      {/* Enlace normal: es otra entrada de la web, sin Google ni Meta. */}
      {panel && <a className="btn s" href="/mis-invitaciones">Mis invitaciones</a>}
    </header>
  );
}
