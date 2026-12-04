/** Fecha en el formato de la API: ISO 8601 en UTC sin milisegundos. */
export function toIsoSeconds(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

/** Hora actual truncada al segundo, para que la base y la API coincidan. */
export function nowWithoutMilliseconds(): Date {
  return new Date(Math.floor(Date.now() / 1000) * 1000);
}
