import { useEffect, useState } from 'react';
import { Music, PartyPopper } from 'lucide-react';
import { fechaLarga, type DatosInvitacion } from '../reglas';
import { medir } from '../medir';
import { esInfantil, guardarParaPedir, musicaResuelta, resolverMusica } from '../pideMusica';

/** Debajo de la lista de invitados. Solo lo ve quien organiza. */
export default function PideMusica({ codigo, datos }: { codigo: string; datos: DatosInvitacion }) {
  const [fuera, setFuera] = useState(() => musicaResuelta(codigo));
  useEffect(() => { if (!fuera) medir('pide_vista', '/i'); }, [fuera]);
  if (fuera) return null;
  const peques = esInfantil(datos), Icono = peques ? PartyPopper : Music;
  return (
    <aside className="musica" aria-label={peques ? 'Pedir mago o animador' : 'Pedir DJ'}>
      <span className="musica-ic" aria-hidden><Icono /></span>
      <h2>{peques ? '¿Quién entretiene a los peques?' : '¿Ya tienes DJ para la fiesta?'}</h2>
      <p>{peques ? 'Pide un mago o un animador' : 'Pide uno'} para el {fechaLarga(datos.fecha)}. Preguntar es gratis y te contestan los que tengan el día libre.</p>
      <a className="btn full" href="/invitaciones/pedir" onClick={() => { guardarParaPedir(codigo, datos); medir('pide', '/i'); }}>{peques ? 'Pedir animación' : 'Pedir DJ'}</a>
      <button className="suave" onClick={() => { resolverMusica(codigo); medir('pide_no', '/i'); setFuera(true); }}>Ya lo tengo</button>
    </aside>
  );
}
