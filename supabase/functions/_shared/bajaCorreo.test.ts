import { describe, expect, it } from 'vitest';
import { registrarBaja } from './bajaCorreo';

// Cliente de Supabase de mentira: apunta lo que se escribe y dónde.
function falso(o: { usuarios?: { id: string; email: string }[]; perfiles?: number; falla?: 'profiles' | 'email_bajas' }) {
  const escrito: { tabla: string; datos: unknown; filtro?: unknown[] }[] = [];
  const admin = {
    auth: { admin: { listUsers: async ({ page, perPage }: { page: number; perPage: number }) => ({
      data: { users: (o.usuarios ?? []).slice((page - 1) * perPage, page * perPage) }, error: null,
    }) } },
    from: (tabla: string) => ({
      update: (datos: unknown) => ({ eq: (...filtro: unknown[]) => ({ select: async () => {
        escrito.push({ tabla, datos, filtro });
        return o.falla === tabla ? { data: null, error: new Error('bd') } : { data: Array.from({ length: o.perfiles ?? 1 }, (_, i) => ({ id: i })), error: null };
      } }) }),
      upsert: async (datos: unknown) => {
        escrito.push({ tabla, datos });
        return { error: o.falla === tabla ? new Error('bd') : null };
      },
    }),
  };
  return { admin, escrito };
}

describe('registrarBaja', () => {
  it('con cuenta, marca sus perfiles y no usa la lista aparte', async () => {
    const { admin, escrito } = falso({ usuarios: [{ id: 'u1', email: 'Prueba@example.com' }] });
    await registrarBaja(admin, 'prueba@example.com');
    expect(escrito).toEqual([{ tabla: 'profiles', datos: { email_opt_out: true }, filtro: ['user_id', 'u1'] }]);
  });

  it('sin cuenta, guarda la baja en email_bajas, en minúsculas', async () => {
    const { admin, escrito } = falso({});
    await registrarBaja(admin, ' Prueba@Example.com ');
    expect(escrito).toEqual([{ tabla: 'email_bajas', datos: { email: 'prueba@example.com' } }]);
  });

  it('con cuenta pero sin ningún perfil, también la guarda en email_bajas', async () => {
    const { admin, escrito } = falso({ usuarios: [{ id: 'u1', email: 'prueba@example.com' }], perfiles: 0 });
    await registrarBaja(admin, 'prueba@example.com');
    expect(escrito.map((e) => e.tabla)).toEqual(['profiles', 'email_bajas']);
  });

  it('encuentra cuentas más allá de la primera página', async () => {
    const usuarios = Array.from({ length: 1001 }, (_, i) => ({ id: `u${i}`, email: `p${i}@example.com` }));
    const { admin, escrito } = falso({ usuarios });
    await registrarBaja(admin, 'p1000@example.com');
    expect(escrito[0].filtro).toEqual(['user_id', 'u1000']);
  });

  it('si no se puede guardar, falla en vez de decir que sí', async () => {
    await expect(registrarBaja(falso({ falla: 'email_bajas' }).admin, 'prueba@example.com')).rejects.toThrow('bd');
    await expect(registrarBaja(falso({ usuarios: [{ id: 'u1', email: 'prueba@example.com' }], falla: 'profiles' }).admin, 'prueba@example.com')).rejects.toThrow('bd');
  });
});
