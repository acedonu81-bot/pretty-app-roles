import { A, Cifra, Lista, P } from '@/components/blog-guia/GuiaRevista';
import { DIEZ_HORAS, EXTRAS, FUENTE_EXTRAS, FUENTE_HORAS, FUENTE_MEDIAS, MEDIAS, MEDIA_ESPANA, RANGOS } from '@/data/preciosFotografo';

type Extra = keyof typeof EXTRAS;

/** Lo que cuesta un fotógrafo en esa provincia, con su fuente. Donde no hay media publicada, se dice. */
export default function Precio({ ciudad, provincia, color, extras }: { ciudad: string; provincia?: keyof typeof MEDIAS; color: string; extras: { id: Extra; como: string }[] }) {
  return (
    <>
      {provincia
        ? <Cifra n={MEDIAS[provincia]} color={color}>es la media de un fotógrafo de boda en {provincia}, según los precios que recogió <A href={FUENTE_MEDIAS.url}>{FUENTE_MEDIAS.nombre}</A> en octubre de 2026{RANGOS[provincia] ? `, con tarifas de ${RANGOS[provincia]}` : ''}. En España ronda los {MEDIA_ESPANA}.</Cifra>
        : <Cifra n={DIEZ_HORAS} color={color}>por unas diez horas de reportaje digital es lo normal en España, según <A href={FUENTE_HORAS.url}>{FUENTE_HORAS.nombre}</A>. Solo para {ciudad} no hemos encontrado una media publicada. La española, según <A href={FUENTE_MEDIAS.url}>{FUENTE_MEDIAS.nombre}</A>, ronda los {MEDIA_ESPANA}.</Cifra>}
      <P>Eso es el reportaje. Esto se suele pagar aparte (precios de <A href={FUENTE_EXTRAS.url}>{FUENTE_EXTRAS.nombre}</A>, para toda España):</P>
      <Lista color={color} filas={extras.map(({ id, como }) => ({ que: EXTRAS[id].que, como: <><b>{EXTRAS[id].precio}</b>. {como}</> }))} />
    </>
  );
}
