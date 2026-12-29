// Las reglas viven con el servidor, que es quien decide; aquí solo se usan.
export * from '../../supabase/functions/_shared/invitacionReglas';

/** Diseños que ya no se ofrecen. Se conservan para que las invitaciones hechas con ellos sigan abriéndose. */
export const RETIRADAS: readonly string[] = ['verbena', 'marquesina', 'globos', 'tarta'];
