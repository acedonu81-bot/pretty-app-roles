import { describe, expect, it } from 'vitest';
import { queSolicitud } from './respuestaSolicitud';

const pro = '11111111-1111-4111-8111-111111111111';
describe('queSolicitud', () => {
  it('la comparativa y el «solicitud enviada» se buscan por la fecha del evento, solo si los pide el servidor', () => {
    for (const t of ['particular_comparativa', 'flash_booking_confirm']) {
      expect(queSolicitud(t, { fecha: '2027-01-31', profesional: null })).toBeNull();
      expect(queSolicitud(t, { fecha: '2027-01-31', profesional: null, servidor: true })).toEqual({ p_fecha: '2027-01-31', p_profesional: null });
      expect(queSolicitud(t, { fecha: null, profesional: pro, servidor: true })).toBeNull();
    }
  });
  it('lo que manda un profesional concreto se busca por él', () => {
    for (const t of ['new_message', 'acuerdo_propuesto', 'booking_status_update']) {
      expect(queSolicitud(t, { fecha: '31/01/2027', profesional: pro })).toEqual({ p_fecha: null, p_profesional: pro });
      expect(queSolicitud(t, { fecha: '2027-01-31', profesional: null })).toBeNull();
    }
  });
  it('recordatorios, campañas y novedades nunca', () => {
    expect(queSolicitud('particular_comparativa', { fecha: '2027-01-31', profesional: pro, servidor: true, modo: 'recordatorio' })).toBeNull();
    for (const t of ['unread_message_reminder', 'particular_te_esperan', 'particular_mensaje', 'campana_15dic', 'welcome', undefined]) {
      expect(queSolicitud(t, { fecha: '2027-01-31', profesional: pro, servidor: true })).toBeNull();
    }
  });
});
