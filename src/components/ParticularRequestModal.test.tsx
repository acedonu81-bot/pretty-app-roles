import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock('@/lib/metaPixel', () => ({ metaLead: vi.fn() }));

const logEvent = vi.hoisted(() => vi.fn());
vi.mock('@/lib/track', () => ({ logEvent }));

const guardarBorrador = vi.hoisted(() => vi.fn());
vi.mock('@/lib/borradorSolicitud', () => ({ guardarBorrador }));

import ParticularRequestModal, { avisoPendiente } from './ParticularRequestModal';

// Paso 1 relleno (5 dic 2026: el formulario va en dos pasos).
function irAlPaso2() {
  const manana = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'Camareros', location: 'Madrid', eventType: 'Boda' }} />);
  fireEvent.change(document.querySelector('input[type="date"]')!, { target: { value: manana } });
  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
}

describe('Dos pasos', () => {
  it('sin fecha empieza por la fiesta, sin aviso de "Falta" ni datos de contacto', () => {
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños' }} />);
    expect(screen.getByText(/Paso 1 de 2/)).toBeTruthy();
    expect(screen.queryByText('Tu nombre *')).toBeNull();
    expect(screen.queryByText(/^Falta/)).toBeNull();
    // El tipo de evento viene de la página: no se pregunta.
    expect(screen.queryByText('Tipo de evento *')).toBeNull();
    expect(screen.getByText('Pides: DJ · Cumpleaños')).toBeTruthy();
  });

  it('con la fiesta completa pasa a los datos de contacto', () => {
    irAlPaso2();
    expect(screen.getByText(/Paso 2 de 2/)).toBeTruthy();
    expect(screen.getByText('Tu nombre *')).toBeTruthy();
  });

  // 9 dic 2026: la página de Ads ya trae fecha y ciudad; no se piden otra vez.
  it('si la página ya trae fecha y ciudad, abre directamente en el paso 2', () => {
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    expect(screen.getByText(/Paso 2 de 2/)).toBeTruthy();
    expect(screen.getByText('Tu nombre *')).toBeTruthy();
  });
});

// 9 dic 2026: 0 solicitudes desde Ads con 9 campos. Solo nombre y email son obligatorios;
// música, invitados, horario y WhatsApp son opcionales.
describe('Paso 2 corto', () => {
  const abre = () => render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
  const enviar = () => screen.getByRole('button', { name: /Enviar/ }) as HTMLButtonElement;

  it('se envía con solo nombre y email', () => {
    abre();
    fireEvent.change(screen.getByPlaceholderText('Nombre'), { target: { value: 'Carmen' } });
    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'carmen@gmail.com' } });
    expect(enviar().disabled).toBe(false);
  });

  it('música, invitados y horario están plegados como opcionales', () => {
    abre();
    expect(screen.getByText(/Más detalles/)).toBeTruthy();
    expect(screen.queryByText(/Qué música quieres \*/)).toBeNull();
  });

  it('un WhatsApp escrito tiene que ser válido; vacío vale', () => {
    abre();
    fireEvent.change(screen.getByPlaceholderText('Nombre'), { target: { value: 'Carmen' } });
    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'carmen@gmail.com' } });
    fireEvent.change(screen.getByPlaceholderText('600 000 000'), { target: { value: '123' } });
    expect(screen.getByText(/Escribe un número válido/)).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText('600 000 000'), { target: { value: '600 123 456' } });
    expect(screen.queryByText(/Escribe un número válido/)).toBeNull();
  });
});

// 1 ene 2027: el número solo se usa si marca la casilla.
describe('Casilla del WhatsApp', () => {
  it('sale al escribir el número, sin marcar, y sin ella no se envía', async () => {
    const { supabase } = await import('@/integrations/supabase/client');
    const invoke = supabase.functions.invoke as unknown as ReturnType<typeof vi.fn>;
    invoke.mockReset(); invoke.mockResolvedValue({ data: { ok: true, verificar: true }, error: null });
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    fireEvent.change(screen.getByPlaceholderText('Nombre'), { target: { value: 'Carmen' } });
    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'carmen@prueba.invalid' } });
    expect(screen.queryByRole('checkbox')).toBeNull();
    fireEvent.change(screen.getByPlaceholderText('600 000 000'), { target: { value: '600 123 456' } });
    const casilla = screen.getByRole('checkbox', { name: /Quiero recibir por WhatsApp.*ningún DJ sin tu permiso/ }) as HTMLInputElement;
    expect(casilla.checked).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /Enviar/ }));
    expect(invoke).not.toHaveBeenCalled();
    expect(screen.getByText('Marca la casilla del WhatsApp o deja el número en blanco.')).toBeTruthy();
    expect(document.activeElement).toBe(casilla);
    fireEvent.click(casilla);
    fireEvent.click(screen.getByRole('button', { name: /Enviar/ }));
    await screen.findByText(/Último paso/);
    expect(invoke.mock.calls[0][1].body).toMatchObject({ acepta_whatsapp: true, canal: 'whatsapp', phone: '600 123 456' });
  });
});

describe('Medición', () => {
  it('registra apertura, campo tocado (una vez, sin su valor) y cierre', () => {
    logEvent.mockClear();
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    const nombre = screen.getByPlaceholderText('Nombre');
    fireEvent.change(nombre, { target: { value: 'Car' } });
    fireEvent.change(nombre, { target: { value: 'Carmen' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    const d = logEvent.mock.calls.map(c => c[2] as string);
    expect(d).toEqual(['formulario abre servicio=DJ ads=no', 'formulario campo=name ads=no', 'formulario cierra paso=2 ads=no']);
    expect(d.join()).not.toContain('Carmen');
  });
});

describe('Medición del paso 1 (18 dic 2026)', () => {
  it('separa la visita a /pedir (incrustado) de una apertura con clic', () => {
    logEvent.mockClear();
    render(<ParticularRequestModal incrustado onClose={() => {}} />);
    const d = logEvent.mock.calls.map(c => c[2] as string);
    expect(d).toEqual(['formulario abre incrustado servicio=ninguno ads=no']);
  });

  it('apunta qué servicio se toca, una sola vez', () => {
    logEvent.mockClear();
    render(<ParticularRequestModal onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'DJ' }));
    fireEvent.click(screen.getByRole('button', { name: 'DJ' }));
    const d = logEvent.mock.calls.map(c => c[2] as string);
    expect(d).toEqual(['formulario abre servicio=ninguno ads=no', 'formulario campo=service ads=no', 'formulario servicio elegido=DJ ads=no']);
  });
});

describe('avisoPendiente', () => {
  it('el aviso del botón dice qué falta del WhatsApp', () => {
    expect(avisoPendiente([], { email: true, ciudad: true, telefono: false })).toBe('Revisa el WhatsApp (9 cifras) o déjalo en blanco.');
  });
});

// 10 dic 2026: invitados y horario iban plegados en «Más detalles (opcional)» pero con
// `required`: el navegador bloqueaba el envío sin avisar. Pulsar Enviar no hacía nada.
describe('Enviar de verdad con solo nombre y email', () => {
  it('llama a la función aunque invitados y horario estén vacíos', async () => {
    const { supabase } = await import('@/integrations/supabase/client');
    const invoke = supabase.functions.invoke as unknown as ReturnType<typeof vi.fn>;
    invoke.mockResolvedValue({ data: { ok: true, verificar: true }, error: null });
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    fireEvent.change(screen.getByPlaceholderText('Nombre'), { target: { value: 'Carmen' } });
    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'carmen@gmail.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Enviar/ }));
    await screen.findByText(/Último paso/);
    expect(invoke).toHaveBeenCalledWith('particular-solicitud', expect.anything());
    expect(document.querySelectorAll('details [required]').length).toBe(0);
  });
});

// 10 dic 2026: "Escríbele" desde un perfil sin cuenta. Le llega solo a ese profesional.
describe('Solicitud directa a un profesional', () => {
  const pro = { userId: '11111111-2222-3333-4444-555555555555', nombre: 'Saad', servicio: 'DJ' };

  it('dice a quién va y no deja cambiar de oficio', () => {
    render(<ParticularRequestModal onClose={() => {}} profesional={pro} inicial={{ location: 'Madrid' }} />);
    expect(screen.getByText('Escríbele a Saad')).toBeTruthy();
    expect(screen.getByText(/Solo le llega a/)).toBeTruthy();
    expect(screen.queryByText(/^Pides:/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Cambiar' })).toBeNull();
    expect(screen.queryByText('No lo tengo claro: organizadlo vosotros')).toBeNull();
    // Fecha y tipo de evento sí se piden.
    expect(screen.getByText('Tipo de evento *')).toBeTruthy();
  });

  it('manda el id del profesional a la función', async () => {
    const { supabase } = await import('@/integrations/supabase/client');
    const invoke = supabase.functions.invoke as unknown as ReturnType<typeof vi.fn>;
    invoke.mockResolvedValue({ data: { ok: true, verificar: true }, error: null });
    render(<ParticularRequestModal onClose={() => {}} profesional={pro} inicial={{ location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    fireEvent.change(screen.getByPlaceholderText('Nombre'), { target: { value: 'Carmen' } });
    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'carmen@gmail.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Enviar/ }));
    await screen.findByText(/Último paso/);
    const body = invoke.mock.calls.at(-1)![1].body;
    expect(body.profesional_id).toBe(pro.userId);
    expect(body.service).toBe('DJ');
    expect(screen.getByText('Saad')).toBeTruthy();
  });
});

// 14 dic 2026: lo que se escribe queda guardado aunque no se llegue a enviar.
describe('Borrador sin enviar', () => {
  it('guarda lo escrito sin pulsar el botón y no lo avisa en el formulario', async () => {
    guardarBorrador.mockClear();
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'prueba@example.invalid' } });
    await new Promise(r => setTimeout(r, 900));
    expect(guardarBorrador).toHaveBeenLastCalledWith(expect.objectContaining({ email: 'prueba@example.invalid' }), false);
    // 16 dic 2026: Daniel quitó el aviso del formulario; la privacidad lo sigue explicando.
    expect(screen.queryByText(/aunque no lo envíes/)).toBeNull();
  });

  it('abrir sin escribir nada no guarda', async () => {
    guardarBorrador.mockClear();
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid' }} />);
    await new Promise(r => setTimeout(r, 900));
    expect(guardarBorrador).not.toHaveBeenCalled();
  });
});

// 14 dic 2026: el botón apagado no decía nada. Ahora lleva al campo que falta.
describe('Botón siempre activo', () => {
  it('pulsado sin datos no envía y pone el cursor en el primero que falta', () => {
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    const boton = screen.getByRole('button', { name: /Enviar/ }) as HTMLButtonElement;
    expect(boton.disabled).toBe(false);
    fireEvent.click(boton);
    expect(document.activeElement).toBe(screen.getByPlaceholderText('Nombre'));
    fireEvent.change(screen.getByPlaceholderText('Nombre'), { target: { value: 'Carmen' } });
    fireEvent.click(boton);
    expect(document.activeElement).toBe(screen.getByPlaceholderText('tu@email.com'));
  });
});

// 14 dic 2026: "Otro" no dice nada al profesional. Fuera, y la página pregunta el tipo.
describe('Tipo de evento', () => {
  it('no ofrece "Otro" y en la página de ciudad hay que elegirlo', () => {
    render(<ParticularRequestModal enLinea onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid' }} />);
    const select = document.querySelector('select[data-campo="eventType"]') as HTMLSelectElement;
    expect(select).toBeTruthy();
    expect([...select.options].map(o => o.textContent)).not.toContain('Otro');
  });
});

// 23 dic 2026: dibujado en la página (enLinea) no pintaba la ciudad ni el oficio, porque solo
// salían en el paso 1. Donde la página no los traía (/cumpleanos, /contratar-dj/andalucia) se
// exigían igual y era imposible enviar.
describe('Dibujado en la página: siempre se puede enviar', () => {
  const manana = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const campo = (n: string) => document.querySelector<HTMLInputElement>(`[data-campo="${n}"]`);
  const casos = [
    { service: 'DJ', location: 'Madrid', eventType: 'Boda' },
    { service: 'DJ', eventType: 'Boda' },
    { service: 'DJ' },
    { eventType: 'Cumpleaños' },
    {},
  ];

  it.each(casos)('pide lo que la página no trae y se envía: %j', async inicial => {
    const { supabase } = await import('@/integrations/supabase/client');
    const invoke = supabase.functions.invoke as unknown as ReturnType<typeof vi.fn>;
    invoke.mockReset().mockResolvedValue({ data: { ok: true, verificar: true }, error: null });
    render(<ParticularRequestModal enLinea onClose={() => {}} inicial={inicial} />);
    // Lo que ya trae la página no se vuelve a preguntar.
    expect(!!campo('service')).toBe(!('service' in inicial));
    expect(!!campo('location')).toBe(!('location' in inicial));
    expect(!!campo('eventType')).toBe(!('eventType' in inicial));

    if (!('service' in inicial)) fireEvent.click(screen.getByRole('button', { name: 'Catering' }));
    if (!('location' in inicial)) fireEvent.change(campo('location')!, { target: { value: 'Sevilla' } });
    if (!('eventType' in inicial)) fireEvent.change(campo('eventType')!, { target: { value: 'Boda' } });
    fireEvent.change(campo('date')!, { target: { value: manana } });
    fireEvent.change(campo('name')!, { target: { value: 'Carmen' } });
    fireEvent.change(campo('email')!, { target: { value: 'carmen@example.com' } });
    fireEvent.click(document.querySelector('button[type="submit"]')!);
    await screen.findByText(/Último paso/);
    expect(invoke).toHaveBeenCalledWith('particular-solicitud', { body: expect.objectContaining({
      service: 'service' in inicial ? 'DJ' : 'Catering', location: 'location' in inicial ? 'Madrid' : 'Sevilla',
    }) });
  });

  it('si falta la ciudad lo dice y lleva a su campo', () => {
    render(<ParticularRequestModal enLinea onClose={() => {}} inicial={{ service: 'DJ', eventType: 'Boda' }} />);
    fireEvent.change(campo('date')!, { target: { value: manana } });
    fireEvent.click(document.querySelector('button[type="submit"]')!);
    expect(document.activeElement).toBe(campo('location'));
  });

  it('el botón solo dice DJ cuando se pide un DJ', () => {
    render(<ParticularRequestModal enLinea onClose={() => {}} inicial={{ eventType: 'Cumpleaños' }} />);
    expect(screen.queryByText(/Pedir mi DJ gratis/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'DJ' }));
    expect(screen.getByText(/Pedir mi DJ gratis/)).toBeTruthy();
  });
});

// 1 ene 2027: en todos los eventos se dice qué trabajo empieza al enviar (antes, solo en cumpleaños).
describe('Aviso del trabajo de los profesionales', () => {
  const abre = (eventType: string) => render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType, date: '2099-01-10' }} />);

  it.each(['Cumpleaños', 'Boda', 'Fiesta privada'])('sale en %s', eventType => {
    abre(eventType);
    expect(screen.getByText(/mirarán su agenda y te prepararán un precio/)).toBeTruthy();
  });

  it('no sale si lo organiza nuestro equipo: ahí no hay profesionales buscando precio', () => {
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'Que lo organice XPEAK', location: 'Madrid', eventType: 'Boda', date: '2099-01-10' }} />);
    expect(screen.queryByText(/mirarán su agenda/)).toBeNull();
  });
});
