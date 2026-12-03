# Decisiones técnicas

Decisiones de diseño tomadas durante la implementación. El README resume las más importantes en "Supuestos y decisiones".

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

Son los que define el enunciado. La contraseña se guarda legible porque el enunciado pide que soporte pueda consultarla desde la base.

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
