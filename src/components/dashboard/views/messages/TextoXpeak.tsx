import { trocearCuerpo } from '@/lib/comunicados';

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
