# Cambios respecto al enunciado

El enunciado pide una solución **con buenas prácticas** (sección 1) y evalúa la calidad del código, las validaciones y el manejo de errores (sección 11). Algunos requisitos puntuales contradicen esos mismos principios. En esos casos se priorizaron los principios de REST y de seguridad, y cada cambio se justifica aquí.

Criterio general:

- **Se cambió** lo que contradice REST o expone un riesgo de seguridad.
- **Se mantuvo** lo que es una decisión del negocio, aunque no sea lo ideal; queda anotado como punto de mejora.

## 1. Contrato de los endpoints (REST)

| Enunciado | Dónde lo pide | Se implementó | Por qué |
|---|---|---|---|
| `GET /auth/login?username=&password=` | §7, §9, HU-03 #1 | `POST /auth/login` con `{ username, password }` en el body | Las credenciales en la URL quedan en logs del servidor, historial del navegador y proxies. Un login crea una sesión: es un `POST` |
| `GET /products/:id/delete` | §9 | `DELETE /products/:id` | `GET` debe ser seguro (no modifica datos). Un navegador o un precargador de enlaces podría eliminar productos sin querer |
| Token en el body al crear, editar y eliminar | §7, §9, HU-02 #9 | Siempre en el header `Authorization: Bearer` | Una sola forma de autenticar en todos los endpoints; un `DELETE` no lleva body; las credenciales no se mezclan con los datos |
| `GET /products` lista todos los productos | §9, HU-02 #1 | Paginado, con búsqueda y filtros: `?q=&category=&subcategory=&upc=&page=&limit=` | El Front descarga solo la página que muestra y el listado sigue siendo rápido si el catálogo crece. Todos los productos siguen accesibles: página a página o con la opción "Todos" (`limit` hasta 1000) |

## 2. Seguridad

| Enunciado | Dónde lo pide | Se implementó | Por qué |
|---|---|---|---|
| El Front envía el `JWT_SECRET` (`X-Jwt-Secret`) y la API firma con el que recibe | §7, HU-03 #1 y #4 | El secreto lo conoce solo la API (`JWT_SECRET` en el `.env`; el Front no lo lee) | Quien conoce el secreto puede fabricar un token de admin. Si la API acepta cualquier secreto, la autenticación no protege nada |
| El token no expira | §7, HU-03 (DoD) | Expira en 1 hora | Un token robado dejaría de servir; una hora alcanza para una sesión de trabajo |
| El login indica si el usuario no existe o si la contraseña es incorrecta | HU-03 #2 | Siempre `401` "Credenciales incorrectas" | Distinguirlos permite averiguar qué usuarios existen |
| CORS para cualquier origen | HU-03 (notas) | Solo el origen del Front (`CORS_ORIGIN`) | Evita que cualquier sitio llame a la API desde el navegador del usuario |
| Un error inesperado devuelve el mensaje técnico completo | HU-02 #10 | `500` con un mensaje genérico y un `errorId`; el detalle completo queda en el log con ese id | Los detalles internos (consultas, tablas, rutas) ayudan a un atacante. Soporte encuentra el error igual de rápido por su `errorId` |
| El formulario envía `DateAdded`, `AddedBy`, `UpdatedDate` y `ModifiedBy` | HU-02 #7 | Los asigna la API: usuario del token y hora del servidor en UTC | Si el cliente los envía, cualquiera puede registrar a otro usuario o fechas falsas |

## 3. Datos

| Enunciado | Dónde lo pide | Se implementó | Por qué |
|---|---|---|---|
| Cargar todas las filas del CSV tal como vienen | HU-01 #3 | Las filas válidas se cargan como productos; las que no cumplen las reglas se guardan completas en `load_rejections` con su motivo | El mismo enunciado exige UPC único y de 12 dígitos, campos obligatorios y que la SubCategoría pertenezca a la Categoría (§6). Ninguna fila se pierde: 111 productos y 9 en revisión |
| El Front descarga el listado completo para detectar un UPC repetido | HU-02 #5 | Consulta `GET /products?upc=...` antes de enviar; el `409` de la API queda como respaldo | Avisa igual de rápido sin descargar el catálogo |

## 4. Requisitos que se mantuvieron (puntos de mejora)

No contradicen ningún principio que el enunciado pida y responden a una necesidad del negocio, así que se cumplieron tal cual.

**¿Por qué la contraseña legible se mantiene, si los demás cambios son de seguridad?** Los cambios de las secciones 1 y 2 conservan todo lo que el enunciado pide y solo lo implementan de forma segura: el login sigue existiendo, el token sigue llevando el rol, los errores siguen identificándose. Guardar la contraseña con hash eliminaría una funcionalidad pedida explícitamente: que soporte la consulte cuando un usuario la olvida. Cambiarla es una decisión del negocio, no técnica; por eso se mantiene y queda como la mejora más importante.

| Requisito | Dónde lo pide | Por qué se mantuvo | Mejora posible |
|---|---|---|---|
| Contraseñas legibles desde la base | §7 | Soporte necesita consultarlas cuando un usuario las olvida | Guardarlas con hash (bcrypt) y ofrecer a soporte un comando para restablecerlas |
| Token guardado en `localStorage` | §7, HU-03 #4 | Lo pide para mantener la sesión entre recargas | Cookie `httpOnly`, que JavaScript no puede leer ante un XSS |
| UPC guardado como campo numérico | HU-01 (notas) | Lo pide para ahorrar espacio | Guardarlo como texto. Mientras tanto, se valida como texto de 12 dígitos y se devuelve con su cero inicial (`010433218194`) |
