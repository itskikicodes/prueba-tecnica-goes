# Catálogo de Productos UPC

Aplicación full-stack para administrar un catálogo de productos identificados por código UPC: carga inicial desde CSV, API con autenticación por roles y un panel web para consultar y administrar productos.

| Parte | Tecnología | Puerto |
|---|---|---|
| Base de datos | PostgreSQL 16 (Docker) | 5432 |
| API | NestJS 11 + TypeORM | 3000 |
| Front | Next.js 16 + shadcn/ui | 3001 |

## Requisitos

- **Node.js 22** (`.nvmrc`)
- **pnpm 12**: con Corepack (`corepack enable`) se usa la versión fijada en cada `package.json`
- **Docker** con Compose v2

## Levantar el proyecto

Los archivos `.env` ya vienen en el repositorio; no hay que configurar nada.

**1. Base de datos**

```bash
docker compose up -d
docker compose ps          # el servicio db debe aparecer como (healthy)
```

**2. API**

```bash
cd api
pnpm install
pnpm migration:run         # crea las tablas
pnpm load                  # carga inicial desde data/productos.csv
pnpm start:dev             # http://localhost:3000
```

**3. Front** (en otra terminal)

```bash
cd web
pnpm install
pnpm dev                   # http://localhost:3001
```

Documentación de la API (Swagger): **http://localhost:3000/docs**

## Carga inicial

```bash
cd api
pnpm load
```

Lee `data/productos.csv` y crea categorías, subcategorías, productos y los dos usuarios de prueba. Al terminar muestra un resumen.

- Se puede ejecutar varias veces: solo inserta lo que no existe.
- Ninguna fila se pierde: las filas que no cumplen las reglas de negocio (UPC inválido o repetido, campos obligatorios vacíos, subcategoría de otra categoría, fecha inexistente) se guardan completas en la tabla `load_rejections` con su motivo.

Resultado con el CSV entregado: **111 productos + 9 filas en revisión = 120 filas**.

Para empezar de cero: `pnpm migration:revert` (dos veces), `pnpm migration:run` y `pnpm load`.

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

## Variables de entorno

| Archivo | Variable | Uso |
|---|---|---|
| `.env` | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | Base de datos de Docker |
| `api/.env` | `PORT` | Puerto de la API |
| | `DATABASE_URL` | Conexión a PostgreSQL |
| | `JWT_SECRET`, `JWT_EXPIRES_IN` | Firma y duración del token (1 hora) |
| | `CORS_ORIGIN` | Origen permitido (el Front) |
| `web/.env` | `NEXT_PUBLIC_API_URL` | URL de la API |

Los `.env` se versionan porque lo pide la prueba. En producción, los secretos vendrían de un gestor de secretos.

## Endpoints

| Método | Ruta | Rol |
|---|---|---|
| POST | `/auth/login` | Público |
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
pnpm test          # 231 pruebas unitarias y HTTP
pnpm test:e2e
```

Cubren los campos obligatorios, el UPC único, el login y los permisos por rol, además de la carga del CSV, los filtros y el formato de errores.

## Estructura

```
api/      NestJS: auth, products, categories, users, load (carga), database (migraciones)
web/      Next.js: app (rutas), components, features, services, schemas, stores
data/     productos.csv
docs/     decisiones técnicas y cambios al enunciado
ia/       uso de inteligencia artificial
```

## Supuestos y decisiones

Algunos requisitos del enunciado contradicen las buenas prácticas que el mismo enunciado pide. Se cambiaron, y cada cambio se justifica en [`docs/cambios-al-enunciado.md`](docs/cambios-al-enunciado.md).

| Tipo | Qué cambió |
|---|---|
| **Contrato REST** | Login por `POST` con las credenciales en el body · `DELETE /products/:id` en lugar de `GET .../delete` · token siempre en el header `Authorization` · listado paginado y con filtros |
| **Seguridad** | Secreto del JWT solo en la API · token de 1 hora · "Credenciales incorrectas" sin revelar qué falló · CORS solo para el Front · errores inesperados con `errorId` · auditoría asignada por la API |
| **Datos** | Las filas inválidas del CSV se guardan en `load_rejections` · el UPC repetido se detecta con `GET /products?upc=...` |

**Se mantuvieron tal cual**, por ser necesidades del negocio, con su punto de mejora documentado: contraseñas legibles desde la base, token en `localStorage` y UPC guardado como número (se devuelve siempre con 12 dígitos).

**Otras decisiones:** se usa NestJS 11 porque NestJS 12 se distribuye como ESM y Jest no puede cargarlo en Node 22, la versión pedida. El diseño técnico completo está en [`docs/decisiones-tecnicas.md`](docs/decisiones-tecnicas.md).

## Extras

| Extra | Estado |
|---|---|
| HU-E1 · Pruebas automatizadas | ✅ `pnpm test` en `api/` |
| HU-E2 · Monitoreo de salud | Pendiente |
| HU-E3 · Selección dependiente Categoría → SubCategoría | ✅ En el formulario de producto |
