# Orquestación · Modelo de datos

## Prompts

> Alto, es que para el modelo de datos dice que las llaves y todo eso lo decide el candidato, y no hemos hablado de cómo vamos a estructurar la base.

> Hay que considerar los datos de entrada. Sería bueno basarnos en el esquema existente, es decir, ver cómo vienen los datos en el CSV para adaptar el modelo, porque el contexto menciona que es un registro que se lleva en ese formato y se desea una página de administración. Así que me parece que respete esos códigos. El producto solo va a guardar la subcategoría; si no, sería redundancia: hay que pensarlo como una base de datos normalizada.

*(Fragmentos del texto original, con la ortografía corregida.)*

## Qué propuso la IA

Revisó el CSV columna por columna y encontró, además de UPC inválidos y campos vacíos:

| Hallazgo | Ejemplo |
|---|---|
| UPC con cero inicial | `010433218194` (Id 102) |
| UPC de 11 dígitos igual al anterior sin el cero | `10433218194` (Id 103) |
| `Id` repetido con productos distintos | Id 50 |
| Mismo UPC con dos descripciones | Id 9 e Id 101 |
| SubCategoría bajo otra Categoría | `LAC-LEC` con `BEB` |

Propuso: códigos del CSV como llaves de Categoría y SubCategoría, producto con `id` propio que apunta solo a la SubCategoría, y guardar el `Id` original como `source_id` (no único, porque viene repetido).

## Qué decidí

- Acepté el diseño, que salió de mi pedido de basarlo en el CSV y normalizarlo.
- **UPC como número:** la IA recomendaba texto para no perder el cero inicial. Seguí la nota de HU-01 (campo numérico): `bigint`, validado como texto de 12 dígitos antes de convertirlo y devuelto con ceros a la izquierda.
