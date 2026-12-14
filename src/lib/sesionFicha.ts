// La sesión que se escucha desde la ficha del directorio (14 dic 2026, Daniel:
// play en todas las fichas de DJ con sesión, para que las escuchas sean parejas).
const SE_OYE = /(soundcloud\.com|mixcloud\.com|hearthis\.at|\/audio-sessions\/)/;

export function sesionDeFicha(sesiones: string[] | null | undefined, antigua: string | null | undefined): string | null {
  return [...(sesiones ?? []), antigua].find((u): u is string => !!u && SE_OYE.test(u)) ?? null;
}
