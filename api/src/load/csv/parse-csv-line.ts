/**
 * Separa una línea CSV en campos (RFC 4180): admite campos entre comillas con
 * comas dentro y comillas escapadas como `""`. No recorta espacios: eso es una
 * corrección que decide la validación de filas.
 *
 * El archivo se procesa línea por línea para conservar la línea original de
 * cada registro, así que un campo entre comillas no puede contener saltos de
 * línea; si una comilla queda sin cerrar se lanza un error.
 */
export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (inQuotes) {
      if (char !== '"') {
        field += char;
      } else if (line[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = false;
      }
    } else if (char === '"' && field.trim() === '') {
      field = '';
      inQuotes = true;
    } else if (char === ',') {
      fields.push(field);
      field = '';
    } else {
      field += char;
    }
  }

  if (inQuotes) {
    throw new Error('Comillas sin cerrar');
  }
  fields.push(field);
  return fields;
}
