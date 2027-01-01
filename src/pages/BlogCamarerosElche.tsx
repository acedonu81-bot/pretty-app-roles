import { Users, Wallet } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaNocheDeLAlba from '@/components/blog-guia/LaNocheDeLAlba';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaComparar, respuestaOficio } from '@/data/preciosOficios';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=8019&k=val';
const PALMERAL = 'https://whc.unesco.org/es/list/930';

const path = '/blog/camareros-eventos-elche';
const C = '#5B21B6';

export default function BlogCamarerosElche() {
  return (
    <GuiaRevista
      path={path} titulo="Camareros para eventos en Elche: precio 2027 y la Nit de l’Albà" h1="Camareros para eventos en Elche: cuánto cuestan y la noche más difícil"
      metaDesc="Cuánto cobra un camarero de eventos en Elche en 2027, cuántos hacen falta y cómo se organiza una cena la noche del 13 de agosto, hora a hora."
      entradilla="Hay una noche al año en la que en Elche se deja de servir a las doce menos cinco. Mueve el reloj."
      publicada="2026-05-12" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Camareros"
      migas={[{ nombre: 'Camareros', href: '/contratar-camareros' }, { nombre: 'Elche' }]}
      foto={fotoCiudad('elche')!} color={C}
      pieza={<LaNocheDeLAlba articulo={path} />}
      indice={[{ id: 'pieza', label: 'La Nit de l’Albà' }, { id: 'precio', label: 'Cuánto cuestan' }, { id: 'cuantos', label: 'Cuántos hacen falta' }, { id: 'sitio', label: 'Huerto, playa o nave' }, { id: 'agosto', label: 'Agosto' }]}
      pregunta="¿Buscas camareros o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco camareros', Icon: Users, color: C, indice: [{ id: 'pedir', label: 'Qué contarles' }], contenido: <>
          <H2 id="pedir">Qué contarles</H2>
          <Lista color={C} filas={[
            { que: 'Qué día cae', como: 'Si es entre el 13 y el 15 de agosto, dilo en la primera frase. Lo demás ya se hablará.' },
            { que: 'Dónde está la cocina', como: 'En muchos huertos está en otro edificio. Cada viaje cuenta.' },
            { que: 'Si hay arroz', como: 'Sale todo a la vez y no espera. Hacen falta más manos durante veinte minutos que en el resto de la comida.' },
            { que: 'Cómo se vuelve', como: 'Si acaba de madrugada en el campo o en Arenales, pregunta quién lleva al equipo.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántos sois" texto="Quien esté libre te contesta con su precio." boton="Ver camareros en Elche" href="/contratar-camareros/elche" />
        </> },
        { id: 'soy', titulo: 'Trabajo de camarero', Icon: Wallet, color: '#0F766E', indice: [{ id: 'agosto-tuyo', label: 'Cobrar bien agosto' }], contenido: <>
          <H2 id="agosto-tuyo">Cobrar bien agosto</H2>
          <P>La noche del 13 todo el mundo quiere estar en una azotea, tú también. Si trabajas, que se note en la tarifa y que esté hablado en junio, no el día antes.</P>
          <P>El resto del año, Elche vive de bodas en huertos, comuniones y comidas de empresa. Apunta qué sabes hacer: sala, barra o arroces. El que sabe emplatar un arroz para cien repite.</P>
          <Invitacion color="#0F766E" titulo="Que te encuentren antes del verano" texto="Tu experiencia, tu tarifa y los días que puedes." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un camarero de eventos en Elche?', a: respuestaOficio('camareros', 'Elche') },
        { q: '¿Cuántos camareros necesito para 100 invitados?', a: 'Para un cóctel de pie, cinco o seis. Para una comida en mesa, ocho o nueve. Si hay arroz, pide uno más solo para el pase.' },
        { q: '¿Cobran distinto que en otras ciudades?', a: respuestaComparar('Elche') },
        { q: '¿Se puede dar una cena la noche de la Nit de l’Albà?', a: 'Sí, y es preciosa si acaba pronto. Cena terminada a las once, mesas limpias a las once y cuarto y nadie sirviendo a medianoche. Evita manteles de papel y toldos abiertos: caen restos de cohetes.' },
        { q: '¿Cuándo hay que reservar para agosto?', a: 'Antes de mayo para la semana del 13 al 15. Para el resto del verano, con dos meses se encuentra gente buena.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-camarero-de-eventos">los precios en toda España</A> o mira <A href="/contratar-camareros/elche">los camareros de Elche</A>.</>}
    >
      <H2 id="precio">Cuánto cuestan los camareros en Elche</H2>
      <PreciosOficio oficio="camareros" ciudad="Elche" grande />
      <P>Son tarifas de toda España, porque aún no hay bastantes de Elche publicadas. <S>La noche del 13 de agosto no se paga como un martes: pregúntalo aparte.</S></P>
      <H2 id="cuantos">Cuántos hacen falta</H2>
      <Lista color={C} filas={[
        { que: 'Cóctel de pie', como: 'Uno por cada veinte invitados y uno fijo en la barra.' },
        { que: 'Comida en mesa', como: 'Uno por cada doce. Con niños, pide que salgan antes sus platos.' },
        { que: 'Un arroz', como: 'Cuenta dos personas por paella grande: una sirve y otra lleva. En diez minutos tiene que estar todo el mundo comiendo.' },
        { que: 'La recogida', como: 'Dos personas una hora. En una terraza con fuegos, hora y media.' },
      ]} />
      <P>Son las cuentas que usamos para empezar a hablar, no una norma.</P>
      <FotoGrande foto={foto('camelc-palmas', 'Palmeras de fuego blancas sobre el palmeral y los edificios de Elche', '60% 50%')} pie="La Nit de l’Albà de 2010, con el palmeral a oscuras debajo." />
      <H2 id="sitio">Huerto, playa o nave</H2>
      <Lista color={C} filas={[
        { que: 'Un huerto del palmeral', como: 'Sombra, tierra en el suelo y dátiles que caen. Ruedas grandes en los carros y nada de tacón fino.' },
        { que: 'Arenales o La Marina', como: 'Viento de tarde. Copas bajas, servilletas de tela y pinzas en los manteles.' },
        { que: 'Una nave o un polígono', como: 'Aparcas en la puerta y no molestas a nadie. A cambio hay que llevarlo todo, hasta el agua.' },
      ]} />
      <P>El <A href={PALMERAL}>palmeral es Patrimonio de la Humanidad</A>. En algunos huertos no se puede clavar, atar ni encender nada. Pregunta antes de encargar las antorchas.</P>
      <H2 id="agosto">Agosto</H2>
      <P>La máxima media es de 30,7 grados y llueve menos de un día en todo el mes, según los datos de <A href={CLIMA}>AEMET en el aeropuerto</A>. Puedes montar fuera casi sin mirar el cielo.</P>
      <P>Lo que falta en agosto no es sol, es gente. Cierra primero al equipo, luego la hora y lo último la decoración.</P>
    </GuiaRevista>
  );
}
