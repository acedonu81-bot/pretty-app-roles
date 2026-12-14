# Podio con reproductor en la ficha: plan

**Goal:** las 3 fichas del podio llevan barra metálica con play y número, sin perder la ficha.
**Spec:** docs/superpowers/specs/2026-12-14-podio-reproductor-design.md
**Global:** iconos lucide; sin emojis; no publicar sin visto bueno de Daniel.
**Review Focus:** enlace corto o de hearthis que hay que resolver antes del clic; set sin URL reconocible (archivo propio); un DJ con dos sets en el podio (usa el de mejor puesto); pulsar play no debe abrir el perfil; ficha estrecha (173 px).

## Task 1: elegir el set de cada DJ y montar la sesión
- Modify: src/lib/podio.ts; Test: src/lib/podio.test.ts
- `mejorSetPorDj<T extends { dj_user_id: string; puesto: Puesto }>(podio: T[]): Map<string, T>`
- Test: con puestos 3 y 1 del mismo DJ devuelve el 1; lista vacía devuelve mapa vacío.

## Task 2: componente BarraPodio
- Create: src/components/BarraPodio.tsx (+ estilos en src/index.css, clases `podio-*`)
- `BarraPodio({ set, autor }: { set: PuestoPodio; autor: string })`, usa useReproductorConcurso().
- `marcoPodio(puesto): React.CSSProperties` para el borde metálico.

## Task 3: los dos directorios
- Modify: src/pages/DirectorioPublico.tsx, src/components/dashboard/views/DirectoryView.tsx
- Borrar src/components/MedallaTarjeta.tsx y los huecos `gap-y-12 pt-10`; ocultar «Visto hace» en el podio.
- Verificar: npm test, npx tsc --noEmit, y captura en local a 390 px con el play pulsado.
