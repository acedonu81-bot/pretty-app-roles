/**
 * Truco de las 27 cartas. El lector elige un número del 1 al 27, piensa una
 * carta y dice tres veces en qué montón está. Al recoger los montones, el
 * montón elegido se coloca arriba, en medio o abajo según las cifras de
 * (número − 1) en base 3, y la carta acaba exactamente en su número.
 */
export function recoger<T>(mazo: T[], montonElegido: number, numero: number, ronda: number): T[] {
  const montones = [0, 1, 2].map(m => mazo.filter((_, i) => i % 3 === m));
  const hueco = Math.floor((numero - 1) / 3 ** ronda) % 3;
  const resto = montones.filter((_, m) => m !== montonElegido);
  resto.splice(hueco, 0, montones[montonElegido]);
  return resto.flat();
}
