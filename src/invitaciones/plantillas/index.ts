import type { IdPlantilla } from '../reglas';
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

export const PLANTILLA: Record<IdPlantilla, Plantilla> = { tarta, verbena, cabina, globos, gala, piscina, cartel, embarque, marquesina, arcade };
export const TODAS = Object.values(PLANTILLA);
