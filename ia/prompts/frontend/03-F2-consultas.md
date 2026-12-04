# Sesión frontend · F2 · Consultas

Ajustado después de B5: la API ahora pagina y filtra, así que el Front deja de hacerlo en memoria.

## Prompt

> Fase F2: consultas reales (HU-02 #1–#3, HU-04). Crea `feature/f2-consultas` desde `develop` actualizado.
>
> Cambia los datos de ejemplo por la API en los hooks que dejaste en F1, con TanStack Query y un service por entidad. Ojo: la API ya pagina y filtra. Lee en `docs/decisiones-tecnicas.md` los parámetros de `GET /products` y los conteos de categorías: los filtros de la URL (nuqs) se envían a la API y el Front ya no filtra ni pagina en memoria.
>
> Lo clave:
> - Completa el `api-client`: errores con el formato de la API y, ante un 401, cerrar sesión y llevar a `/login?expired=1`.
> - Valida las respuestas con los schemas zod (ajusta el del listado al formato paginado).
> - Estados con shadcn: skeleton al cargar, vacío, no encontrado y toast para errores inesperados mostrando el `errorId`.
> - Borra los datos de ejemplo y la lógica de filtrado en memoria que ya no se usen.
>
> Crear, editar y eliminar quedan para F3. Muéstrame tu plan antes de empezar. Commits pequeños, sin push.

## Revisión del plan

La sesión probó la API nueva con curl antes de planear (formato paginado, página fuera de rango, parámetro desconocido, conteos). Aprobado sin cambios.

Detalles del plan que acepté: `ApiError` con `status`, `messages` y `errorId`; distinguir el 401 del login (credenciales incorrectas, `auth: false`) del 401 con token (sesión vencida); validar respuestas con zod; `signOut(reason)` para unificar el vencimiento por tiempo y el 401; sin reintentos en 4xx; búsqueda con espera de 300 ms; corregir en la URL la página fuera de rango o inválida antes de pedirla; total del menú a partir de los conteos de `/categories`.

**Respuestas a sus preguntas:** quitar del documento la línea de datos de ejemplo; no agregar tests del Front por ahora (HU-E1 ya está cubierto en la API), se evalúa en la fase de extras.


**Respuesta enviada a la sesión:**

> Plan aprobado.
>
> 1. Sí, quita la línea de los datos de ejemplo del documento en el último commit.
> 2. Tests del Front: no por ahora. Las pruebas que pide HU-E1 ya están en la API; las del Front las vemos al final, en la fase de extras, si hay tiempo.
>
> Cuando termines, pásame el resultado de los recorridos contra la API real, incluido el 401 y la API caída.

## Resultado

- 9 commits; tipos, lint y build pasan. Sin restos de datos de ejemplo ni filtrado en memoria (comprobado).
- Recorridos contra la API real con Chrome headless:
  - 401 (firma del token alterada): sesión cerrada y `/login?expired=1`, sin toast.
  - API caída (bloqueada desde el navegador): estado de error con Reintentar y toast; al reintentar, carga.
  - 500 interceptado: toast con el `errorId`. Formato inválido interceptado: toast y sin reintentos.
  - Búsqueda: escribir "leche" letra por letra hace una sola petición (11 resultados). `page=50` se corrige a 12; `page=-4` pide la 1 sin 400; `category=XYZ` y `q=%` muestran "Sin resultados".
  - `/products/99999` muestra no encontrado sin toast. Conteos de categorías desde la API (total 111). Skeletons visibles con la API retrasada 2,5 s.
- **Los recorridos encontraron dos errores**, corregidos en el último commit: un título de error mal concordado y una respuesta con formato inválido que se reintentaba sin sentido.
