# Catálogo de Productos UPC

Aplicación full-stack para administrar un catálogo de productos identificados por código UPC: carga inicial desde CSV, API con autenticación por roles y un panel web para consultar y administrar productos.

| Parte | Tecnología | Puerto |
|---|---|---|
| Base de datos | PostgreSQL 16 (Docker) | 5432 |
| API | NestJS 11 + TypeORM | 3000 |
| Front | Next.js 16 + shadcn/ui | 3001 |

> **Antes de probar la API:** algunos contratos del enunciado se cambiaron por REST y seguridad. El login es `POST /auth/login` con las credenciales en el body, eliminar es `DELETE /products/:id`, el token va siempre en el header `Authorization: Bearer` y `GET /products` responde paginado. Todos los endpoints se prueban desde Swagger (http://localhost:3000/docs); el motivo de cada cambio está en [Supuestos y decisiones](#supuestos-y-decisiones).

## Requisitos

| Para | Necesitas |
|---|---|
| Levantar todo con Docker | **Docker** con Compose v2 |
| Desarrollo local | Docker (solo para la base), **Node.js 22** (`.nvmrc`) y **pnpm 12** (`corepack enable` usa la versión fijada en cada `package.json`) |

## Levantar el proyecto

### Paso 1 · Colocar las variables de entorno

Todo el proyecto usa un solo archivo `.env`, en la raíz: lo leen docker-compose, la API y el Front. Ya viene en el repositorio; si falta, créalo con este contenido:

```env
# --- Base de datos ---
POSTGRES_DB=productos_upc
POSTGRES_USER=prueba
POSTGRES_PASSWORD=prueba123
POSTGRES_PORT=5432

# --- API ---
API_PORT=3000
DATABASE_URL=postgresql://prueba:prueba123@localhost:5432/productos_upc
JWT_SECRET=hgLK4m0b3xcw2haImLid_oLa2oozD5lYa5tLv_Vpu3J5L42G23dZXY4JNzyKwFavJnzY7wsMnTkDcV35jyzYjQ
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:3001

# --- Front ---
WEB_PORT=3001
NEXT_PUBLIC_API_URL=http://localhost:3000
```

> **Importante:** este archivo se incluye en el repositorio solo porque lo pide la prueba. En un entorno real el `.env` no se comparte ni se sube al repositorio: los secretos (como `JWT_SECRET` y las contraseñas) se configuran en cada servidor o en un gestor de secretos.

### Paso 2 · Levantar los servicios

#### Opción A · Todo con Docker

```bash
docker compose up -d --build                      # base → API (aplica migraciones) → Front
docker compose exec api node dist/load/load.js    # carga inicial del CSV
```

| Servicio | URL |
|---|---|
| Front | http://localhost:3001 |
| API | http://localhost:3000 |
| Swagger | http://localhost:3000/docs |
| Estado | http://localhost:3000/health |

Cada servicio espera a que el anterior esté sano: la API arranca cuando la base responde, y el Front cuando `GET /health` de la API responde. Para detener todo: `docker compose down` (con `-v` también borra los datos).

#### Opción B · Desarrollo local

```bash
docker compose up -d db          # solo la base de datos

cd api
pnpm install
pnpm migration:run               # crea las tablas
pnpm load                        # carga inicial del CSV
pnpm start:dev                   # http://localhost:3000

cd web                           # en otra terminal
pnpm install
pnpm dev                         # http://localhost:3001
```

Las dos opciones usan los puertos 3000 y 3001: no se pueden correr al mismo tiempo.

Opcional: `docker compose up -d adminer` abre un cliente web de la base en http://localhost:8080.

## Carga inicial

| Opción | Comando |
|---|---|
| Docker | `docker compose exec api node dist/load/load.js` |
| Local | `cd api && pnpm load` |

Lee `data/productos.csv` y crea categorías, subcategorías, productos y los dos usuarios de prueba. Al terminar muestra un resumen.

- Se puede ejecutar varias veces: solo inserta lo que no existe.
- Ninguna fila se pierde: las filas que no cumplen las reglas de negocio (UPC inválido o repetido, campos obligatorios vacíos, subcategoría de otra categoría, fecha inexistente) se guardan completas en la tabla `load_rejections` con su motivo.

Resultado con el CSV entregado: **111 productos + 9 filas en revisión = 120 filas**.

Para empezar de cero en local: `pnpm migration:revert` (dos veces), `pnpm migration:run` y `pnpm load`. En Docker: `docker compose down -v` y volver a levantar.

## Credenciales de prueba

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin | Consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager | Solo consultar |

### Ejemplo de login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin@prueba.local","password":"Admin123!"}'
# → { "accessToken": "eyJhbGciOiJIUzI1NiIs..." }

curl "http://localhost:3000/products?q=leche&page=1" \
  -H "Authorization: Bearer <accessToken>"
```

## Endpoints

| Método | Ruta | Rol |
|---|---|---|
| POST | `/auth/login` | Público |
| GET | `/health` | Público |
| GET | `/products?q=&category=&subcategory=&upc=&page=&limit=` | admin, manager |
| GET | `/products/:id` | admin, manager |
| POST | `/products` | admin |
| PUT | `/products/:id` | admin |
| DELETE | `/products/:id` | admin |
| GET | `/categories` | admin, manager |
| GET | `/categories/:categoryCode/subcategories` | admin, manager |

Sin token o con un token inválido: `401`. Un manager que intenta crear, editar o eliminar: `403`. El detalle de cada endpoint está en Swagger.

## Pruebas

```bash
cd api
pnpm test          # 236 pruebas unitarias y HTTP
pnpm test:e2e
```

Cubren los campos obligatorios, el UPC único, el login y los permisos por rol, además de la carga del CSV, los filtros y el formato de errores.

## Estructura

```
api/      NestJS: auth, products, categories, users, load (carga), health, database (migraciones)
web/      Next.js: app (rutas), components, features, services, schemas, stores
data/     productos.csv
docs/     decisiones técnicas y cambios al enunciado
ia/       uso de inteligencia artificial
```

## Supuestos y decisiones

Todas las decisiones respecto al enunciado, con dónde lo pide y por qué, están en **[`docs/cambios-al-enunciado.md`](docs/cambios-al-enunciado.md)**, divididas en dos grupos:

- **[Cambios realizados](docs/cambios-al-enunciado.md#1-contrato-de-los-endpoints-rest):** requisitos que contradicen las buenas prácticas que el mismo enunciado pide (REST, seguridad y datos), y se cambiaron.
- **[Requisitos que se pueden mejorar](docs/cambios-al-enunciado.md#4-requisitos-que-se-mantuvieron-puntos-de-mejora):** se cumplieron tal cual porque son necesidades del negocio, con su punto de mejora documentado.

**Cambios realizados:**

| Tipo | Qué cambió |
|---|---|
| **Contrato REST** | Login por `POST` con las credenciales en el body · `DELETE /products/:id` en lugar de `GET .../delete` · token siempre en el header `Authorization` · listado paginado y con filtros |
| **Seguridad** | Secreto del JWT solo en la API · token de 1 hora · "Credenciales incorrectas" sin revelar qué falló · CORS solo para el Front · errores inesperados con `errorId` · auditoría asignada por la API |
| **Datos** | Las filas inválidas del CSV se guardan en `load_rejections` · el UPC repetido se detecta con `GET /products?upc=...` |

**Requisitos que se pueden mejorar:** contraseñas legibles desde la base (mejora: hash), token en `localStorage` (mejora: cookie `httpOnly`) y UPC guardado como número (mejora: texto; hoy se devuelve siempre con 12 dígitos).

**Otras decisiones:** se usa NestJS 11 porque NestJS 12 se distribuye como ESM y Jest no puede cargarlo en Node 22, la versión pedida. El diseño técnico completo está en [`docs/decisiones-tecnicas.md`](docs/decisiones-tecnicas.md).

## Extras

| Extra | Estado |
|---|---|
| HU-E1 · Pruebas automatizadas | ✅ `pnpm test` en `api/` |
| HU-E2 · Monitoreo de salud | ✅ `GET /health`, healthchecks en docker-compose e indicador en el menú del Front |
| HU-E3 · Selección dependiente Categoría → SubCategoría | ✅ En el formulario de producto |
