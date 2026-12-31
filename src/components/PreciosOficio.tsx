import PreciosDj from '@/components/PreciosDj';
import { CONVENIO } from '@/data/convenioDiscoteca';
import { STAFF } from '@/data/preciosDjFuentes';
import { MAQUILLAJE, MINIMO_JORNADA, rangoPersonal, type OficioGuia } from '@/data/preciosOficios';

const MINIMO = { que: 'Mínimo legal por jornada con nómina, en 2027', precio: MINIMO_JORNADA.a2027 };

/** Tabla de precios de las guías por ciudad de camareros, azafatas y maquillaje. */
export default function PreciosOficio({ oficio, ciudad, grande }: { oficio: OficioGuia; ciudad?: string; grande?: boolean }) {
  if (oficio === 'maquillaje') {
    const madrid = ciudad === 'Madrid';
    return (
      <PreciosDj grande={grande}
        filas={[
          { que: 'Maquillaje de novia, en el salón', precio: madrid ? MAQUILLAJE.noviaMadrid : MAQUILLAJE.novia },
          { que: 'Prueba de maquillaje, aparte', precio: MAQUILLAJE.prueba },
          { que: 'Maquillaje de invitada o madrina', precio: MAQUILLAJE.invitada },
        ]}
        fuentes={[madrid ? 'freshaMadrid' : 'fresha']}
      >
        A domicilio suele costar más. Pregunta si el desplazamiento, la prueba y las pestañas van dentro del precio.
      </PreciosDj>
    );
  }
  return oficio === 'camareros' ? (
    <PreciosDj grande={grande}
      filas={[
        { que: 'Una persona, por hora', precio: STAFF.rango },
        { que: 'Una persona, 6 horas', precio: rangoPersonal(6) },
        { que: 'Equipo de 4 personas, 6 horas', precio: rangoPersonal(24) },
        MINIMO,
      ]}
      fuentes={['personal', 'minimo']}
    />
  ) : (
    <PreciosDj grande={grande}
      filas={[
        { que: 'Una persona, por hora', precio: STAFF.rango },
        { que: 'Una persona, 4 horas', precio: rangoPersonal(4) },
        { que: 'Una persona, jornada de 8 horas', precio: rangoPersonal(8) },
        { que: 'Control de acceso en discoteca, por día', precio: CONVENIO.control.dia },
        MINIMO,
      ]}
      fuentes={['personal', 'discoteca', 'minimo']}
    />
  );
}
