import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaMismaNoche from '@/components/blog-guia/LaMismaNoche';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO_DJ, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/dj-para-bodas-vs-discoteca';
const C = '#1E3A8A';

export default function BlogDJBodaVsDiscoteca() {
  return (
    <GuiaRevista
      path={path} titulo="DJ de boda y DJ de discoteca: diferencias 2027" h1="DJ para bodas o DJ de discoteca: en qué se diferencian y cuál te hace falta"
      metaDesc="Un DJ de boda habla por el micro, trae su equipo y pone de todo. El de discoteca mezcla un estilo con el equipo de la sala. Diferencias y precios de 2027."
      entradilla="Los dos trabajan el sábado y los dos llevan cascos. El resto no se parece en nada. Míralos hora por hora."
      publicada="2026-04-20" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Boda o discoteca' }]}
      foto={foto('bodaclub-1', 'Las manos de un DJ sobre los platos de su controladora', '60% 60%')} color={C}
      pieza={<LaMismaNoche articulo={path} />}
      indice={[{ id: 'pieza', label: 'El mismo sábado' }, { id: 'diferencias', label: 'En qué se diferencian' }, { id: 'precio', label: 'Cuánto cobra cada uno' }, { id: 'cual', label: 'Cuál te hace falta' }]}
      pregunta="¿Buscas DJ o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco DJ', Icon: Heart, color: C, indice: [{ id: 'saber', label: 'Cómo saber si hace bodas' }], contenido: <>
          <H2 id="saber">Cómo saber si hace bodas de verdad</H2>
          <P>No mires cuántos seguidores tiene. Hazle estas tres preguntas y escucha si duda.</P>
          <Lista color={C} filas={[
            { que: 'El micro', como: '«¿Presentas tú a los novios o tenemos que buscar a alguien?». El que hace bodas ya tiene la frase preparada.' },
            { que: 'Los abuelos', como: '«¿Qué pones para que bailen los mayores sin que se vayan los jóvenes?». Si se ríe y te cuenta un truco, bien.' },
            { que: 'El equipo', como: '«¿Qué traes tú y qué tiene que poner la finca?». En una sala se lo dan todo hecho. En una finca no hay nada.' },
          ]} />
          <P>¿Os casáis en Madrid? Mirad los <A href="/contratar-dj/madrid">DJs de Madrid</A> con su precio por hora.</P>
          <Invitacion color={C} titulo="DJs que hacen bodas" texto="Con su precio por hora y sesiones para escuchar." boton="Ver DJs para bodas" href="/boda/contratar-dj" />
        </> },
        { id: 'soy', titulo: 'Soy DJ', Icon: Headphones, color: '#7C2D12', indice: [{ id: 'pasar', label: 'De la sala a la boda' }], contenido: <>
          <H2 id="pasar">De la sala a la boda</H2>
          <P>Lo de mezclar ya lo traes. Te faltan tres cosas: un equipo tuyo o alquilado, soltura con el micro y una carpeta de música que ahora mismo te da vergüenza.</P>
          <P>Ve de ayudante a dos bodas de un compañero. Carga cajas y mira el reloj. Aprenderás más que en un año de cabina, sobre todo de lo que pasa entre las nueve y las doce.</P>
          <P>Y sepáralo en tu perfil. A quien se casa le asusta una foto con humo y láser. A la sala le da igual tu vídeo del vals. <A href="/blog/como-empezar-dj-eventos-principiante">Aquí contamos cómo empezar en eventos</A>.</P>
          <Invitacion color="#7C2D12" titulo="Cuenta qué haces: salas, bodas o las dos" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Es lo mismo un DJ de boda que un DJ de discoteca?', a: 'No. El de discoteca mezcla un estilo durante horas, con el equipo de la sala y sin hablar. El de boda pone música para todas las edades, presenta los momentos por el micro, atiende peticiones, se coordina con la cocina y suele traer su equipo.' },
        { q: '¿Cuánto cobra un DJ de boda frente a un DJ residente de discoteca?', a: `Un DJ residente contratado por una discoteca cobra como mínimo ${CONVENIO_DJ.residenteDia} brutos al día, según el convenio estatal de 2026. En un evento el precio va por horas. ${soloDjTexto(6)}. En una boda se suman el equipo, las luces y la ceremonia, que en la discoteca ya pone la sala.` },
        { q: '¿Puede un DJ de discoteca hacer bien una boda?', a: 'Puede, y muchos lo hacen. Pero que no sea la tuya la primera. Pide que te enseñe una boda que haya llevado él entera, desde la ceremonia, y pregúntale quién pone los altavoces.' },
      ]}
      sigue={<>Sigue con <A href="/blog/10-errores-contratar-dj-boda">los 10 errores al contratar DJ</A> o con <A href="/blog/musica-en-vivo-para-bodas">la música en vivo para bodas</A>.</>} tag="DJ"
    >
      <Cifra n={rangoHoras(6)} color={C}>es lo que piden los DJs en XPEAK por seis horas de boda, sin equipo. En la discoteca ese precio no existe: allí manda el convenio.</Cifra>
      <P>No es que uno sea mejor. <S>Son dos trabajos que usan la misma mesa</S>. Un residente buenísimo puede pasarlo fatal cuando una señora le pide «Paquito el Chocolatero» en mitad de su mezcla.</P>
      <H2 id="diferencias">En qué se diferencian</H2>
      <div className="mb-8 text-base sm:text-lg" role="table" aria-label="Diferencias entre los dos">
        <div role="row" className="grid grid-cols-2 gap-4 sm:gap-10 pb-2 text-xl sm:text-2xl font-black" style={{ borderBottom: '4px solid #161412' }}><span role="columnheader" style={{ color: C }}>Boda</span><span role="columnheader" style={{ color: '#7C2D12' }}>Discoteca</span></div>
        {[
          ['De ABBA al reguetón pasando por un pasodoble', 'Un estilo, y a fondo'],
          ['Habla por el micro cinco o seis veces', 'Puede no decir una palabra en toda la noche'],
          ['Trae altavoces, luces y micros', 'Trae los cascos y su música'],
          ['Le piden canciones y muchas las pone', 'Le piden canciones y sonríe'],
          ['Se habla con la cocina: si sale el pescado, baja', 'Se habla con el de las luces'],
          ['Una noche única. No hay segundo intento', 'El sábado que viene, otra vez'],
        ].map(([a, b]) => <div key={a} role="row" className="grid grid-cols-2 gap-4 sm:gap-10 py-4 leading-snug" style={{ borderBottom: '1px solid #E7E2D6' }}><span role="cell">{a}</span><span role="cell">{b}</span></div>)}
      </div>
      <FotoGrande foto={foto('bodaclub-2', 'Un grupo de amigos vestidos de fiesta se ríe con copas en la mano', '50% 40%')} pie="A cada uno le gusta una cosa distinta. En la discoteca no pasa, porque ya han elegido la sala." />
      <H2 id="precio">Cuánto cobra cada uno</H2>
      <Lista color={C} filas={[
        { que: 'Residente', como: <>Mínimo de {CONVENIO_DJ.residenteDia} brutos al día si está contratado por la sala. Lo fija el <A href={CONVENIO_DJ.url}>convenio estatal</A>.</> },
        { que: 'Una noche suelta', como: <>Mínimo de {CONVENIO_DJ.bolo} brutos en ese mismo convenio.</> },
        { que: 'En una boda', como: <>{rangoHoras(6)} por seis horas, solo el DJ. Es la tarifa que publican los DJs en XPEAK.</> },
        { que: 'Con su equipo', como: <>{rangoDiscoMovil(6)} por seis horas de disco móvil, también con precios publicados en XPEAK.</> },
      ]} />
      <P>No los compares a la ligera. Los dos primeros son un sueldo mínimo antes de impuestos, y los otros dos son lo que cobra un autónomo, que de ahí paga su cuota, su furgoneta y sus altavoces.</P>
      <H2 id="cual">Cuál te hace falta</H2>
      <Lista color={C} filas={[
        { que: 'Boda o comunión', como: 'El de bodas. Sin discusión.' },
        { que: 'Cumpleaños', como: 'Depende de quién venga. Si hay niños y abuelos, el de bodas. Si sois treinta amigos con el mismo gusto, el de sala se va a lucir.' },
        { que: 'Fiesta de empresa', como: <>El de bodas suele llevarlo mejor, porque hay discursos y cena. <A href="/blog/dj-empresa-precio">Aquí lo que cuesta</A>.</> },
        { que: 'Abrir un local', como: 'El de sala, y que sepa estar dos horas bajito sin aburrirse.' },
      ]} />
    </GuiaRevista>
  );
}
