import { useLocation } from 'react-router-dom';
import DjOcasionMadrid, { OCASIONES_BARCELONA } from '@/components/DjOcasionMadrid';

// /cumpleanos/contratar-dj/barcelona y /fiesta-privada/contratar-dj/barcelona
// (17 dic 2026). Misma página que la de Madrid, con los DJs y las tarifas de
// Barcelona: ver components/DjOcasionMadrid.tsx. La ocasión sale de la URL.
export default function DjOcasionBarcelona() {
  const ocasion = useLocation().pathname.split('/').filter(Boolean)[0] ?? '';
  return <DjOcasionMadrid ocasion={OCASIONES_BARCELONA.includes(ocasion) ? ocasion : 'cumpleanos'} ciudad="Barcelona" />;
}
