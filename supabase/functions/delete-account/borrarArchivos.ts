// Todo lo que sube una persona cuelga de una carpeta con su id de usuario.
interface Cubo {
  list(ruta: string, o: { limit: number; offset: number }): Promise<{ data: { name: string; id: string | null }[] | null; error: unknown }>;
  remove(rutas: string[]): Promise<{ error: unknown }>;
}
const CUBOS = ['audio-sessions', 'portfolios', 'tablon', 'message-attachments'];
const PAGINA = 100;

async function rutasDe(cubo: Cubo, carpeta: string): Promise<string[]> {
  const rutas: string[] = [];
  for (let offset = 0; ; offset += PAGINA) {
    const { data, error } = await cubo.list(carpeta, { limit: PAGINA, offset });
    if (error) throw error;
    for (const f of data ?? []) {
      const ruta = `${carpeta}/${f.name}`;
      // Las carpetas llegan sin id.
      if (f.id === null) rutas.push(...await rutasDe(cubo, ruta)); else rutas.push(ruta);
    }
    if ((data?.length ?? 0) < PAGINA) return rutas;
  }
}

/** Devuelve los cubos en los que algo ha fallado (vacío = todo borrado). */
export async function borrarArchivos(storage: { from(c: string): Cubo }, uid: string): Promise<string[]> {
  // Con un id vacío o raro se listaría el cubo entero.
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(uid)) throw new Error('id de usuario no válido');
  const fallos: string[] = [];
  for (const nombre of CUBOS) {
    try {
      const cubo = storage.from(nombre);
      const rutas = await rutasDe(cubo, uid);
      for (let i = 0; i < rutas.length; i += PAGINA) {
        const { error } = await cubo.remove(rutas.slice(i, i + PAGINA));
        if (error) throw error;
      }
    } catch (e) { console.error('[delete-account] archivos', nombre, e); fallos.push(nombre); }
  }
  return fallos;
}
