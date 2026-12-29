import { RETIRADAS, type IdPlantilla } from '../reglas';
import type { Plantilla } from './tipos';
import tarta from './tarta';
import verbena from './verbena';
import cabina from './cabina';
import globos from './globos';
import gala from './gala';
import piscina from './piscina';
import cartel from './cartel';
import embarque from './embarque';
import marquesina from './marquesina';
import arcade from './arcade';
import espejos from './espejos';
import hinchable from './hinchable';
import eclipse from './eclipse';
import bodegon from './bodegon';
import papel from './papel';

export const PLANTILLA: Record<IdPlantilla, Plantilla> = { espejos, hinchable, eclipse, bodegon, papel, tarta, verbena, cabina, globos, gala, piscina, cartel, embarque, marquesina, arcade };
export const TODAS = Object.values(PLANTILLA);
/** Las que se pueden elegir. */
export const EN_LISTA = TODAS.filter(p => !RETIRADAS.includes(p.id));
