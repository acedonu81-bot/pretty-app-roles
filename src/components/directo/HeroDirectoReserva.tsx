/** Hueco con la misma altura y fondo que HeroDirecto, para que la portada no salte mientras llega su chunk. */
export const ALTO_HERO_DIRECTO = 360;
export const FONDO_HERO_DIRECTO = 'radial-gradient(100% 120% at 50% 0%, #3b2a14 0%, #120c05 70%)';

export default function HeroDirectoReserva() {
  return (
    <div aria-hidden="true" data-testid="hero-directo-reserva" className="max-w-[1100px] mx-auto mb-8 md:mb-10 rounded-[28px]"
      style={{ minHeight: ALTO_HERO_DIRECTO, background: FONDO_HERO_DIRECTO, border: '1px solid rgba(212,175,55,0.6)' }} />
  );
}
