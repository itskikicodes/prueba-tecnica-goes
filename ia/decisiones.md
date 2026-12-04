# Decisiones

Qué propuso la IA (o pedía el enunciado), qué decidí y por qué. Solo las decisiones que cambiaron el resultado; el resumen está en [README.md](README.md).

## Datos y carga inicial

| Propuesta | Decisión | Motivo |
|---|---|---|
| Diseñar el modelo sin partir de los datos | **Modificada por mí** | Pedí basarlo en el esquema del CSV (el registro actual del negocio) y normalizarlo: códigos del CSV como llaves, el producto apunta solo a la SubCategoría |
| UPC como `varchar(12)` para no perder el cero inicial | **Modificada** | Seguí HU-01 (campo numérico): `bigint`, validado como texto de 12 dígitos y devuelto con ceros a la izquierda |
| Descartar el `Id` del CSV | **Modificada** | Se guarda como `source_id` para rastrear cada producto contra el archivo; no es único porque viene repetido |
| Rechazar las filas inválidas y solo reportarlas | **Modificada por mí** | HU-01 pide no perder ningún registro: se guardan completas en `load_rejections` |
| Contraseñas con hash y un comando para restablecerlas | **Descartada** | Cumplí el enunciado: soporte debe poder consultarlas desde la base |
| Carga inicial con un botón en el Front (estaba en mi diseño) | **Descartada** | Es un comando; un botón requeriría un endpoint público que reescribe la base |

## Seguridad

| El enunciado pide | Decisión | Motivo |
|---|---|---|
| Credenciales en la URL del login | **Descartada por mí** | Quedan en logs e historial: login por `POST` |
| Decir si el usuario no existe o la contraseña está mal | **Descartada por mí** | Revela qué usuarios existen: "Credenciales incorrectas" |
| El Front envía el secreto del JWT | **Descartada por mí** | Quien tiene el secreto fabrica tokens de admin: vive solo en la API |
| Token sin expiración | **Descartada por mí** | Expira en 1 hora |
| Token en el body al crear, editar y eliminar | **Descartada por mí** | Siempre en el header `Authorization` |
| Eliminar con un `GET` | **Descartada por mí** | Un `GET` no debe modificar datos: `DELETE /products/:id` |
| CORS abierto | **Descartada por mí** | Solo el origen del Front |
| El formulario envía la auditoría | **Descartada por mí** | La pone la API: el cliente no puede falsearla |
| Errores con el detalle técnico completo | **Descartada por mí** | Mensaje genérico con `errorId`; el detalle queda en el log |
| Permisos por método HTTP | **Descartada** | Permisos declarados por ruta con `@Roles()` |
| Token en `localStorage` o en cookie `httpOnly` | **`localStorage`** | Lo pide el enunciado; el riesgo de XSS se mitiga con la expiración |

## API

| Propuesta | Decisión | Motivo |
|---|---|---|
| Filtrar y paginar en el Front | **Revertida por mí** | Lo consideré mala práctica: la API pagina y filtra |
| Descargar el catálogo para detectar un UPC repetido (HU-02 #5) | **Modificada** | El Front consulta `GET /products?upc=...` antes de enviar; el 409 queda de respaldo |
| El scaffold permitía `any` | **Modificada por mí** | Tipado estricto: `noImplicitAny` y ESLint sin `any` |

## Front

| Propuesta | Decisión | Motivo |
|---|---|---|
| Librería de autenticación (Auth.js) | **Descartada** | La API ya autentica; Auth.js agregaría otra sesión en cookies |
| Login simulado durante la fase de diseño | **Descartada por mí** | No quería credenciales en el código, ni temporales: login real desde el inicio |
| Construir pantallas ya conectadas a la API | **Modificada** | Primero mi diseño con datos de ejemplo y después la conexión |
| Paginación fija de 10 por página | **Modificada por mí** | Selector "Mostrar 10 / 20 / 50 / Todos"; la opción Todos muestra el catálogo completo, como pide HU-02 #1 |

## Entorno y forma de trabajar

| Propuesta | Decisión | Motivo |
|---|---|---|
| NestJS 12 (la última versión) | **Descartada** | Sus pruebas no corren con Jest en Node 22, que pide el enunciado: NestJS 11 |
| Configuración global de pnpm para evitar un error de instalación | **Descartada** | No protegía al evaluador: configuración versionada en el repo |
| Prompts de más de 100 líneas | **Descartada por mí** | Las reglas pasaron a `docs/decisiones-tecnicas.md` y los prompts quedaron cortos |
| Docker solo para la base de datos | **Modificada por mí** | HU-E2 pide usar `/health` como healthcheck en docker-compose: dockericé la API y el Front, y todo se levanta con un comando |
