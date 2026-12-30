import { useState } from 'react';
import { leerParaPedir, resolverMusica } from '@/invitaciones/pideMusica';
import Pedir from './Pedir';

/** El formulario de /pedir con la fiesta de la invitación ya puesta. Dirección propia: /pedir mide Wallapop. */
export default function InvitacionesPedir() {
  const [de] = useState(leerParaPedir);
  return <Pedir desdeInvitacion inicial={de ? { service: de.service, eventType: de.eventType, date: de.date } : undefined} onEnviado={() => { if (de) resolverMusica(de.codigo); }} />;
}
