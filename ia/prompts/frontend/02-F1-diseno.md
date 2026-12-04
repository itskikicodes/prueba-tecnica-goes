# Sesión frontend · F1 · Diseño

## Prompt

> Fase F1: llevar mi diseño a Next.js (HU-02, HU-03, HU-04). Trabajas en `web/`. Crea `feature/f1-diseno` desde `develop` actualizado.
>
> Lee `docs/decisiones-tecnicas.md`, sección "Frontend": ahí está el stack, la arquitectura y los ajustes al diseño. Inclúyela en tu primer commit. El diseño es el canvas https://claude.ai/artifact/5cyxrtKi87Kdrk5ApmQiU2, página "v2 · shadcn/ui"; léelo con tu herramienta de artifacts.
>
> En esta fase:
> - Todas las pantallas con datos de ejemplo, todavía sin llamar a la API: login, listado (admin y manager), detalle, formulario crear/editar, diálogo de eliminar, no encontrado, categorías y menú mobile.
> - Búsqueda por descripción, filtros por categoría y subcategoría y paginación sobre los datos de ejemplo, con el estado en la URL.
> - Bien componetizado: lo reutilizable en `components/`, lo de cada entidad en `features/`.
> - Schemas zod con la forma real de la API.
>
> Revisa la guía de Next.js que indica `web/AGENTS.md` antes de escribir código. Muéstrame tu plan antes de empezar. Commits pequeños, sin push.

Por qué así: la sesión lee el diseño directamente del canvas (no hace falta copiarlo), las reglas viven en el repo y la conexión a la API queda para F2 y F3.

## Revisión del plan

La sesión leyó las 11 pantallas del canvas, la sección "Frontend", los DTOs de la API y la guía de Next.js 16.5 (de ahí sacó que `params` es una Promise, que nuqs necesita `Suspense` y el uso de `notFound()`). Propuso que las páginas pidan los datos con hooks, para que en F2 solo cambie el interior de los hooks.

**Lo que rechacé:** un login simulado en F1 que comparaba usuario y contraseña en el código del Front, para reemplazarlo en F2. Aunque fuera temporal, quedaría en el historial como autenticación en el cliente, y la API ya estaba lista. Pedí el login real desde F1 (service, store con `localStorage`, guard y logout).

**Aceptado:** búsqueda solo por descripción, 10 productos por página, "Creado en la aplicación" cuando no hay `sourceId`, y que guardar y eliminar solo muestren el toast en F1.


**Respuesta enviada a la sesión:**

> Plan aprobado, salvo el punto 1: no quiero un login simulado con las credenciales en el Front, ni siquiera temporal, porque quedaría en el historial. La API ya está lista, así que haz el login real en F1: `auth.service` con `POST /auth/login`, el store de sesión con `localStorage`, el guard del panel y el logout, como dice la sección "Frontend" del documento. Para esto necesitas un `api-client` mínimo; lo completamos en F2.
>
> Productos y categorías siguen con datos de ejemplo. Tus otras decisiones están bien.

## Resultado

- 15 commits; build, tipos y lint pasan. Login real contra la API, sin credenciales en el código (comprobado con búsqueda en `web/src`). Productos y categorías con 53 productos de ejemplo tomados de filas válidas del CSV.
- La sesión probó los flujos con admin y manager, en escritorio y a 390 px, con Chrome headless y un script fuera del repo.
- Solo se guarda el token en `localStorage`; usuario y rol se leen de él. Token vencido → `/login?expired=1`.
- Filtros en la URL (`?q=&category=&subcategory=&page=`), búsqueda sin tildes ni mayúsculas, 10 por página.

**Ajustes propios de la sesión, aceptados:** controles de shadcn a 36 px y textos traducidos para igualar el diseño; solo modo claro (el diseño no tiene oscuro); el manager que entra por URL a crear o editar ve "No tienes permiso" (el permiso real lo aplica la API).

**Pendientes para F2:** manejo del 401 en el `api-client`; la página de producto no encontrado responde HTTP 200 porque el layout ya empezó a enviarse cuando se lanza `notFound()` (comportamiento documentado de Next.js).
