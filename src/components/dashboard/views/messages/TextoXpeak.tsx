import { ListMusic } from 'lucide-react';
import { trocearCuerpo } from '@/lib/comunicados';
import { leerEnlaceCanciones } from '@/lib/enlaceCanciones';

/**
 * Mensajes de la cuenta oficial de XPEAK con los enlaces pulsables (29 dic 2026).
 * Solo se usa con esa cuenta: en los de usuarios el enlace sigue siendo texto,
 * para que nadie pueda colar enlaces pulsables a otros.
 */
export const TextoXpeak = ({ texto }: { texto: string }) => (
  <>
    {trocearCuerpo(texto).map((t, i) =>
      t.tipo === 'enlace' ? (
        <a key={i} href={t.url} target="_blank" rel="noopener noreferrer" className="underline font-bold" style={{ color: '#1d4ed8' }}>
          {t.texto ?? t.url}
        </a>
      ) : (
        <span key={i}>{t.tipo === 'texto' ? t.valor : t.nombre}</span>
      ),
    )}
  </>
);

/** Mensajes de usuarios: texto tal cual. Solo la lista de canciones de una fiesta, que es una página nuestra, sale como botón. */
export const TextoUsuario = ({ texto }: { texto: string }) => {
  const c = leerEnlaceCanciones(texto);
  if (!c) return <>{texto}</>;
  return (
    <>
      {c.texto}
      <a href={c.url} target="_blank" rel="noopener noreferrer"
        className="mt-2.5 flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 font-bold no-underline"
        style={{ background: '#D4AF37', color: '#17130A' }}>
        <ListMusic size={19} aria-hidden /> Ver las canciones
      </a>
    </>
  );
};
