import { useState, type CSSProperties } from 'react';
import { PLANTILLA } from '@/invitaciones/plantillas';
import Portada from '@/invitaciones/Portada';
import type { IdPlantilla } from '@/invitaciones/reglas';
import { Cabecera, CamposNombre, datosDe, DISENOS, hacer, Perezosa, Resto, type Grupo } from './comun';

// La página se viste de la invitación elegida: su color, su tinta y su letra.
// t: tamaño del titular en escritorio; m: en móvil. Cada letra ocupa lo suyo.
const TRAJE: Partial<Record<IdPlantilla, { letra: string; peso: number; t: number; m: number; lh: number; cursiva?: boolean; bg?: string }>> = {
  espejos: { letra: "'League Gothic'", peso: 400, t: 104, m: 48, lh: 0.94 },
  hinchable: { letra: "'Archivo'", peso: 900, t: 62, m: 34, lh: 1 },
  bodegon: { letra: "'Gloock'", peso: 400, t: 68, m: 37, lh: 1.04 },
  cabina: { letra: "'Unbounded'", peso: 800, t: 48, m: 26, lh: 1.14, bg: '#3A1F8C' },
  gala: { letra: "'Bodoni Moda'", peso: 400, t: 68, m: 38, lh: 1.04, cursiva: true },
  piscina: { letra: "'Bagel Fat One'", peso: 400, t: 66, m: 36, lh: 1.02 },
  cartel: { letra: "'Archivo'", peso: 900, t: 62, m: 34, lh: 1 },
  eclipse: { letra: "'Tenor Sans'", peso: 400, t: 62, m: 34, lh: 1.08 },
  embarque: { letra: "'Barlow Condensed'", peso: 800, t: 82, m: 45, lh: 0.96 },
  papel: { letra: "'Grandstander'", peso: 900, t: 62, m: 35, lh: 1.02 },
  arcade: { letra: "'Press Start 2P'", peso: 400, t: 34, m: 18, lh: 1.5 },
};

export default function OpcionA() {
  const [grupo, setGrupo] = useState<Grupo>('adultos');
  const [id, setId] = useState<IdPlantilla>('espejos');
  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');
  const tema = PLANTILLA[id].tema as Record<string, string>;
  const t = TRAJE[id]!;
  const estilo = { '--fondo': t.bg ?? tema['--bg'], '--tinta': tema['--ink'], '--ac': tema['--acc'], '--act': tema['--ai'], '--radio': tema['--r'], '--letra': t.letra, '--peso': t.peso, '--t': `${t.t}px`, '--m': `${t.m}px`, '--lh': t.lh, '--cur': t.cursiva ? 'italic' : 'normal' } as CSSProperties;
  const cambiar = (g: Grupo) => { setGrupo(g); setId(DISENOS[g][0]); };
  return (
    <div className="iv cumple opa">
      <div className="traje" style={estilo}>
        <Cabecera />
        <main className="ancho">
          <div className="txt">
            <h1>Invitaciones de cumpleaños gratis para WhatsApp</h1>
            <p className="entra">Escribe su nombre y mira cómo queda. Luego la mandas y ves quién viene.</p>
            <CamposNombre nombre={nombre} edad={edad} ponNombre={setNombre} ponEdad={setEdad} />
            <button type="button" className="ppal" onClick={() => hacer(id, nombre, edad)}>Hacer mi invitación</button>
          </div>
          <div className="viva"><Portada key={id} plantilla={id} datos={datosDe(id, grupo, nombre, edad)} viva /></div>
          <div className="percha">
            <div className="quien" role="group" aria-label="Para quién es">
              <button type="button" aria-pressed={grupo === 'adultos'} onClick={() => cambiar('adultos')}>Adultos</button>
              <button type="button" aria-pressed={grupo === 'ninos'} onClick={() => cambiar('ninos')}>Niños</button>
            </div>
            <ul>{DISENOS[grupo].map(d => (
              <li key={d}><button type="button" aria-pressed={d === id} aria-label={`Ver el diseño ${PLANTILLA[d].nombre}`} onClick={() => setId(d)}><Perezosa id={d} datos={datosDe(d, grupo, nombre, edad)} /></button></li>
            ))}</ul>
          </div>
        </main>
      </div>
      <Resto nombre={nombre} edad={edad} primero={grupo} />
    </div>
  );
}
