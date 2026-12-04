# Sesión frontend · F3 · Escritura

## Prompt

> Fase F3: crear, editar y eliminar (HU-02 #4–#9, HU-04). Crea `feature/f3-escritura` desde `develop` actualizado.
>
> Sigue `docs/decisiones-tecnicas.md`, sección "Frontend" → "Crear, editar y eliminar" (ya la agregué; inclúyela en tu commit). Lo clave:
> - `POST`, `PUT` y `DELETE` reales con mutaciones de TanStack Query que actualicen el listado y el detalle.
> - Aviso de UPC repetido antes de enviar con `GET /products?upc=...`, ignorando el propio producto al editar, y el 409 como respaldo.
> - Errores de la API en su campo (400), toast para el 403 y aviso para el 404.
>
> Esta vez como máximo 2 commits. Muéstrame tu plan antes de empezar y, al terminar, los recorridos contra la API real. Sin push.

## Revisión del plan

La sesión revisó el contrato de escritura de la API antes de planear y encontró tres detalles que habrían fallado: `DELETE` responde 204 sin body (el `api-client` intentaba validarlo), los 400 traen mensajes de validación y de clasificación con formatos distintos, y `?upc=` exige 12 dígitos (si no, 400). Aprobado sin cambios.

Aceptado: errores 400 asignados a su campo con la etiqueta visible en lugar del nombre técnico; invalidar también las categorías al crear o eliminar, porque cambian los conteos; 409 como respaldo que vuelve a consultar el UPC para mostrar el enlace; un 404 al eliminar se trata como "ya estaba eliminado"; recorridos con errores reales de la API tocando solo productos creados durante la prueba; 2 commits.


**Respuesta enviada a la sesión:**

> Plan aprobado. Me gusta que hayas revisado el contrato real de la API antes (el 204 del DELETE y el formato de los 400) y que invalides también las categorías por los conteos.
>
> Adelante, con los 2 commits. Al terminar pásame los recorridos y confírmame que la base quedó con los 111 productos.

## Resultado

- 2 commits; tipos, lint y build pasan. La base terminó con los 111 productos originales y ningún producto de prueba (comprobado: 111 productos, ninguno sin `source_id`).
- Recorridos contra la API real, con los errores devueltos por la API (no simulados): crear (el menú pasa a 112 y `addedBy` es el admin), editar sin marcar el UPC propio, aviso de UPC repetido antes de enviar sin que salga el `POST`, 409 de respaldo, 400 en el campo Subcategoría, 403 con token de manager sin guardar cambios, 404 al guardar un producto borrado, eliminar desde la fila y desde el detalle, y eliminar uno que ya no existía.
- Sin errores en la consola del navegador.

**Decisiones propias de la sesión, aceptadas:** la consulta del UPC comparte la clave de caché de los listados (crear o eliminar la invalida y no queda un "libre" viejo); al eliminar o recibir un 404, el detalle se marca como viejo sin volver a pedirlo, para no mostrar un instante "Producto no encontrado".
