# Decisiones técnicas

Cómo está construido el proyecto y qué reglas siguió cada fase. Los cambios respecto al enunciado y su justificación están en [cambios-al-enunciado.md](cambios-al-enunciado.md).

1. [Modelo de datos](#modelo-de-datos)
2. [Carga inicial](#carga-inicial)
3. [Autenticación y roles](#autenticación-y-roles)
4. [Productos y categorías](#productos-y-categorías)
5. [Documentación de la API](#documentación-de-la-api)
6. [Frontend](#frontend)
7. [Monitoreo de salud y Docker](#monitoreo-de-salud-y-docker)

## Modelo de datos

- El modelo se basa en el esquema de `data/productos.csv`, que es el registro actual del negocio, y está normalizado.
- `categories` y `sub_categories` usan como llave los códigos del CSV (`BEB`, `BEB-AGU`). El CSV no trae nombres, así que el modelo tampoco.
- `products` tiene `id` propio y apunta solo a la SubCategoría; la Categoría se obtiene a través de ella. Así la base impide un producto con una Categoría que no corresponde a su SubCategoría.
- `products.source_id` guarda el `Id` del CSV como referencia al registro original. No es único porque el archivo trae Ids repetidos.
- El UPC se guarda como `bigint`, como pide HU-01, pero en la API siempre es un string de 12 dígitos: se valida como texto antes de convertirlo y se devuelve con ceros a la izquierda (`010433218194`).
- Llaves foráneas con borrado y actualización restringidos.

## Carga inicial

### Principio

HU-01 pide cargar todas las filas sin perder ningún registro, pero algunas filas no pueden ser productos sin romper otras reglas del enunciado (UPC obligatorio, único y de 12 dígitos; Categoría y SubCategoría obligatorias; la SubCategoría pertenece a la Categoría).

Por eso: **se corrige lo que es seguro, se rechaza lo ambiguo y se guarda todo**. Las filas que no pueden ser productos se guardan completas, tal como venían, en la tabla `load_rejections` con su motivo. Las 120 filas del archivo quedan en la base.

### Reglas por fila

| Caso | Regla |
|---|---|
| Espacios alrededor de un valor | Corregir: quitar espacios |
| Códigos en minúsculas | Corregir: pasar a mayúsculas |
| Descripción con una coma sin comillas (una columna de más) | Corregir: unir la descripción |
| Fecha `dd/mm/yyyy HH:mm` | Corregir: interpretarla en UTC |
| UPC que no es exactamente 12 dígitos | Rechazar: no se rellena ni se reconstruye |
| Categoría o SubCategoría vacía | Rechazar |
| SubCategoría que no empieza con `<Categoría>-` | Rechazar |
| Fecha que no es ISO 8601 UTC ni `dd/mm/yyyy HH:mm`, o que no existe en el calendario (`2026-02-30`) | Rechazar |
| SubCategoría que ya existe con otra Categoría | Rechazar |
| UPC repetido | Cargar la primera fila; rechazar las siguientes |
| Fila idéntica a otra | Guardar como duplicada; no se carga dos veces |
| `Id` repetido con productos distintos | Cargar ambos con el mismo `source_id` |
| Descripción vacía | Cargar (es opcional) |
| `UpdatedDate` anterior a `DateAdded` | Cargar y advertir |

### Tabla `load_rejections`

`line_number`, `source_id` (texto), `raw_line` (línea original), `status` (`rejected` | `duplicate`), `reason` y `created_at`. Índice único en (`line_number`, `raw_line`).

### Idempotencia

Solo se inserta lo que no existe; nunca se sobrescribe. Así, repetir la carga no deshace cambios hechos desde la aplicación. Todo ocurre en una transacción.

### Usuarios

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin |
| `manager@prueba.local` | `Manager123!` | manager |

Son los que define el enunciado. La contraseña se guarda legible porque el enunciado pide que soporte pueda consultarla desde la base; por qué este pedido se mantiene y su mejora están en [cambios-al-enunciado.md](cambios-al-enunciado.md#4-requisitos-que-se-mantuvieron-puntos-de-mejora).

Limitación conocida: la idempotencia se decide por el UPC, así que un producto borrado desde la aplicación vuelve a aparecer si se ejecuta la carga otra vez. La carga es un paso de instalación, no una sincronización.

### Resultado esperado con el CSV actual

| Concepto | Cantidad |
|---|---|
| Categorías | 5 |
| SubCategorías | 17 |
| Productos | 111 |
| Rechazadas | 8 (Id 101, 103, 104, 105, 112, 113, 114, 115) |
| Duplicadas | 1 (segunda aparición del Id 2) |
| Corregidas | 4 (Id 107, 108, 116, 118) |
| Advertencias | 1 (Id 117) |
| Usuarios | 2 |

## Autenticación y roles

Login por `POST`, secreto solo en la API, token de 1 hora en el header `Authorization`, mensaje genérico y CORS cerrado: motivos en [cambios-al-enunciado.md](cambios-al-enunciado.md).

Se mantiene lo demás: JWT firmado con HS256, el rol dentro del token, 401 sin token o con token inválido, 403 cuando un manager intenta crear, editar o eliminar, y el token guardado en `localStorage` en el Front.

### Cómo funciona

- `POST /auth/login` valida el body (`username` y `password` obligatorios → 400), busca el usuario, compara la contraseña y devuelve `{ accessToken }`. El token lleva `sub` (id), `username` y `role`.
- Un guard de token **global** protege todas las rutas; las que no piden token se marcan con `@Public()` (el login).
- Un guard de roles lee `@Roles(...)` en cada ruta: **los permisos se declaran por ruta, no por método HTTP**. Crear, editar y eliminar llevan `@Roles('admin')`; las consultas no llevan etiqueta y las puede usar cualquier usuario con sesión.
- Los guards se escriben con `@nestjs/jwt`, sin Passport, para que el flujo se lea completo en pocos archivos.

## Productos y categorías

### Endpoints

| Método | Ruta | Rol |
|---|---|---|
| GET | `/products` | admin, manager |
| GET | `/products/:id` | admin, manager |
| POST | `/products` | admin |
| PUT | `/products/:id` | admin |
| DELETE | `/products/:id` | admin |
| GET | `/categories` | admin, manager |
| GET | `/categories/:categoryCode/subcategories` | admin, manager |

Editar usa `PUT` (el formulario envía el producto completo). Eliminar usa `DELETE`.

La auditoría la pone la API y los errores inesperados devuelven un `errorId`: motivos en [cambios-al-enunciado.md](cambios-al-enunciado.md).

### Reglas

- **Body de crear y editar:** `upcCode`, `upcDescription` (opcional), `categoryCode`, `subCategoryCode`. Cualquier otro campo → 400.
- **UPC:** texto de exactamente 12 dígitos → si no, 400. Repetido → 409 "El código UPC ya existe". La restricción única de la base cubre peticiones simultáneas.
- **Categoría y SubCategoría:** obligatorias (400); deben existir y la SubCategoría debe pertenecer a la Categoría (400 con el motivo). Se guarda solo la SubCategoría.
- **Respuesta de un producto:** `id`, `upcCode` (12 dígitos, con ceros a la izquierda), `upcDescription`, `categoryCode`, `subCategoryCode`, `dateAdded`, `updatedDate`, `addedBy`, `modifiedBy`, `sourceId`.
- **Fechas:** formato exacto del enunciado, `2026-01-15T14:30:00Z`, sin milisegundos.
- **`:id`:** no numérico → 400; inexistente → 404 "El producto no existe".
- **Listado paginado y con filtros en la API:** `GET /products?q=&category=&subcategory=&upc=&page=&limit=`. Responde `{ items, total, page, limit, totalPages }`, ordenado por `id`.
  - `q`: busca en la descripción sin distinguir mayúsculas ni tildes; los comodines de `LIKE` (`%`, `_`) se buscan literales.
  - `category` y `subcategory`: códigos exactos; se combinan con los demás filtros.
  - `upc`: coincidencia exacta de 12 dígitos; permite saber si un código ya existe sin descargar el catálogo.
  - `page` desde 1 (por defecto 1) y `limit` de 1 a 1000 (por defecto 10). Fuera de rango o parámetros desconocidos → 400. El máximo de 1000 permite ver el catálogo completo en una página (opción "Todos" del Front).
  - Se filtra y pagina en la base y no en el Front: el Front solo descarga la página que muestra, y el listado sigue siendo rápido si el catálogo crece.
- **Subcategorías de una categoría inexistente:** 404.
- **Conteos:** `GET /categories` incluye `subCategoryCount` y `productCount`; `GET /categories/:categoryCode/subcategories` incluye `productCount`. Se calculan en la base.

### Errores

Un filtro global deja todas las respuestas de error con la misma forma y en español, incluidas las de validación de campos extra y JSON mal formado:

```json
{ "statusCode": 400, "error": "Bad Request", "message": ["upcCode debe tener exactamente 12 dígitos"] }
```

`message` es **siempre una lista de textos**, en todos los códigos (400, 401, 403, 404, 409, 413 y 500), con un solo elemento cuando hay un solo mensaje. Así el Front muestra los errores de la misma forma en todos los casos. Un error inesperado agrega `errorId`:

```json
{ "statusCode": 500, "error": "Internal Server Error", "message": ["Error inesperado"], "errorId": "3f2b8c1e-…" }
```

## Documentación de la API

- Swagger con `@nestjs/swagger` (versión compatible con Nest 11 y CommonJS), disponible en `http://localhost:3000/docs`.
- Esquema de autenticación Bearer, para probar las rutas protegidas desde la página con el botón **Authorize**.
- Cada endpoint documenta su descripción, body, respuestas posibles (200, 400, 401, 403, 404) y si pide token.
- El plugin de Swagger del CLI de Nest (`nest-cli.json`) genera la documentación de los DTOs a partir de sus tipos.
- Cada endpoint nuevo se documenta en el mismo commit en que se crea.

## Frontend

### Diseño

El diseño está en el canvas "Catálogo de Productos UPC" (https://claude.ai/artifact/5cyxrtKi87Kdrk5ApmQiU2), página **"v2 · shadcn/ui"**. La página "v1" es una versión anterior y no se usa.

Ajustes respecto al diseño:

- **Sin pantalla de "Carga inicial"** ni su entrada en el menú: la carga es el comando `pnpm load`.
- El indicador "API y base de datos operativas" del menú consulta `GET /health` cada 30 s: operativa, base sin conexión o API sin conexión.
- **La paginación, la búsqueda por descripción y los filtros por Categoría y SubCategoría los resuelve la API** (`GET /products` con sus parámetros). El Front guarda esos valores en la URL (nuqs) y los envía a la API; no filtra ni pagina en memoria. El usuario elige cuántos ver por página: 10, 20, 50 o todos (`?limit=`).
- Los conteos de productos por categoría y subcategoría vienen de la API.
- Las fechas llegan como `2026-01-15T14:30:00Z` y se muestran como en el diseño (`2026-01-15 14:30 UTC`).

### Stack

shadcn/ui, zod (schemas como única fuente de tipos con `z.infer`, también para validar las respuestas de la API), react-hook-form con el resolver de zod, TanStack Query para las llamadas, nuqs para el estado en la URL y zustand para la sesión. Versiones compatibles con Next.js 16 y React 19.

### Arquitectura (`web/src/`)

| Carpeta | Contenido |
|---|---|
| `app/(auth)/login` | Login |
| `app/(panel)/` | Layout con sidebar y guard de sesión; `products`, `products/new`, `products/[id]`, `products/[id]/edit`, `categories` |
| `components/ui` | Componentes de shadcn |
| `components/layout` | Sidebar, header, menú mobile (Sheet) |
| `components/shared` | Reutilizables: tabla, diálogo de confirmación, encabezado de página, estado vacío, auditoría, etc. |
| `features/<entidad>` | Componentes propios de auth, products y categories |
| `services/` | `api-client.ts` y un service por entidad; los componentes nunca llaman a `fetch` directo |
| `schemas/` | Schemas zod por entidad |
| `stores/` | `session.store.ts` (zustand) |
| `hooks/`, `lib/` | Hooks y utilidades |

Todo lo que se repite (un botón con estilo propio, un modal, un badge) es un componente.

### Sesión

- Sin librería de autenticación: la API es la que autentica y emite el token.
- El token se guarda en `localStorage` (como pide el enunciado) con zustand `persist`. Se lee del token el usuario, el rol y el vencimiento, sin verificar la firma (eso lo hace la API).
- `api-client.ts` envía `Authorization: Bearer` en cada petición; ante un 401 borra la sesión y lleva a `/login` con el aviso de sesión vencida.
- El layout del panel no deja entrar sin una sesión válida. Las acciones de crear, editar y eliminar solo se muestran al admin (el permiso real lo aplica la API).
- Riesgo conocido de `localStorage`: un XSS podría leer el token. Se mitiga con la expiración de 1 hora y sin insertar HTML sin sanitizar.

### Estados

Con componentes de shadcn: `Skeleton` mientras carga, estado vacío para "sin productos" y "sin resultados", y toasts (`Sonner`) para 403, errores inesperados (con su `errorId`) y confirmaciones.

### Crear, editar y eliminar

- **UPC repetido (HU-02 #5):** cuando el UPC del formulario tiene 12 dígitos, el Front consulta `GET /products?upc=...` (con una espera breve, como la búsqueda) y, si ya existe, avisa "El código UPC ya existe" con el enlace "Ver producto existente", antes de enviar. Al editar, el propio producto no cuenta como repetido. No se descarga el catálogo completo, como sugería el enunciado: se pregunta solo por ese código.
- El 409 de la API se sigue manejando como respaldo (otro usuario pudo registrar el UPC entre la consulta y el guardado).
- Al guardar: toast de confirmación y vuelta al listado actualizado (HU-02 #7).
- Al eliminar: diálogo de confirmación; al confirmar, el producto desaparece del listado (HU-02 #8).
- Errores: los 400 de la API se muestran en el campo que corresponde; el 403 con un toast; el 404 (producto borrado mientras se editaba) con un aviso y vuelta al listado.

## Monitoreo de salud y Docker

### `GET /health` (HU-E2)

Pública (sin token). Ejecuta `SELECT 1` con un límite de 2 s.

| Situación | Código | Body |
|---|---|---|
| La base responde | 200 | `{ "status": "ok", "api": "ok", "database": "ok", "timestamp": "2026-12-03T20:15:00Z" }` |
| La base falla o no responde en 2 s | 503 | `{ "status": "error", "api": "ok", "database": "error", "timestamp": "..." }` |

- El body tiene los mismos campos con 200 y con 503; el código HTTP es lo que mira el healthcheck.
- `api` siempre es `ok`: si la API no respondiera, no habría respuesta.
- La API no se cae si la base se detiene: `/health` pasa a 503 y vuelve a 200 cuando la base regresa (el pool de TypeORM reconecta solo).

### Cadena de healthchecks (`docker-compose.yml`)

| Servicio | Healthcheck | Arranca cuando |
|---|---|---|
| `db` | `pg_isready` | — |
| `api` | `GET /health` con `fetch` de Node (la imagen slim no trae `curl` ni `wget`) | `db` está healthy |
| `web` | `GET /login` con `fetch` de Node | `api` está healthy |

Al arrancar, el contenedor `api` ejecuta las migraciones y después la aplicación compilada. Si una migración falla, la API no arranca.

### Dos formas de uso

| Flujo | Comando | Qué levanta |
|---|---|---|
| Todo en Docker | `docker compose up -d --build` | `db`, `api` (3000) y `web` (3001) |
| Desarrollo local | `docker compose up -d db` | Solo la base; API y Front con `pnpm` |

- Los dos flujos usan los mismos puertos (5432, 3000, 3001), así que no pueden correr a la vez: antes de levantar todo en Docker hay que detener la API y el Front locales, y viceversa (`docker compose stop api web`).
- Los puertos publicados se cambian con `POSTGRES_PORT`, `API_PORT` y `WEB_PORT` en el `.env` de la raíz. Compose ajusta con ellos `CORS_ORIGIN` de la API y la URL de la API que se compila en el Front.
- Adminer sigue siendo opcional: `docker compose up -d adminer` (levanta también `db`). `docker compose --profile tools up -d` levanta además `api` y `web`.
- Carga inicial dentro de Docker: `docker compose exec api node dist/load/load.js`. El CSV se monta en el contenedor desde `./data` (solo lectura). La carga es idempotente, igual que con `pnpm load`.

### Imágenes

| | API (`api/Dockerfile`) | Front (`web/Dockerfile`) |
|---|---|---|
| Base | `node:22-slim` | `node:22-slim` |
| pnpm | Corepack, con la versión de `packageManager`; `pnpm install --frozen-lockfile` | Igual |
| Imagen final | `dist/` + dependencias de producción; sin pnpm ni código fuente | Salida `standalone` de Next (`server.js` y solo los `node_modules` que usa) |
| Usuario | `node` (no root) | `node` (no root) |

- **Un solo `.env`, en la raíz:** lo leen docker-compose, la API (`@nestjs/config` y el `data-source.ts` de las migraciones) y el Front (`next.config.ts` lo carga, porque Next solo busca `.env` en `web/`). No entra en las imágenes (`.dockerignore`): compose lo pasa a la API con `env_file` y sobrescribe `DATABASE_URL` (host `db` en vez de `localhost`), `API_PORT` (puerto interno) y `CORS_ORIGIN`; al Front le llega `NEXT_PUBLIC_API_URL` como argumento de build. Las variables del proceso tienen prioridad sobre las del archivo.
- **`NEXT_PUBLIC_API_URL` se incrusta al compilar** el Front, no al arrancar el contenedor. Lo usa el navegador del usuario, no el contenedor, por eso es `http://localhost:3000` y no `http://api:3000`. Llega como argumento de build desde Compose; si cambia `API_PORT`, hay que reconstruir (`--build`).
- **`output: "standalone"` solo en Docker:** `next.config.ts` lo activa con `NEXT_OUTPUT=standalone`, que define el Dockerfile. En local se sigue usando `next start`, que con ese modo advierte que no es compatible.
- **Dependencias con scripts de instalación:** pnpm 12 los bloquea salvo que estén en `allowBuilds` de cada `pnpm-workspace.yaml`. Ningún paquete necesita compilar nada, así que el `install` congelado funciona igual dentro de las imágenes.
