# Uso de IA

## Herramientas

| Herramienta | Modelo | Para qué |
|---|---|---|
| Claude Code (CLI) | Claude Opus 5.5 | Análisis del enunciado y de los datos, planificación, revisión e implementación |

También la usé como apoyo puntual para preparar el entorno local (Docker, versión de Node y gestor de paquetes).

## Cómo trabajé

Dividí el trabajo en tres sesiones de Claude Code:

| Sesión | Rol |
|---|---|
| Orquestación | Analizar el enunciado y el CSV, tomar decisiones, planear cada fase y escribir los prompts |
| Backend (`api/`) | Implementar las fases B1 a B4 |
| Frontend (`web/`) | Implementar las fases F1 a F3 |

En cada fase seguí el mismo ciclo:

1. Decidir las reglas y dejarlas en [`docs/decisiones-tecnicas.md`](../docs/decisiones-tecnicas.md).
2. Pasar a la sesión un prompt corto que apunta a ese documento.
3. Revisar su plan antes de que escriba código (y el SQL de cada migración antes de ejecutarla).
4. Verificar el resultado contra la base y la API reales, no solo con las pruebas.
5. Registrar qué acepté, qué cambié y qué descarté.

## Lo más importante que decidí

**Requisitos del enunciado que cambié por seguridad o buenas prácticas** (justificados en [`docs/cambios-al-enunciado.md`](../docs/cambios-al-enunciado.md)): login por `POST` y con mensaje genérico, secreto del JWT solo en la API, token de 1 hora, token siempre en el header, `DELETE` en lugar de un `GET` que elimina, CORS cerrado, auditoría puesta por la API y errores 500 con `errorId`.

**Propuestas de la IA que modifiqué o descarté:**

| Propuesta | Qué hice |
|---|---|
| Guardar el UPC como texto | Lo guardé como `bigint` (lo pide HU-01), validado como texto de 12 dígitos y devuelto con su cero inicial |
| Rechazar las filas inválidas del CSV y solo reportarlas | Se guardan completas en `load_rejections`: HU-01 pide no perder ningún registro |
| Configurar pnpm de forma global para evitar un error de instalación | Configuración versionada en el repo: la global no protegía al evaluador |
| Filtrar y paginar en el Front | Lo moví a la API: no descargar todo el catálogo |
| Login simulado en el Front durante la fase de diseño | Login real desde el inicio: no quería credenciales en el código, ni temporales |
| Prompts de más de 100 líneas | Las reglas pasaron al repo y los prompts quedaron cortos |
| Librería de autenticación en Next.js | Sin librería: la API ya autentica; zustand, cliente HTTP y un guard |

**Iniciativas propias:** Swagger, tipado estricto sin `any`, guardar el `Id` original del CSV (`source_id`) y basar el modelo en el esquema del CSV, normalizado.

Todas las decisiones relevantes, agrupadas por tema, están en [decisiones.md](decisiones.md).

## Errores de la IA que detecté

- **Versión de NestJS:** la instalación estándar generó NestJS 12, cuyas pruebas no corrían con Jest en Node 22. Cambié a NestJS 11 después de verificarlo.
- **Gestor de paquetes:** una indicación creaba el Front con npm en lugar de pnpm; lo noté por el `package-lock.json` y lo regeneré.
- **Resultados esperados de la carga:** el cálculo de la sesión de orquestación solo validaba el formato de las fechas. La sesión de backend encontró el `2026-02-30` del Id 115, que JavaScript habría convertido en silencio al 2 de marzo.
- **Contraseñas fuera de las especificaciones:** al resumir las reglas se omitieron las del enunciado y la sesión propuso otras; lo detecté al revisar su plan.
- **Errores que solo vieron las pruebas manuales:** CORS respondía a cualquier origen y la validación duplicaba mensajes; las pruebas unitarias pasaban.

## Contenido

| Archivo | Qué hay |
|---|---|
| [`decisiones.md`](decisiones.md) | Decisiones por tema: propuesta, decisión y motivo |
| [`prompts/backend/`](prompts/backend) | En orden: decisiones de criterio (modelo de datos, seguridad) y el prompt de cada fase B3, B4 y B5, con la revisión del plan, la respuesta enviada y el resultado |
| [`prompts/frontend/`](prompts/frontend) | Lo mismo para el Front: diseño y stack, y las fases F1 a F3 |
| [`planes/`](planes) | Plan de trabajo y módulos del Frontend (PDF), y el enlace a las especificaciones técnicas que siguieron las sesiones |
