import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { atenderEnlacesApp } from '@/lib/enlacesApp';

/** Solo en la app instalada, dentro del BrowserRouter. No pinta nada. Ver lib/enlacesApp. */
export const EnlacesApp = () => {
  const navigate = useNavigate();
  const ref = useRef(navigate);
  ref.current = navigate;
  useEffect(() => atenderEnlacesApp(
    (ruta) => ref.current(ruta),
    (url) => { void import('@capacitor/browser').then(({ Browser }) => Browser.open({ url })); },
  ), []);
  return null;
};
