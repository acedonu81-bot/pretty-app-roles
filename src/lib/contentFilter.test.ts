// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { containsPhoneNumber, containsBlockedContent, sanitizeInput } from './contentFilter';

describe('containsPhoneNumber', () => {
  it('detects a raw 9-digit Spanish phone number', () => {
    expect(containsPhoneNumber('llámame al 612345678')).toBe(true);
  });

  it('detects a phone number with spaces between digits', () => {
    expect(containsPhoneNumber('6 12 345 678')).toBe(true);
  });

  it('detects a phone number with dashes', () => {
    expect(containsPhoneNumber('6-12-34-56-78')).toBe(true);
  });

  it('detects a phone number with dots', () => {
    expect(containsPhoneNumber('6.1.2.3.4.5.6.7.8')).toBe(true);
  });

  it('detects a phone number spelled out in Spanish words', () => {
    expect(containsPhoneNumber('seis uno dos tres cuatro cinco seis siete ocho')).toBe(true);
  });

  it('detects a phone number mixing digits and Spanish words', () => {
    expect(containsPhoneNumber('6 uno 2-tres cuatro 5 seis 7 8')).toBe(true);
  });

  it('detects a phone number with a Spanish country code prefix', () => {
    expect(containsPhoneNumber('+34 612 345 678')).toBe(true);
  });

  it('detects a phone number with an international dial-out prefix (00)', () => {
    expect(containsPhoneNumber('0034-612-345-678')).toBe(true);
  });

  it('does not flag normal conversational text', () => {
    expect(containsPhoneNumber('Hola, ¿tienes disponibilidad para el 15 de septiembre?')).toBe(false);
  });

  it('does not flag short, non-phone digit runs (e.g. a price or a date)', () => {
    expect(containsPhoneNumber('El precio es 80€ y el evento es a las 22:30')).toBe(false);
  });

  it('does not flag an hourly rate range', () => {
    expect(containsPhoneNumber('Cobro entre 60 y 120 euros por hora')).toBe(false);
  });
});

describe('containsBlockedContent', () => {
  it('flags a message containing a phone number', () => {
    expect(containsBlockedContent('contáctame al 612345678')).toBe(true);
  });

  it('flags hate speech', () => {
    expect(containsBlockedContent('eres un nazi de mierda')).toBe(true);
  });

  it('flags adult content keywords', () => {
    expect(containsBlockedContent('ofrezco servicio privado y masaje erótico')).toBe(true);
  });

  it('flags profanity', () => {
    expect(containsBlockedContent('menudo gilipollas')).toBe(true);
  });

  it('flags an inline <script> tag (stored XSS attempt)', () => {
    expect(containsBlockedContent('hola <script>alert(1)</script>')).toBe(true);
  });

  it('flags a javascript: URI', () => {
    expect(containsBlockedContent('mira esto javascript:alert(1)')).toBe(true);
  });

  it('flags an onerror handler on an img tag', () => {
    expect(containsBlockedContent('<img src=x onerror=alert(1)>')).toBe(true);
  });

  it('does not flag a clean, normal message', () => {
    expect(containsBlockedContent('Encantado, ¿cuál es tu disponibilidad para bodas en junio?')).toBe(false);
  });
});

describe('sanitizeInput', () => {
  it('accepts a normal bio', () => {
    const result = sanitizeInput('DJ residente en Madrid con 5 años de experiencia en bodas y eventos corporativos.', 'bio');
    expect(result).toEqual({ clean: true });
  });

  it('rejects text longer than the field limit, with the limit in the reason', () => {
    const tooLong = 'a'.repeat(70);
    const result = sanitizeInput(tooLong, 'name');
    expect(result.clean).toBe(false);
    expect(result.reason).toContain('60');
  });

  it('applies the correct max length per field (bio vs name vs default)', () => {
    const text61 = 'a'.repeat(61);
    expect(sanitizeInput(text61, 'name').clean).toBe(false);
    expect(sanitizeInput(text61, 'bio').clean).toBe(true);
    expect(sanitizeInput(text61, 'default').clean).toBe(true);
  });

  it('rejects a phone number with a message pointing to XPEAK messaging', () => {
    const result = sanitizeInput('Escríbeme al 612345678 mejor', 'bio');
    expect(result.clean).toBe(false);
    expect(result.reason).toMatch(/sistema de mensajes/i);
  });

  it('rejects an email address as a contact-bypass attempt', () => {
    const result = sanitizeInput('contacta conmigo en dj@example.com', 'default');
    expect(result.clean).toBe(false);
  });

  it('rejects a WhatsApp link', () => {
    const result = sanitizeInput('escríbeme por wa.me/34612345678', 'default');
    expect(result.clean).toBe(false);
  });

  it('rejects hate speech with the discrimination-specific reason', () => {
    const result = sanitizeInput('sois todos unos nazi', 'bio');
    expect(result.clean).toBe(false);
    expect(result.reason).toMatch(/discriminatorio/i);
  });

  it('catches the plural "nazis" as well as the singular (regex fix 19 ago 2026)', () => {
    const result = sanitizeInput('sois todos unos nazis', 'bio');
    expect(result.clean).toBe(false);
  });

  it('catches the irregular plural "maricones" (regex fix 19 ago 2026)', () => {
    expect(sanitizeInput('sois unos maricones', 'bio').clean).toBe(false);
  });

  it('catches profanity plurals (e.g. "fucks") after the regex fix', () => {
    expect(containsBlockedContent('what the fucks')).toBe(true);
  });
});

describe('endurecimiento del 16 oct 2026', () => {
  const bloquea = (t: string) => expect(sanitizeInput(t).clean).toBe(false);
  const pasa = (t: string) => expect(sanitizeInput(t).clean).toBe(true);

  it('bloquea insultos con acentos, leet, letras sueltas y repetidas', () => {
    ['eres un cabrón', 'c4br0n', 'c a b r o n', 'cabroooon', 'hijo de puta', 'hdp', 'vaya mierda', 'joder tío', 'qué coño'].forEach(bloquea);
  });
  it('no bloquea palabras parecidas', () => {
    ['un cono de luz', 'cono sur', 'computadora', 'disputa', 'gracias, un saludo'].forEach(pasa);
  });
  it('bloquea cualquier @ y la palabra arroba', () => {
    ['@juan_dj', 'mi insta es @ juan', 'juan arroba gmail punto com'].forEach(bloquea);
  });
  it('no bloquea fechas, horas ni importes', () => {
    ['El bolo es el 12/12/2026', 'a las 21:30, 350 euros', 'de 22:00 a 04:00, 400 euros', 'somos 150 invitados el 20.12.2026'].forEach(pasa);
  });
  it('sigue bloqueando teléfonos que imitan fechas u horas', () => {
    ['6:12:34:56:78', '6-12-12-2026-55', '612 345 678'].forEach(bloquea);
  });
  it('bloquea números en letra con leet, decenas y centenas', () => {
    ['s3is cer0 un0 d0s tr3s cuatr0 cinc0 s3is s1et3', 'seiscientos doce, treinta y cuatro, cincuenta y seis'].forEach(bloquea);
  });
  it('no bloquea cifras en letra normales', () => {
    ['tengo dos horas y tres amigos, cinco personas, ocho euros', 'doscientos cincuenta euros y quinientos de fianza'].forEach(pasa);
  });
});

describe('sanitizeInput campo equipo', () => {
  it('permite equipo con cifras (focales, resoluciones, vatios)', () => {
    const t = 'Sony A7 IV, objetivos 24-70 f2.8, 35 1.4, 85 1.8, DJI Mini 4 Pro 4K 60fps, Ronin RS3, luces 1200 W';
    expect(sanitizeInput(t).clean).toBe(false); // el filtro general lo confundía con un teléfono
    expect(sanitizeInput(t, 'equipo').clean).toBe(true);
  });
  it('admite hasta 1000 caracteres', () => {
    expect(sanitizeInput('x'.repeat(900), 'equipo').clean).toBe(true);
    expect(sanitizeInput('x'.repeat(1001), 'equipo').clean).toBe(false);
  });
  it('sigue bloqueando teléfonos reales y contacto', () => {
    expect(sanitizeInput('Equipo propio, llama al 612345678', 'equipo').clean).toBe(false);
    expect(sanitizeInput('Equipo 6 12 34 56 78', 'equipo').clean).toBe(false);
    expect(sanitizeInput('Equipo +34 612 345 678', 'equipo').clean).toBe(false);
    expect(sanitizeInput('Equipo seis uno dos tres cuatro cinco seis siete ocho', 'equipo').clean).toBe(false);
    expect(sanitizeInput('escríbeme a foto@gmail.com', 'equipo').clean).toBe(false);
  });
  it('bloquea teléfonos con barras, comas, paréntesis o guion bajo', () => {
    for (const t of ['Equipo 612/345/678', 'Equipo 612,345,678', 'Equipo (612) 345 678', 'Equipo 612_345_678', 'Equipo 6-1-2·3-4-5·6-7-8', 'Equipo +34/612/345/678'])
      expect(sanitizeInput(t, 'equipo').clean, t).toBe(false);
  });
  it('no confunde listas de objetivos con un teléfono', () => {
    for (const t of ['Objetivos 70-200, 85 1.8, 24-70', 'CDJ-3000, DJM-900NXS2, 2x 1200 W', 'Focales 16-35/24-70/70-200 f2.8'])
      expect(sanitizeInput(t, 'equipo').clean, t).toBe(true);
  });
});
