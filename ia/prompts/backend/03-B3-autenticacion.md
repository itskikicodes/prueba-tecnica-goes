# Sesión backend · B3 · Autenticación y roles

Las decisiones de seguridad quedaron en `docs/decisiones-tecnicas.md` (sección "Autenticación y roles"); el prompt apunta a ellas.

## Prompt

> Fase B3: autenticación y roles (HU-03 y HU-04). Crea `feature/b3-auth` desde `develop` actualizado.
>
> Sigue `docs/decisiones-tecnicas.md`, sección "Autenticación y roles". Ahí está lo que cambié del enunciado por seguridad (login por POST, mensaje genérico, secreto solo en la API, token de 1 hora, CORS cerrado). Incluye la sección en tu primer commit.
>
> Lo clave:
> - `POST /auth/login` con DTO validado, devuelve `{ accessToken }` (HS256, con id, username y rol).
> - Guard de token global con `@Public()` para el login, y guard de roles con `@Roles()` por ruta, sin Passport.
> - `JWT_SECRET`, `JWT_EXPIRES_IN` y `CORS_ORIGIN` en `api/.env`.
> - Una ruta de prueba protegida solo para admin, para comprobar 401 y 403 (la quitaremos en B4).
> - Pruebas Jest del login y de los dos guards.
>
> Antes de programar, muéstrame tu plan. Commits pequeños, sin push.

## Revisión del plan

La sesión mostró su plan antes de programar. Aprobado, incluidas estas decisiones propias:

| Decisión de la sesión | Por qué la acepté |
|---|---|
| `@nestjs/jwt` 11 en vez de 12 | La 12 solo funciona como ESM; mismo caso que en B1 |
| Verificar el token solo con `HS256` | Bloquea tokens con `alg: none` u otro algoritmo |
| Validar el contenido del token (`sub`, `username`, `role`) | No confiar en el payload solo porque la firma es válida |
| Comparar contraseñas en tiempo constante, también cuando el usuario no existe | El tiempo de respuesta no revela qué usuarios existen; complementa el mensaje genérico |
| `ValidationPipe` global con `whitelist` y `forbidNonWhitelisted` | Rechaza campos que no están en el DTO |
| `GET /` pública | Comprobar que la API está viva; se reemplazará por `/health` (HU-E2) |
| Ruta temporal `GET /auth/admin-probe` en su propio archivo | Probar 401 y 403 antes de B4 y borrarla de una vez |

Nota para el README: el `JWT_SECRET` de `api/.env` es solo para la prueba (el archivo se versiona porque lo pide el enunciado); en producción vendría de un gestor de secretos.


**Respuesta enviada a la sesión:**

> Plan aprobado. Deja `GET /` como pública; más adelante la reemplazaremos por `/health`.
>
> Me gustan los detalles de seguridad (solo HS256, validar el payload y la comparación en tiempo constante), mantenlos. Cuando termines, pásame el resultado de las pruebas con curl, incluido el de CORS.

## Agregado durante la fase: Swagger

> Una cosa más para esta fase: quiero documentar la API con Swagger. Sigue la sección "Documentación de la API" de `docs/decisiones-tecnicas.md` (ya la agregué; inclúyela en tu primer commit con el resto del documento). Documenta el login y la ruta temporal, con el esquema Bearer para probarlas desde `/docs`. Va como un commit aparte dentro de esta rama.

## Resultado

- 10 commits; `build`, `lint`, 107 pruebas unitarias y e2e pasan.
- Pruebas manuales con curl contra la base real: login 200 con ambos usuarios (token HS256 con `exp - iat = 3600`), 401 idéntico para usuario inexistente y contraseña incorrecta, 400 por campo faltante, tipo incorrecto, largo excedido o campo extra (`role`), 404 para el login por GET. Ruta temporal: 401 sin token, con token inválido o `alg: none`; 403 con manager; 200 con admin.
- **Las pruebas manuales encontraron dos errores que las unitarias no detectaron**, corregidos en commits aparte:
  - CORS respondía `Access-Control-Allow-Origin: http://localhost:3001` también a orígenes no permitidos.
  - Con el body vacío, la validación devolvía 6 mensajes en lugar de uno por campo.
- La sesión corrigió además una afirmación suya incorrecta sobre los encabezados CORS del origen no permitido.
- Swagger en `/docs`: el login y `GET /` sin seguridad; la ruta temporal con Bearer y respuestas 200, 401 y 403.

**Decisiones propias de la sesión, aceptadas:** `@nestjs/swagger` 11 (la 12 es ESM); bloquear el script de instalación de `@scarf/scarf` (solo envía estadísticas); `@CurrentUser()` para leer el usuario del token; la API no arranca si `JWT_SECRET` tiene menos de 32 caracteres o `JWT_EXPIRES_IN` es inválido.

**Pendiente para B4:** el mensaje de campo extra sale en inglés (`property role should not exist`), generado por class-validator.
