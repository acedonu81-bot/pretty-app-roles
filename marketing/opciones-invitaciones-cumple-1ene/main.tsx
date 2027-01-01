import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import '@/index.css';
import '@/invitaciones/fuentes.css';
import '@/invitaciones/comun.css';
import './cumple.css';
import OpcionA from './OpcionA';
import OpcionB from './OpcionB';
import OpcionC from './OpcionC';

const raiz = document.getElementById('root')!;
const Opcion = { a: OpcionA, b: OpcionB, c: OpcionC }[raiz.dataset.opcion as 'a' | 'b' | 'c'];
createRoot(raiz).render(<MemoryRouter><Opcion /></MemoryRouter>);
