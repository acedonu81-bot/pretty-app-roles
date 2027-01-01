import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Bell, CalendarCheck, CheckCheck, MessageCircle, Newspaper, Sparkles, Star, Tag, X, type LucideIcon } from 'lucide-react';
import type { Aviso, Icono, Tema } from './avisos';
import './avisos.css';

const ICONOS: Record<Icono, [LucideIcon, string]> = {
  solicitud: [CalendarCheck, 'verde'], mensaje: [MessageCircle, 'azul'], resena: [Star, 'dorado'], valorar: [Star, 'dorado'],
  precio: [Tag, 'dorado'], noticia: [Newspaper, 'arena'], aviso: [Sparkles, 'arena'],
};
const PESTANAS = ['Todo', 'Solicitudes', 'Mensajes', 'Novedades'] as const;
const VACIO: Record<'Todo' | Tema, string> = {
  Todo: 'No tienes avisos pendientes.', Solicitudes: 'No tienes solicitudes pendientes.',
  Mensajes: 'No tienes mensajes sin leer.', Novedades: 'No hay novedades sin leer.',
};

interface Props {
  avisos: Aviso[];
  onAbrir: (a: Aviso) => void;
  onLeidos: (a: Aviso[]) => void;
}

/** Botón de avisos del panel y su bandeja por temas. Cerrarla no toca los avisos. */
const BandejaAvisos = ({ avisos, onAbrir, onLeidos }: Props) => {
  const [abierta, setAbierta] = useState(false);
  const [tema, setTema] = useState<'Todo' | Tema>('Todo');
  const visibles = tema === 'Todo' ? avisos : avisos.filter(a => a.tema === tema);
  const leibles = visibles.filter(a => a.sePuedeLeer);
  const n = avisos.length;

  return (
    <Dialog.Root open={abierta} onOpenChange={v => { setAbierta(v); if (v) setTema('Todo'); }}>
      <Dialog.Trigger className={`avisos-boton${n ? '' : ' al-dia'}`} aria-label={n ? `Avisos, ${n} sin leer` : 'Avisos, ninguno sin leer'}>
        <Bell size={19} aria-hidden /><span className="avisos-palabra">Avisos</span>{n > 0 && <span>{n}</span>}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="avisos-velo" />
        <Dialog.Content className="avisos-panel" aria-describedby={undefined}>
          <div className="avisos-cab">
            <Dialog.Title className="avisos-titulo font-display">Avisos</Dialog.Title>
            <Dialog.Close className="avisos-cerrar" aria-label="Cerrar"><X size={19} aria-hidden /></Dialog.Close>
          </div>
          <div className="avisos-temas" role="group" aria-label="Filtrar avisos">
            {PESTANAS.map(p => <button key={p} type="button" aria-pressed={p === tema} onClick={() => setTema(p)}>{p}</button>)}
          </div>
          <div className="avisos-lista">
            {visibles.length === 0 && <p className="avisos-vacio"><CheckCheck size={26} aria-hidden />{VACIO[tema]}</p>}
            {visibles.map(a => {
              const [Icon, color] = ICONOS[a.icono];
              return (
                <article key={a.id} className="avisos-tarjeta">
                  <span className={`avisos-icono ${color}`}><Icon size={20} aria-hidden /></span>
                  <div className="avisos-cuerpo">
                    <h3>{a.titulo}</h3>
                    {a.texto && <p>{a.texto}</p>}
                    <small>{a.cuando}</small>
                    <button type="button" aria-label={`${a.boton}: ${a.titulo}`} onClick={() => { if (a.link) setAbierta(false); onAbrir(a); }}>{a.boton}</button>
                  </div>
                </article>
              );
            })}
          </div>
          {leibles.length > 0 && (
            <div className="avisos-pie">
              <button type="button" onClick={() => onLeidos(leibles)}><CheckCheck size={17} aria-hidden />Marcar como leídos</button>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default BandejaAvisos;
