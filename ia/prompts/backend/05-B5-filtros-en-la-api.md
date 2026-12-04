# Orquestación · B5 · Filtros y paginación en la API

## Prompt

> No importa, vamos a preparar el backend para eso, no vamos a estar haciendo malas prácticas. Hazlo desde acá ahorita tú.

*(Respuesta a la propuesta de la IA de filtrar y paginar en el Front porque la API devolvía los 111 productos.)*

## Qué propuso la IA

Había defendido filtrar en el Front (volumen pequeño y HU-02 hablaba del listado completo). Al decidir moverlo a la API, lo implementó desde esta sesión en `feature/b5-filtros-paginacion`, en un *git worktree* aparte para no interferir con la sesión de frontend:

- `GET /products?q=&category=&subcategory=&upc=&page=&limit=` → `{ items, total, page, limit, totalPages }`.
- Búsqueda sin distinguir mayúsculas ni tildes, con los comodines de `LIKE` escapados.
- `upc` exacto, para que el Front revise si un código ya existe sin descargar el catálogo (HU-02 #5).
- Conteos de subcategorías y productos en `GET /categories`.

Verificación contra la base real: 111 productos en 12 páginas, `q=AZUCAR` encuentra "Azúcar", `q=%` no devuelve todo y los conteos suman 111.

## Qué decidí

- Revertí la decisión de filtrar en el Front.
- Pedí ordenar Swagger: el login primero y el listado con filtros en su propia sección.
